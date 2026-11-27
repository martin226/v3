"use client";

import { useEffect, useRef } from "react";

// Lays a 1-bit version over its child (a picture, a video, or a line of text)
// and removes it, tile by tile, where the reader is looking.
//   cell: size of one bitmap pixel, in CSS px
//   tile: size of one reveal tile, in bitmap pixels
//   grain: size of one dither dot, in bitmap pixels. With cell 1 and grain 2 the
//          pattern looks as coarse as everywhere else but edges stay sharp, so
//          small lettering in a logo survives
//   lift: raise the darkest tone this far towards white before dithering, so a
//         black ground still shows a dot pattern
//   dither: dither the tones exactly as they are (flat artwork such as a logo on
//           a colour) instead of stretching them first

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60,
  28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47,
  7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

const RADIUS = 4.5; // lens size, in tiles
const DITHER = 3; // how far the lens edge breaks up, in tiles

function hash(c, r) {
  let h = Math.imul(c, 374761393) + Math.imul(r, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export default function Bits({ cell = 2, tile = 4, dither = false, grain = 1, lift = 0, children }) {
  const wrap = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const el = wrap.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const media = el.querySelector("img, video");
    const video = media && media.tagName === "VIDEO" ? media : null;
    const group = el.closest("[data-resolve]");
    // with no cursor to follow, resolve by scroll position instead
    const byView = Boolean(group) && window.matchMedia("(hover: none)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scratch = document.createElement("canvas");
    const sctx = scratch.getContext("2d", { willReadFrequently: true });

    let W = 0;
    let H = 0;
    let cols = 0;
    let rows = 0;
    let base = null; // the 1-bit picture
    const lit = new Map(); // tile -> time it goes dark again
    const pointer = { active: false, x: 0, y: 0 }; // in bitmap pixels
    let wave = null;
    let full = false;
    let wanted = false; // whether the picture should currently be resolved
    let raf = 0;

    /* ---------- making the bitmap ---------- */

    function measure() {
      const box = el.getBoundingClientRect();
      W = Math.max(1, Math.ceil(box.width / cell));
      H = Math.max(1, Math.ceil(box.height / cell));
      cols = Math.ceil(W / tile);
      rows = Math.ceil(H / tile);
      canvas.width = scratch.width = W;
      canvas.height = scratch.height = H;
      canvas.style.width = W * cell + "px";
      canvas.style.height = H * cell + "px";
      lit.clear();
    }

    function bake() {
      sctx.fillStyle = "#fff";
      sctx.fillRect(0, 0, W, H);
      if (media) {
        const sw = video ? video.videoWidth : media.naturalWidth;
        const sh = video ? video.videoHeight : media.naturalHeight;
        if (!sw || !sh || (video && video.readyState < 2)) return false;
        const scale = Math.max(W / sw, H / sh); // object-fit: cover
        const cw = W / scale;
        const ch = H / scale;
        sctx.drawImage(media, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, W, H);
      } else {
        // a word: redraw it at bitmap size, exactly where the browser put it
        const node = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
        if (!node) return false;
        const holder = node.parentElement;
        const style = getComputedStyle(holder);
        const range = document.createRange();
        range.selectNodeContents(node);
        const tr = range.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        sctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) / cell}px ${style.fontFamily}`;
        if ("letterSpacing" in sctx) {
          sctx.letterSpacing = (parseFloat(style.letterSpacing) || 0) / cell + "px";
        }
        // while the wrapper is waiting to be marked ready its own colour is
        // transparent (see onebit.css), so take the ink from outside it
        sctx.fillStyle = holder === el ? getComputedStyle(el.parentElement).color : style.color;
        sctx.textBaseline = "alphabetic";
        const m = sctx.measureText("M");
        const ascent = m.fontBoundingBoxAscent;
        const descent = m.fontBoundingBoxDescent;
        const top = (tr.top - box.top) / cell;
        sctx.fillText(
          node.data.trim(),
          (tr.left - box.left) / cell,
          top + (tr.height / cell - (ascent + descent)) / 2 + ascent
        );
      }
      const img = sctx.getImageData(0, 0, W, H);
      const d = img.data;
      const n = W * H;
      const lum = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        lum[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
      }
      if (lift) {
        for (let i = 0; i < n; i++) lum[i] = lift + lum[i] * (1 - lift);
      }
      if (media && !dither) {
        // Screenshots are mostly near-white, which dithers to nothing. Pull the
        // tones apart (partial histogram equalisation) so the structure survives.
        const hist = new Uint32Array(256);
        for (let i = 0; i < n; i++) hist[(lum[i] * 255) | 0]++;
        const cdf = new Float32Array(256);
        let run = 0;
        for (let v = 0; v < 256; v++) {
          run += hist[v];
          cdf[v] = run / n;
        }
        for (let i = 0; i < n; i++) lum[i] = lum[i] * 0.45 + cdf[(lum[i] * 255) | 0] * 0.55;
      }
      for (let y = 0, i = 0; y < H; y++) {
        for (let x = 0; x < W; x++, i++) {
          // text is a hard threshold; pictures get an ordered dither
          const limit =
            media || dither
              ? (BAYER[(Math.floor(y / grain) & 7) * 8 + (Math.floor(x / grain) & 7)] + 0.5) / 64
              : 0.5;
          const v = lum[i] > limit ? 255 : 0;
          d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
          d[i * 4 + 3] = 255;
        }
      }
      base = img;
      el.dataset.ready = ""; // the full-colour original may now show through the gaps
      // once every bitmap on the page exists, let the page be seen (see home.css)
      if (!document.querySelector(".bits:not([data-ready])")) {
        document.documentElement.classList.add("bits-ready");
      }
      return true;
    }

    /* ---------- taking it away ---------- */

    const delay = (c, r, ox, oy) =>
      Math.hypot((c + 0.5) * tile - ox, (r + 0.5) * tile - oy) * (14 / tile) + hash(c, r) * 220;

    function stamp(now) {
      const c0 = Math.floor(pointer.x / tile);
      const r0 = Math.floor(pointer.y / tile);
      const reach = Math.ceil(RADIUS + DITHER / 2) + 1;
      for (let r = Math.max(0, r0 - reach); r <= Math.min(rows - 1, r0 + reach); r++) {
        for (let c = Math.max(0, c0 - reach); c <= Math.min(cols - 1, c0 + reach); c++) {
          const d =
            Math.hypot((c + 0.5) * tile - pointer.x, (r + 0.5) * tile - pointer.y) / tile +
            (hash(c, r) - 0.5) * DITHER;
          if (d >= RADIUS) continue;
          const until = now + 220 + (1 - d / RADIUS) * 520 + hash(r, c) * 420;
          const key = r * cols + c;
          if ((lit.get(key) || 0) < until) lit.set(key, until);
        }
      }
    }

    function frame(now) {
      raf = 0;
      if (!base && !bake()) return;
      if (pointer.active && !group && !byView) stamp(now);
      for (const [key, until] of lit) if (until <= now) lit.delete(key);

      if (full && !wave) {
        ctx.clearRect(0, 0, W, H);
      } else {
        ctx.putImageData(base, 0, 0);
        for (const key of lit.keys()) {
          ctx.clearRect((key % cols) * tile, Math.floor(key / cols) * tile, tile, tile);
        }
        if (wave) {
          const t = now - wave.start;
          let pending = false;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const passed = t >= delay(c, r, wave.x, wave.y);
              if (!passed) pending = true;
              if (passed === wave.on) ctx.clearRect(c * tile, r * tile, tile, tile);
            }
          }
          if (!pending) {
            full = wave.on;
            wave = null;
            if (full) ctx.clearRect(0, 0, W, H);
          }
        }
      }
      if (wave || lit.size || (pointer.active && !group)) schedule();
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function resolve(on, x = W / 2, y = H / 2) {
      wanted = on;
      if (on === (wave ? wave.on : full)) return;
      if (video) {
        if (on && !still.matches) video.play().catch(() => {});
        if (!on) {
          video.pause();
          bake(); // freeze on whatever frame it stopped at
        }
      }
      if (still.matches) {
        full = on;
        wave = null;
      } else {
        full = false;
        wave = { on, start: performance.now(), x, y };
      }
      schedule();
    }

    /* ---------- wiring ---------- */

    const local = (e) => {
      const box = el.getBoundingClientRect();
      return [(e.clientX - box.left) / cell, (e.clientY - box.top) / cell];
    };
    const onMove = (e) => {
      [pointer.x, pointer.y] = local(e);
      pointer.active = true;
      schedule();
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onEnterGroup = (e) => resolve(true, ...local(e));
    const onLeaveGroup = (e) => resolve(false, ...local(e));
    const onFocusGroup = () => resolve(true);
    const onBlurGroup = (e) => {
      if (!group.contains(e.relatedTarget)) resolve(false);
    };

    function reset() {
      measure();
      base = null;
      // a picture that was asked to resolve before it had loaded stays resolved
      full = wanted;
      wave = null;
      draw();
    }

    // Draw straight away rather than on the next animation frame: frames are
    // late on a fresh load and do not run at all in a background tab, and until
    // the bitmap is drawn the original would be on show.
    function draw() {
      cancelAnimationFrame(raf);
      frame(performance.now());
    }

    reset();
    const observer = new ResizeObserver(reset);
    observer.observe(el);
    document.fonts.ready.then(reset);

    if (video) {
      // show a frame from a little way in, not the blank first one
      const seek = () => {
        if (video.paused) video.currentTime = Math.min(1.5, (video.duration || 3) / 2);
        // already playing (the tile was hovered before the video loaded): there
        // will be no seek to wait for, so make the bitmap from this frame
        else rebake();
      };
      function rebake() {
        base = null;
        draw();
      }
      video.addEventListener("loadeddata", seek);
      video.addEventListener("seeked", rebake);
      if (video.readyState >= 2) seek();
    } else if (media) {
      media.addEventListener("load", reset);
    }

    let viewObserver = null;
    if (group || byView) {
      if (byView) {
        // resolve whatever sits in the middle of the screen
        viewObserver = new IntersectionObserver(
          ([entry]) => resolve(entry.isIntersecting),
          { rootMargin: "-38% 0px -38% 0px" }
        );
        viewObserver.observe(el);
      } else {
        group.addEventListener("pointerenter", onEnterGroup);
        group.addEventListener("pointerleave", onLeaveGroup);
        group.addEventListener("focusin", onFocusGroup);
        group.addEventListener("focusout", onBlurGroup);
      }
    } else {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      viewObserver?.disconnect();
      if (group && !byView) {
        group.removeEventListener("pointerenter", onEnterGroup);
        group.removeEventListener("pointerleave", onLeaveGroup);
        group.removeEventListener("focusin", onFocusGroup);
        group.removeEventListener("focusout", onBlurGroup);
      }
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [cell, tile, dither, grain, lift]);

  return (
    <span className="bits" ref={wrap}>
      {children}
      <canvas ref={canvasRef} aria-hidden="true" />
    </span>
  );
}
