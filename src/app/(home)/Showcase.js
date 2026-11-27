"use client";

import { useEffect, useState } from "react";
import Bits from "@/app/components/Bits";
import Masthead from "@/app/components/Masthead";
import Footer from "@/app/components/Footer";
import SlideItIn from "@/app/assets/projects/slideitin.webp";
import Twirl from "@/app/assets/projects/twirl.webp";
import PolymarketTile from "@/app/assets/logos/polymarket-mark.svg";
import WaterlooTile from "@/app/assets/logos/waterloo-mark.svg";
import A from "@/app/components/A";

// Each tile is the brand's mark, without the wordmark, on its own colour. The
// versions with wordmarks are alongside in assets/logos (same name, no "-mark").
const experience = [
  {
    name: "Polymarket",
    href: "https://polymarket.com",
    what: "Engineering",
    where: "New York, NY",
    dates: "Sep 2025 – Present",
    image: PolymarketTile,
    flat: true,
  },
  {
    name: "University of Waterloo",
    href: "https://uwaterloo.ca",
    what: "Computer science",
    image: WaterlooTile,
    flat: true,
    // Black would dither to solid black and look already resolved, so before it
    // resolves this tile gets a dark dithered ground, a little heavier than the other one.
    lift: 0.1,
  },
];

const projects = [
  {
    name: "Vibe Draw",
    href: "https://tryvibedraw.com",
    code: "https://github.com/martin226/vibe-draw",
    video: "/videos/vibedraw.mp4",
    what: "Cursor for 3D modeling",
    facts: ["3M+ views, 2,000+ GitHub stars", "Inbound interest from Sequoia, a16z, GC"],
  },
  {
    name: "Make It Jake's",
    href: "https://jakesresu.me",
    code: "https://github.com/martin226/makeitjakes",
    video: "/videos/makeitjakes.mp4",
    what: "Any resume into Jake's Resume template",
    facts: ["10,000+ users", "Idea to production in under 2 days"],
  },
  {
    name: "Slide it In",
    href: "https://justslideitin.com",
    code: "https://github.com/martin226/slideitin",
    image: SlideItIn,
    what: "Documents into slide decks",
    facts: ["1,000+ users in the first 24 hours"],
  },
  {
    name: "Twirl",
    href: "https://dorahacks.io/buidl/21695",
    code: "https://github.com/martin226/twirl",
    image: Twirl,
    what: "Text and images into 3D-printable models",
    facts: ["2nd place overall at UofTHacks 2025", "Built in 36 hours"],
  },
];

const previously = [
  { what: "Engineering", name: "Shopify", tint: ["#5e8e3e", "#fff"], href: "https://shopify.com" },
  { what: "Engineering", name: "Browserbase", tint: ["#f03603", "#fff"], href: "https://browserbase.com" },
  { what: "ML research", name: "Sunnybrook", tint: ["#00703c", "#fff"], href: "https://sunnybrook.ca/research/" },
  { what: "Research", name: "UWaterloo", tint: ["#ffd54f", "#000"], href: "https://cs.uwaterloo.ca/~dbarrada/" },
];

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
                {p.video ? (
                  <video src={p.video} muted loop playsInline preload="auto" />
                ) : (
                  <img src={p.image.src} alt="" decoding="async" />
                )}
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
