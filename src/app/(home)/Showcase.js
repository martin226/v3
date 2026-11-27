"use client";

import { useEffect, useState } from "react";
import Bits from "@/app/components/Bits";
import Masthead from "@/app/components/Masthead";
import Footer from "@/app/components/Footer";
import A from "@/app/components/A";
import { experience, projects, previously } from "./content";

const views = { Experience: experience, Projects: projects };
const titles = { Experience: "Martin Sit", Projects: "Projects | Martin Sit" };

// the company's own colour, shown only while its link is hovered
function tint(r) {
  const [bg, ink] = r.tint;
  return { "--tint": bg, "--tint-ink": ink };
}

function Roles({ items }) {
  return (
    <ul>
      {items.map((r) => (
        <li key={r.href}>
          {r.what} at{" "}
          <A href={r.href} className="tinted" style={tint(r)}>
            {r.name}
          </A>
        </li>
      ))}
    </ul>
  );
}

export default function Showcase({ initialView = "Experience" }) {
  const [view, setView] = useState(initialView);

  // Experience lives at / and Projects at /projects. Switching swaps the strip
  // in place and updates the address, so each view can be linked and Back works.
  useEffect(() => {
    const sync = () => {
      const v = window.location.pathname === "/projects" ? "Projects" : "Experience";
      setView(v);
      document.title = titles[v];
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    const warm = () => {
      for (const p of views[initialView === "Projects" ? "Experience" : "Projects"]) {
        const img = new Image();
        if (p.picture.sizes) img.sizes = p.picture.sizes;
        if (p.picture.srcSet) img.srcset = p.picture.srcSet;
        img.src = p.picture.src;
      }
    };
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
    idle(warm);
  }, [initialView]);

  function show(v) {
    if (v === view) return;
    setView(v);
    window.history.pushState(null, "", v === "Projects" ? "/projects" : "/");
    document.title = titles[v];
  }

  return (
    <>
      <Masthead view={view} onView={show} />

      <section className={`row work ${view.toLowerCase()}`} aria-label={view}>
        {views[view].map((p) => (
          <article key={p.name} data-resolve>
            <A className="shot" href={p.href} tabIndex={-1} aria-hidden="true">
              <Bits cell={p.flat ? 1 : 2} tile={p.flat ? 8 : 4} grain={p.flat ? 2 : 1} dither={Boolean(p.flat)} lift={p.lift}>
                <img {...p.picture} alt="" decoding="async" />
                {p.video && <video src={p.video} muted loop playsInline preload="none" />}
              </Bits>
            </A>
            <div className="meta">
              <h2>
                <A href={p.href}>{p.name}</A>
                {p.code && (
                  <A className="more" href={p.code}>
                    code
                  </A>
                )}
              </h2>
              {p.dates && <span>{p.dates}</span>}
            </div>
            <p className="meta">
              <span>{p.what}</span>
              {p.where && <span>{p.where}</span>}
            </p>
            {p.facts && (
              <ul>
                {p.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>

      {/* the first column follows the view: older roles under Experience,
          the remaining projects under Projects */}
      <Footer>
        {view === "Projects" ? (
          <div>
            <h3 className="label">Also built</h3>
            <ul>
              <li>
                <A href="https://github.com/martin226/litenet">litenet</A>, a deep learning
                framework from scratch in C++
              </li>
              <li>
                <A href="https://github.com/martin226?tab=repositories&q=&type=source">
                  Everything else
                </A>
              </li>
            </ul>
          </div>
        ) : (
          <div>
            <h3 className="label">Previously</h3>
            <Roles items={previously} />
          </div>
        )}
      </Footer>
    </>
  );
}
