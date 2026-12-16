"use client";

import { useEffect, useRef } from "react";

// A small figure that makes its way across the name: walking along the tops of
// the letters, jumping the gaps, and hauling itself up the ones too tall to
// jump onto. It reads the letters from the bitmap Bits drew, so it follows
// whatever the name looks like at this size.
// All distances are in figure pixels unless they say otherwise.

const PX = 2; // one figure pixel, in CSS px
const HEAD = 30; // room above the name
const SIDE = 10; // room either side of it
const STEP = 5; // the tallest rise or drop taken in stride
const HOP = 8; // the tallest rise jumped straight onto
const SPAN = 30; // the widest dip jumped across
const WALK = 15; // per second, at an easy walk
const LENS = 56; // how near the cursor has to be for it to resolve, in CSS px
const WAIT = 1.5; // seconds it stands still after the page opens
const THIGH = 3;
const SHIN = 3;
const ARM = 2.4;
const HIP = 5.4; // standing hip height
const TORSO = 5;

const between = (a, b) => a + Math.random() * (b - a);
const ease = (u) => u * u * (3 - 2 * u);
const within = (u, a, b) => ease(Math.min(1, Math.max(0, (u - a) / (b - a))));
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const PARTS = ["hip", "neck", "head", "hand1", "hand2", "foot1", "foot2"];

// k is one number for everything, or one per part; a part may give [across, up]
// so that it can rise before it moves over
function blend(a, b, k) {
  const out = { dir: a.dir };
  for (const p of PARTS) {
    const kp = typeof k === "number" ? k : k[p];
    out[p] =
      typeof kp === "number"
        ? mix(a[p], b[p], kp)
        : [a[p][0] + (b[p][0] - a[p][0]) * kp[0], a[p][1] + (b[p][1] - a[p][1]) * kp[1]];
  }
  return out;
}

/* ---------- poses: where the ends of the body are ---------- */

// slope: how far the ground rises over the next three pixels (negative: falls).
// On a slope it leans into it and plants its feet along it; on a steep climb
// it goes up on its hands as well.
// gait: -1 a dawdle (upright, short steps, head down, arms hardly moving),
// 0 a walk, 1 a jog (leaning in, long bouncing strides, arms bent and pumping).
function standing(x, y, dir, phase = null, slope = 0, gait = 0) {
  const moving = phase !== null;
  const s = moving ? Math.sin(phase) : 0;
  const c = moving ? Math.cos(phase) : 0;
  const jog = Math.max(0, gait);
  const slow = Math.max(0, -gait);
  const per = slope / 3;
  const reach = 2.4 + 1.1 * jog - 1 * slow - Math.min(1, Math.abs(slope) * 0.12);
  const lift = 1.8 + 1.6 * jog - 1 * slow;
  const bob = Math.abs(c) * (0.5 + 0.9 * jog - 0.3 * slow);
  const hip = [x + dir * 0.4 * (moving ? 1 : 0), y - HIP + (moving ? bob : 0) + 0.5 * jog];
  const lean = (moving ? 0.9 + 1.5 * jog - 1 * slow : 0.2) + slope * 0.2;
  const neck = [hip[0] + dir * lean, hip[1] - TORSO + Math.abs(slope) * 0.08 + 0.3 * jog + 0.3 * slow];
  const scramble = Math.min(1, Math.max(0, (slope - 3.5) / 3));
  // walking, the arms hang and swing; jogging, they are bent and pump at the
  // chest; dawdling, they hardly move
  const span = 2.3 - 1.7 * slow - 0.5 * jog;
  const drop = 4.2 - 2.2 * jog + 0.4 * slow;
  const fore = 1.4 * jog;
  const swing = [
    [neck[0] + dir * (fore - span * c), neck[1] + drop - Math.abs(c) * (1 - slow)],
    [neck[0] + dir * (fore + span * c), neck[1] + drop - Math.abs(c) * (1 - slow)],
  ];
  const onGround = (k) => [x + dir * (3.2 + k), y - per * (3.2 + k) - 1.4];
  return {
    dir,
    hip,
    neck,
    head: [neck[0] + dir * (0.4 + 0.5 * slow + 0.3 * jog), neck[1] - 2.6 + 0.5 * slow],
    foot1: moving ? [x + dir * reach * c, y - per * reach * c - Math.max(0, s) * lift] : [x + 1.2, y],
    foot2: moving ? [x - dir * reach * c, y + per * reach * c - Math.max(0, -s) * lift] : [x - 1.2, y],
    hand1: moving ? mix(swing[0], onGround(-c), scramble) : [neck[0] + 1.3, neck[1] + 4.5],
    hand2: moving ? mix(swing[1], onGround(c), scramble) : [neck[0] - 1.3, neck[1] + 4.5],
  };
}

// Stopped and at ease: weight on the back leg, a slight slouch, arms loose.
// `look` turns the head (-1 back over the shoulder, 1 ahead and up a little).
function resting(x, y, dir, look = 0) {
  const hip = [x - dir * 0.7, y - HIP + 0.4];
  const neck = [hip[0] + dir * 0.6, hip[1] - TORSO + 0.4];
  return {
    dir,
    hip,
    neck,
    head: [neck[0] + dir * (0.5 + 0.9 * look), neck[1] - 2.5 - 0.3 * Math.max(0, look)],
    foot1: [x + dir * 1.6, y],
    foot2: [x - dir * 1.1, y],
    hand1: [neck[0] + dir * 0.9, neck[1] + 4.6],
    hand2: [neck[0] - dir * 0.7, neck[1] + 4.7],
  };
}

// sat down on the letter, leaning back on one hand, knees up
function sitting(x, y, dir) {
  const hip = [x - dir * 0.6, y - 1];
  const neck = [hip[0] - dir * 1.5, hip[1] - 4.7];
  return {
    dir,
    hip,
    neck,
    head: [neck[0] + dir * 0.5, neck[1] - 2.5],
    foot1: [x + dir * 4.2, y],
    foot2: [x + dir * 3.2, y],
    hand1: [x + dir * 1.8, y - 3],
    hand2: [hip[0] - dir * 3, y - 0.4],
  };
}

// arms flung up and out, up on its toes
function stretching(x, y, dir) {
  const pose = resting(x, y, dir, 1);
  pose.hip = [x, y - HIP - 0.3];
  pose.neck = [x - dir * 0.3, pose.hip[1] - TORSO];
  pose.head = [pose.neck[0] - dir * 0.3, pose.neck[1] - 2.6];
  pose.hand1 = [pose.neck[0] + dir * 3.3, pose.neck[1] - 3.4];
  pose.hand2 = [pose.neck[0] - dir * 3.5, pose.neck[1] - 3.1];
  return pose;
}

function crouching(x, y, dir, k) {
  const hip = [x - dir * 0.6 * k, y - HIP + 2.2 * k];
  const neck = [hip[0] + dir * 1.6 * k, hip[1] - TORSO + 0.6 * k];
  return {
    dir,
    hip,
    neck,
    head: [neck[0] + dir * 0.6, neck[1] - 2.6],
    foot1: [x + 1.2, y],
    foot2: [x - 1.2, y],
    hand1: [neck[0] - dir * 2.6 * k + 1.3 * (1 - k), neck[1] + 4.5 - 1.4 * k],
    hand2: [neck[0] - dir * 3.2 * k - 1.3 * (1 - k), neck[1] + 4.5 - 0.6 * k],
  };
}

// in the air, feet at (x, y): reaching forwards on the way up, legs tucked
function flying(x, y, dir, u) {
  const tuck = Math.sin(Math.PI * u);
  const hip = [x, y - HIP + 1.2 * tuck];
  const neck = [hip[0] + dir * 1.4, hip[1] - TORSO + 0.4];
  return {
    dir,
    hip,
    neck,
    head: [neck[0] + dir * 0.7, neck[1] - 2.5],
    foot1: [x + dir * (0.4 + 2.6 * u), y - 1.2 * tuck],
    foot2: [x - dir * (2.6 - 1.2 * u), y - 2.4 * tuck],
    hand1: [neck[0] + dir * 3, neck[1] - 2.4 + 3 * u],
    hand2: [neck[0] - dir * 2.4 * (1 - u) + dir * 2 * u, neck[1] + 1 - 2 * tuck],
  };
}

// Holding on to the top of a wall. `col` is the wall's first column and `ey`
// its top; `room` is how far down the space beside the wall is clear. With
// plenty of room it dangles at arm's length and can swing out; with little it
// tucks up, feet braced against the wall and hips pushed out, so that none of
// it has to go into the letter it came from.
function hanging(col, ey, dir, room, sway = 0) {
  const free = col - dir; // the column beside the wall
  const tuck = Math.min(1, Math.max(0, (15 - room) / 8));
  const out = 0.9 + 2.4 * tuck + sway;
  const hip = [free - dir * out, ey + Math.min(9.4, room - 2.8)];
  const lead = 0.5 + 0.5 * tuck + sway * 0.4;
  const neck = [free - dir * lead, hip[1] - Math.sqrt(TORSO * TORSO - (out - lead) ** 2)];
  const low = ey + room - 0.8;
  return {
    dir,
    knee: dir, // knees and elbows point away from the wall
    elbow: -dir,
    hip,
    neck,
    head: [neck[0] - dir * 0.9, neck[1] - 1.8],
    hand1: [col, ey],
    hand2: [free, ey],
    foot1: mix([hip[0] + dir * 0.5 - dir * sway * 0.9, hip[1] + HIP - 0.2], [free, low], tuck),
    foot2: mix([hip[0] - dir * 0.7 - dir * sway * 1.2, hip[1] + HIP - 0.6], [free, low - 2.4], tuck),
  };
}

/* ---------- drawing ---------- */

// the middle joint of a two-part limb
function bend(a, b, l1, l2, side) {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const max = l1 + l2 - 0.01;
  if (d > max) {
    dx *= max / d;
    dy *= max / d;
    d = max;
  }
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * side;
  const mid = [a[0] + (dx * along - dy * off) / d, a[1] + (dy * along + dx * off) / d];
  return [mid, [a[0] + dx, a[1] + dy]];
}

function line(ctx, a, b) {
  let x0 = Math.round(a[0]);
  let y0 = Math.round(a[1]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

// With `fine` it is drawn as smooth strokes at the screen's own resolution:
// what the pixel figure resolves to under the cursor, as the letters do.
// the body and the head are painted apart: the head is the one spot of colour
function paint(ctx, p, fine, part) {
  if (part === "head") return paintHead(ctx, p, fine);
  const limb = (from, to, l1, l2, side) => {
    const [mid, end] = bend(from, to, l1, l2, side);
    if (fine) {
      ctx.moveTo(from[0] + 0.5, from[1] + 0.5);
      ctx.lineTo(mid[0] + 0.5, mid[1] + 0.5);
      ctx.lineTo(end[0] + 0.5, end[1] + 0.5);
      return;
    }
    line(ctx, from, mid);
    line(ctx, mid, end);
  };
  if (fine) {
    ctx.beginPath();
    ctx.moveTo(p.hip[0] + 0.5, p.hip[1] + 0.5);
    ctx.lineTo(p.neck[0] + 0.5, p.neck[1] + 0.5);
  } else line(ctx, p.hip, p.neck);
  // knees point the way it faces, elbows the other way
  limb(p.hip, p.foot1, THIGH, SHIN, p.knee ?? -p.dir);
  limb(p.hip, p.foot2, THIGH, SHIN, p.knee ?? -p.dir);
  limb(p.neck, p.hand1, ARM, ARM, p.elbow ?? p.dir);
  limb(p.neck, p.hand2, ARM, ARM, p.elbow ?? p.dir);
  if (fine) ctx.stroke();
}

function paintHead(ctx, p, fine) {
  if (fine) {
    ctx.beginPath();
    ctx.arc(p.head[0] + 0.5, p.head[1] + 0.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
    if (p.eye) {
      // an eye, cut out of the head on the side it is looking
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(p.head[0] + 0.5 + p.eye[0], p.head[1] + 0.5 + p.eye[1], p.eye[2], 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
    return;
  }
  // a round head, four pixels across
  const hx = Math.round(p.head[0] - 1.5);
  const hy = Math.round(p.head[1] - 1.5);
  ctx.fillRect(hx + 1, hy, 2, 4);
  ctx.fillRect(hx, hy + 1, 4, 2);
}

/* ---------- the figure ---------- */

export default function Runner() {
  const ref = useRef(null);
  const headRef = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const bits = canvas.parentElement.querySelector(".bits");
    if (!bits) return;
    const ctx = canvas.getContext("2d");
    const cap = headRef.current;
    const capCtx = cap.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let top = null; // height of the letters under each column, Infinity where there are none
    let fig = null; // { x, y, dir }: where its feet are
    let acts = []; // what it is doing and will do next
    let stride = 0;
    let raf = 0;
    let last = 0;
    let seen = true;
    let pace = 1; // how fast it is walking just now
    let aim = 1; // the pace it is settling into
    let left = null; // the pose it last stood in
    let settle = 1; // how far it has eased from that back into its stride
    let paced = 0; // steps until its pace changes
    let rest = between(10, 40); // steps until it next stops for a moment
    let backing = 0; // steps it still has to take backwards
    let dared = null; // the edge it has already stopped to think about
    let mood = ""; // what it last did when it stopped, so as not to do it twice
    let size = [0, 0];
    let scale = PX;
    let shown = null; // the pose on screen
    const pointer = [-1e4, -1e4]; // in the window
    let started = 0; // when it first appeared
    let raw = null; // the pose its own business has it in
    let watching = false; // stopped, with its eye on the cursor
    let gaze = 0; // how far it has turned to look, 0 to 1
    let look = null; // the pose it watches from
    let doing = null; // the move it was last in
    let carry = null; // what is left of the gap between that move and this one

    const ground = (x) => (top && x >= 0 && x < top.length ? top[Math.round(x)] : Infinity);

    function survey() {
      const map = bits.bitmap;
      if (!map) return;
      const k = map.cell / PX;
      const w = Math.round(map.W * k) + SIDE * 2;
      const h = Math.round(map.H * k) + HEAD;
      size = [w, h];
      scale = PX * Math.max(1, Math.round(window.devicePixelRatio || 1));
      for (const c of [canvas, cap]) {
        c.width = w * scale;
        c.height = h * scale;
        c.style.width = w * PX + "px";
        c.style.height = h * PX + "px";
        c.style.left = bits.offsetLeft - SIDE * PX + "px";
        c.style.top = bits.offsetTop - HEAD * PX + "px";
      }
      top = new Float32Array(w).fill(Infinity);
      for (let x = SIDE; x < w - SIDE; x++) {
        const c = Math.min(map.W - 1, Math.floor((x - SIDE) / k));
        for (let r = 0; r < map.H; r++) {
          if (map.solid[r * map.W + c]) {
            top[x] = HEAD + r * k;
            break;
          }
        }
      }
      const start = top.findIndex((v) => v !== Infinity);
      if (start < 0) {
        top = null;
        return;
      }
      // stand on the top of the first letter, not on a ragged corner of it
      let at = start;
      for (let x = start; x < start + 8; x++) if (top[x] < top[at]) at = x;
      fig = { x: at, y: top[at], dir: 1 };
      // stand a while before setting off, longest when the page has just opened
      const { x, y } = fig;
      started ||= performance.now();
      const wait = Math.max(0.8, WAIT - (performance.now() - started) / 1000);
      left = raw = resting(x, y, 1);
      watching = false;
      gaze = 0;
      look = null;
      doing = carry = null;
      settle = 0;
      acts = [{ dur: wait, at: () => left }];
      // it takes the place in before it goes anywhere
      if (Math.random() < 0.6) {
        acts.push(
          glide(resting(x, y, 1, 1), 0.4),
          hold(between(0.6, 1.4)),
          glide(resting(x, y, 1), 0.35),
          hold(between(0.2, 0.6))
        );
      } else {
        acts.push(
          glide(stretching(x, y, 1), 0.7),
          hold(between(0.5, 0.9)),
          glide(resting(x, y, 1), 0.5),
          hold(between(0.3, 0.7))
        );
      }
      rest = between(10, 40);
      backing = 0;
      dared = null;
      pace = aim = 0.7;
      draw(resting(fig.x, fig.y, fig.dir));
      last = 0;
      run();
    }

    // how far the cursor is from its middle, in CSS px
    function reach(pose) {
      const box = canvas.getBoundingClientRect();
      return Math.hypot(
        pointer[0] - box.left - pose.hip[0] * PX,
        pointer[1] - box.top - (pose.hip[1] - 3) * PX
      );
    }

    // Stopped to watch the cursor: mid-stride it comes to a stand facing it,
    // otherwise it stays as it is (sat down, say), and its head goes where the
    // cursor is.
    function watch() {
      const box = canvas.getBoundingClientRect();
      const cx = (pointer[0] - box.left) / PX - 0.5;
      const cy = (pointer[1] - box.top) / PX + 0.5;
      let body = raw;
      if (acts[0].walk) {
        const dx = cx - fig.x;
        const face = Math.abs(dx) < 3 ? (look?.dir ?? fig.dir) : Math.sign(dx);
        body = planted(resting(fig.x, fig.y, face));
      }
      const vx = cx - body.neck[0];
      const vy = cy - (body.neck[1] - 2.5);
      const d = Math.hypot(vx, vy) || 1;
      const k = Math.min(1, d / 5) / d;
      return {
        ...body,
        head: [body.neck[0] + vx * k * 1.4, body.neck[1] - 2.5 + vy * k * 0.8],
        eye: [vx * k, vy * k],
      };
    }

    function draw(pose = shown) {
      if (!pose) return;
      shown = pose;
      // near the cursor it resolves, like the letters under the lens
      const fine = watching || reach(pose) < LENS;
      // white on a difference blend for the body, the accent for the head
      for (const [c, ink, part] of [[ctx, "#fff", "body"], [capCtx, "#2450ff", "head"]]) {
        c.setTransform(scale, 0, 0, scale, 0, 0);
        c.clearRect(0, 0, size[0], size[1]);
        c.translate(0, -1); // feet rest on the letters' top row, not in it
        c.fillStyle = c.strokeStyle = ink;
        c.lineWidth = 0.85;
        c.lineCap = c.lineJoin = "round";
        paint(c, pose, fine, part);
      }
    }

    // ease from however it is standing now into a pose, and stay in one
    function glide(to, dur) {
      let from = null;
      return {
        dur,
        at: (u) => {
          from ||= shown;
          const pose = blend(from, to, ease(u));
          pose.dir = u < 0.5 ? from.dir : to.dir;
          left = to;
          settle = 0;
          return pose;
        },
      };
    }
    const hold = (dur) => ({ dur, at: () => shown });

    // feet never sink into ground that is higher where they come down
    function planted(pose) {
      for (const foot of [pose.foot1, pose.foot2]) {
        foot[1] = Math.min(foot[1], ground(foot[0]));
      }
      return pose;
    }

    /* ----- deciding what to do next ----- */

    function jumpTo(x1, y1) {
      const { x: x0, y: y0, dir } = fig;
      const far = Math.abs(x1 - x0);
      const peak = 3 + far * 0.22 + Math.max(0, y0 - y1) * 0.35;
      const begin = acts.length;
      acts.push(
        { dur: 0.14, at: (u) => crouching(x0, y0, dir, Math.sin((Math.PI * u) / 2)) },
        {
          dur: 0.26 + far * 0.012 + Math.abs(y1 - y0) * 0.006,
          at: (u) => {
            // going up, gain the height before moving over the edge
            fig.x = x0 + (x1 - x0) * (y1 < y0 - 2 ? u * u : u);
            fig.y = y0 + (y1 - y0) * u - 4 * peak * u * (1 - u);
            return flying(fig.x, fig.y, dir, u);
          },
        },
        {
          dur: 0.2,
          at: (u) => {
            fig.x = x1;
            fig.y = y1;
            return crouching(x1, y1, dir, 1 - ease(u));
          },
        }
      );
      // off the ground, it sees the move through before it stops for anything
      for (let i = begin; i < acts.length; i++) acts[i].busy = true;
    }

    // how far down the space beside a wall is clear
    function roomBeside(col, ey, dir) {
      let room = 15;
      for (let j = 1; j <= 5; j++) room = Math.min(room, ground(col - dir * j) - ey);
      return Math.max(5, room);
    }

    // jump at a ledge too high to land on, catch it, hang, and climb up
    function climbTo(col, y1) {
      const { x: x0, y: y0, dir } = fig;
      const room = roomBeside(col, y1, dir);
      const held = hanging(col, y1, dir, room);
      const fx = col - dir * 4; // the leap stops short: the catch closes the rest
      const fy = Math.max(held.foot1[1], held.foot2[1]);
      const far = Math.abs(fx - x0);
      const peak = 2 + far * 0.2 + Math.max(0, y0 - fy) * 0.3;
      const x1 = Math.abs(ground(col + dir) - y1) <= 1 ? col + dir : col;
      const top = crouching(x1, y1, dir, 0.7);
      const loose = room >= 14;
      const begin = acts.length;
      acts.push(
        { dur: 0.16, at: (u) => crouching(x0, y0, dir, 0.6 * Math.sin((Math.PI * u) / 2)) },
        {
          dur: 0.26 + far * 0.012 + Math.max(0, y0 - fy) * 0.012,
          at: (u) => {
            const x = x0 + (fx - x0) * u;
            const y = y0 + (fy - y0) * u - 4 * peak * u * (1 - u);
            const pose = blend(flying(x, y, dir, u * 0.6), held, {
              hip: u * u,
              neck: u * u,
              head: u * u,
              foot1: u * u * u,
              foot2: u * u * u,
              hand1: within(u, 0.2, 0.85),
              hand2: within(u, 0.35, 1),
            });
            if (u > 0.5) {
              pose.knee = dir;
              pose.elbow = -dir;
            }
            return pose;
          },
        },
        // with room to, it swings out from the wall and settles
        {
          dur: (loose ? 0.7 : 0.35) + between(0, 0.5),
          at: (u) =>
            hanging(col, y1, dir, room, loose ? 1.5 * Math.abs(Math.sin(u * 7)) * (1 - u) : 0),
        },
        // up first, then over: pull up until the hips clear the edge, swing a
        // leg onto it, and stand
        {
          dur: 0.7,
          at: (u) => {
            fig.x = x1;
            fig.y = y1;
            const pose = blend(held, top, {
              neck: [within(u, 0.35, 0.85), within(u, 0, 0.5)],
              head: [within(u, 0.35, 0.85), within(u, 0, 0.5)],
              hip: [within(u, 0.5, 0.92), within(u, 0.05, 0.55)],
              foot1: [within(u, 0.68, 0.94), within(u, 0.25, 0.66)],
              foot2: [within(u, 0.84, 1), within(u, 0.45, 0.82)],
              hand1: within(u, 0.6, 1),
              hand2: within(u, 0.7, 1),
            });
            if (u < 0.6) {
              pose.knee = dir;
              pose.elbow = -dir;
            }
            return pose;
          },
        },
        { dur: 0.18, at: (u) => crouching(x1, y1, dir, 0.7 * (1 - ease(u))) }
      );
      for (let i = begin; i < acts.length; i++) acts[i].busy = true;
    }

    // Stopped on level ground, it does one of a handful of things, never the
    // same one twice running. Most are quiet; a few change where it goes next.
    function idle(flat) {
      const { x, y, dir } = fig;
      const menu = [
        ["stand", 3],
        ["look", 3],
        ["stretch", 2],
        ["sit", flat ? 3 : 0],
        ["back", 2],
        ["turn", 2],
        ["trip", 1],
        ["hop", 1],
      ].filter(([name, w]) => w && name !== mood);
      let roll = Math.random() * menu.reduce((sum, [, w]) => sum + w, 0);
      mood = menu.find(([, w]) => (roll -= w) < 0)?.[0] ?? "stand";
      if (mood === "trip") {
        // caught a foot: pitch forward, straighten up, and look at what did it
        acts.push(
          glide(crouching(x, y, dir, 1), 0.13),
          hold(0.12),
          glide(resting(x, y, dir), 0.45),
          hold(between(0.3, 0.6)),
          glide(resting(x, y, dir, -1), 0.3),
          hold(between(0.7, 1.4)),
          glide(resting(x, y, dir), 0.3),
          hold(between(0.3, 0.8))
        );
        return;
      }
      acts.push(glide(resting(x, y, dir), 0.4));
      if (mood === "sit") {
        acts.push(glide(sitting(x, y, dir), 0.7), hold(between(3, 7)), glide(resting(x, y, dir), 0.7));
      } else if (mood === "look") {
        acts.push(
          hold(between(0.3, 0.8)),
          glide(resting(x, y, dir, -1), 0.35),
          hold(between(0.7, 1.6)),
          glide(resting(x, y, dir, Math.random() < 0.5 ? 1 : 0), 0.4),
          hold(between(0.4, 1.2)),
          glide(resting(x, y, dir), 0.3)
        );
      } else if (mood === "stretch") {
        acts.push(
          hold(between(0.3, 0.7)),
          glide(stretching(x, y, dir), 0.7),
          hold(between(0.6, 1.1)),
          glide(resting(x, y, dir), 0.6)
        );
      } else if (mood === "back") {
        // a few steps back the way it came, without turning round
        acts.push(hold(between(0.3, 0.8)));
        backing = Math.round(between(3, 8));
      } else if (mood === "turn") {
        // a change of mind
        acts.push(
          hold(between(0.5, 1.2)),
          glide(resting(x, y, dir, -1), 0.35),
          hold(between(0.4, 0.9)),
          glide(resting(x, y, -dir), 0.45),
          { ...hold(between(0.3, 0.8)), done: () => (fig.dir = -dir) }
        );
        return;
      } else if (mood === "hop") {
        acts.push(hold(between(0.3, 0.7)));
        jumpTo(x, y);
        acts.push(glide(resting(x, y, dir), 0.3));
      } else {
        acts.push(hold(between(1.2, 3.2)));
      }
      acts.push(hold(between(0.3, 0.9)));
    }

    function plan() {
      const { dir } = fig;
      const col = Math.round(fig.x);
      const a = col + dir;
      const here = fig.y;
      const next = ground(a);

      // stepping backwards, for as long as there is level ground behind it
      if (backing > 0) {
        const b = col - dir;
        const g = ground(b);
        if (g === Infinity || Math.abs(g - here) > 2) backing = 0;
        else {
          backing--;
          const x0 = fig.x;
          const from = stride;
          const turn = 0.8;
          acts.push({
            walk: true,
            dur: 1 / (WALK * 0.6),
            at: (u) => {
              fig.x = x0 + (b - x0) * u;
              fig.y = here + (g - here) * u;
              const pose = planted(standing(fig.x, fig.y, dir, from - u * turn, 0, -0.6));
              if (settle < 1) {
                settle = Math.min(1, settle + 0.05);
                return blend(left || pose, pose, ease(settle));
              }
              return pose;
            },
            done: () => (stride = from - turn),
          });
          if (!backing) acts.push(glide(resting(b, g, dir), 0.3), hold(between(0.4, 1.1)));
          return;
        }
      }

      // a wall coming up is dealt with from a pace or two back, so that it is
      // not walked into
      let wall = 0;
      for (let j = 1, was = here; j <= 3; j++) {
        const g = ground(col + dir * j);
        if (g === Infinity) break;
        if (was - g > STEP) {
          wall = col + dir * j;
          break;
        }
        if (g - was > STEP) break;
        was = g;
      }

      if (!wall && next !== Infinity && Math.abs(next - here) <= STEP) {
        const x0 = fig.x;
        const ahead = ground(col + dir * 3);
        const slope = ahead === Infinity ? 0 : Math.max(-9, Math.min(9, here - ahead));
        // every so often it stops, on level ground, and does something else
        if (--rest <= 0 && Math.abs(slope) < 2) {
          rest = between(14, 60);
          let flat = true;
          for (let j = -4; j <= 6; j++) if (Math.abs(ground(fig.x + dir * j) - fig.y) > 1) flat = false;
          idle(flat);
          return;
        }
        // and its pace drifts: mostly an easy walk, often a dawdle, and now
        // and then a few jogged steps
        if (--paced <= 0) {
          const roll = Math.random();
          paced = roll < 0.12 ? between(8, 18) : between(12, 40);
          aim = roll < 0.12 ? between(1.6, 1.85) : roll < 0.5 ? between(0.5, 0.65) : between(0.85, 1.1);
        }
        pace += (aim - pace) * 0.25;
        const gait = pace < 1 ? Math.max(-1, (pace - 1) / 0.42) : Math.min(1, (pace - 1) / 0.6);
        // short quick steps when slow, long ones when fast
        const turn = 0.62 * (1 - 0.3 * gait);
        const from = stride;
        acts.push({
          walk: true,
          dur: (1 + Math.min(1, Math.abs(slope) / 8) * 0.7) / (WALK * pace),
          at: (u) => {
            fig.x = x0 + (a - x0) * u;
            fig.y = here + (next - here) * u;
            const pose = planted(standing(fig.x, fig.y, dir, from + u * turn, slope, gait));
            // the first steps out of a stop ease into the stride
            if (settle < 1) {
              settle = Math.min(1, settle + 0.03);
              return blend(left || pose, pose, ease(settle));
            }
            return pose;
          },
          done: () => (stride = from + turn),
        });
        return;
      }

      // where the ground starts again
      let edge = wall || a;
      if (!wall) {
        // A dip with a far side at about this height is jumped, not gone down
        // into: the notches in the letters are too narrow to stand in.
        for (let j = 1; j <= SPAN; j++) {
          const g = ground(a + dir * j);
          if (g <= here + STEP) {
            edge = a + dir * j;
            break;
          }
        }
      }
      while (ground(edge) === Infinity && edge > 0 && edge < top.length - 1) edge += dir;
      if (ground(edge) === Infinity) {
        // the end of the name: look about, then head back
        const { x, y } = fig;
        const roll = Math.random();
        acts.push(glide(resting(x, y, dir, 1), 0.4), hold(between(0.9, 2.4)));
        if (roll < 0.4) {
          acts.push(
            glide(stretching(x, y, dir), 0.7),
            hold(between(0.6, 1.1)),
            glide(resting(x, y, dir), 0.6),
            hold(between(0.4, 1))
          );
        } else if (roll < 0.6) {
          acts.push(
            glide(resting(x, y, dir, -1), 0.35),
            hold(between(0.6, 1.2)),
            glide(resting(x, y, dir, 1), 0.35),
            hold(between(0.5, 1.2))
          );
        }
        acts.push(
          glide(resting(x, y, -dir), 0.45),
          { ...hold(between(0.4, 1.1)), done: () => (fig.dir = -dir) }
        );
        rest = between(8, 40);
        mood = "turn";
        return;
      }

      // at a gap or a wall it often stops to size it up first: then it goes,
      // or takes a few steps back for a run at it, or thinks better of it
      if (dared !== edge && Math.random() < 0.5) {
        dared = edge;
        const { x, y } = fig;
        const roll = Math.random();
        acts.push(glide(resting(x, y, dir, 1), 0.35), hold(between(0.5, 1.5)));
        if (roll < 0.2) {
          acts.push(
            glide(resting(x, y, -dir), 0.45),
            { ...hold(between(0.3, 0.7)), done: () => (fig.dir = -dir) }
          );
          dared = null;
          rest = between(14, 60);
        } else if (roll < 0.5) {
          backing = Math.round(between(3, 6));
          pace = 1.3;
          aim = 1.75;
          paced = 10;
        } else if (roll < 0.75) {
          acts.push(glide(crouching(x, y, dir, 0.5), 0.25), glide(resting(x, y, dir), 0.25), hold(between(0.2, 0.5)));
        }
        return;
      }
      dared = null;

      if (ground(edge) > here + STEP) {
        // going down: make for the top of what is below, not the first corner
        // of it, which is often a notch beside the next letter
        let best = edge;
        for (let j = 1; j <= 12; j++) {
          const g = ground(edge + dir * j);
          if (g < ground(best) - 1) best = edge + dir * j;
        }
        edge = best;
      }
      const high = ground(edge);
      if (here - high > HOP) {
        climbTo(edge, high);
        return;
      }
      // land a little way in if there is room
      let land = edge;
      for (let i = 1; i <= 4; i++) {
        const g = ground(edge + dir * i);
        if (g === Infinity || here - g > HOP || g > ground(land) + 1) break;
        // further in while it is level, and up onto the crest of a slope
        if (g < ground(land) - 0.5 || i <= 2) land = edge + dir * i;
      }
      jumpTo(land, ground(land));
    }

    /* ----- running it ----- */

    function frame(now) {
      raf = 0;
      if (!top || !fig) return;
      let dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const real = dt;
      if (!acts.length) plan();
      // with the cursor close by it stops what it is doing, once its feet are
      // on the ground, and carries on when the cursor has gone
      const near = shown && reach(shown) < (watching ? LENS * 1.3 : LENS);
      if (!near) watching = false;
      else if (!acts[0].busy) watching = true;
      let pose = watching ? raw : null;
      for (let guard = 0; guard < 20 && !watching; guard++) {
        if (!acts.length) plan();
        const act = acts[0];
        act.t = (act.t || 0) + dt;
        if (act.t < act.dur) {
          pose = act.at(act.t / act.dur);
          // One move seldom ends exactly as the next begins. Whatever gap
          // there is between them is carried over and let go of gradually, so
          // that the body flows from one into the other and never jumps.
          if (act !== doing && raw) {
            carry = {};
            for (const p of PARTS) carry[p] = [raw[p][0] - pose[p][0], raw[p][1] - pose[p][1]];
          }
          doing = act;
          if (carry) {
            const k = Math.exp(-real * 13);
            pose = { ...pose };
            let most = 0;
            for (const p of PARTS) {
              carry[p][0] *= k;
              carry[p][1] *= k;
              most = Math.max(most, Math.abs(carry[p][0]), Math.abs(carry[p][1]));
              pose[p] = [pose[p][0] + carry[p][0], pose[p][1] + carry[p][1]];
            }
            if (most < 0.05) carry = null;
          }
          break;
        }
        dt = act.t - act.dur;
        pose = act.at(1);
        act.done?.();
        acts.shift();
      }
      if (pose) raw = pose;
      gaze = Math.min(1, Math.max(0, gaze + (watching ? real / 0.22 : -real / 0.35)));
      if (watching) {
        const to = watch();
        if (look) {
          // the head follows the cursor a moment behind it
          const k = 1 - Math.exp(-real * 14);
          const eye = [look.eye[0] + (to.eye[0] - look.eye[0]) * k, look.eye[1] + (to.eye[1] - look.eye[1]) * k];
          look = blend(look, to, k);
          look.dir = to.dir;
          look.eye = eye;
        } else look = to;
      }
      if (gaze > 0 && look && pose) {
        const k = ease(gaze);
        const out = blend(pose, look, k);
        out.dir = k > 0.5 ? look.dir : pose.dir;
        out.eye = [look.eye[0], look.eye[1], 0.6 * k];
        pose = out;
      } else if (!watching) look = null;
      if (pose) draw(pose);
      run();
      if (!raf) last = 0; // paused: do not count the time away
    }

    function run() {
      if (!raf && seen && !document.hidden && !still.matches && top) {
        raf = requestAnimationFrame(frame);
      }
    }

    const onPoint = (e) => {
      pointer[0] = e.clientX;
      pointer[1] = e.clientY;
      if (!raf) draw();
    };
    const onGone = () => {
      pointer[0] = pointer[1] = -1e4;
      if (!raf) draw();
    };
    // a finger leaves nothing behind for it to stare at
    const onLift = (e) => e.pointerType !== "mouse" && onGone();
    window.addEventListener("pointermove", onPoint, { passive: true });
    window.addEventListener("pointerup", onLift);
    window.addEventListener("pointercancel", onLift);
    document.documentElement.addEventListener("pointerleave", onGone);

    survey();
    bits.addEventListener("bits:bake", survey);
    const onShow = () => run();
    document.addEventListener("visibilitychange", onShow);
    const watcher = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    watcher.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      bits.removeEventListener("bits:bake", survey);
      window.removeEventListener("pointermove", onPoint);
      window.removeEventListener("pointerup", onLift);
      window.removeEventListener("pointercancel", onLift);
      document.documentElement.removeEventListener("pointerleave", onGone);
      document.removeEventListener("visibilitychange", onShow);
      watcher.disconnect();
    };
  }, []);

  return (
    <>
      <canvas className="runner" ref={ref} aria-hidden="true" />
      <canvas className="runner runner-head" ref={headRef} aria-hidden="true" />
    </>
  );
}
