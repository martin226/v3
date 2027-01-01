"use client";

import { Children, isValidElement, useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./Highlights.module.css";
import cookingApp from "./cooking-app.png";
import apartment from "./year/apartment.webp";
import bet from "./year/bet.png";
import bridge from "./year/bridge.webp";
import brooklyn from "./year/brooklyn.webp";
import california from "./year/california.webp";
import citibike from "./year/citibike.webp";
import cooking from "./year/cooking.webp";
import cycling from "./year/cycling.webp";
import dinner from "./year/dinner.webp";
import fall from "./year/fall.webp";
import greenway from "./year/greenway.webp";
import heron from "./year/heron.webp";
import midtown from "./year/midtown.webp";
import night from "./year/night.webp";
import october from "./year/october.webp";
import omakase from "./year/omakase.webp";
import park from "./year/park.webp";
import path from "./year/path.webp";
import pier from "./year/pier.webp";
import pond from "./year/pond.webp";
import river from "./year/river.webp";
import rockefeller from "./year/rockefeller.webp";
import snowfall from "./year/snowfall.webp";
import street from "./year/street.webp";
import sunset from "./year/sunset.webp";
import taxi from "./year/taxi.webp";
import tennis from "./year/tennis.webp";
import training from "./year/training.webp";
import waterfront from "./year/waterfront.webp";

const months = [
  [
    { src: apartment, alt: "Morning light in the apartment" },
    { src: training, alt: "An 8.2 km training run in Central Park" },
    { src: rockefeller, alt: "Rockefeller Center lit up at night" },
  ],
  [
    { src: snowfall, alt: "Snow falling over a Manhattan street" },
  ],
  [
    { src: waterfront, alt: "The waterfront on a clear March day" },
    { src: sunset, alt: "Pink clouds above Manhattan" },
  ],
  [
    { src: cooking, alt: "Stir-fry on the stove" },
    { src: pond, alt: "Spring leaves reflected in the pond" },
  ],
  [
    { src: greenway, alt: "Late afternoon along the Hudson" },
    { src: brooklyn, alt: "The view from beneath the Brooklyn Bridge" },
  ],
  [
    { src: park, alt: "A sunny afternoon in Central Park" },
    { src: cycling, alt: "Cycling through the park" },
    { src: omakase, alt: "A chef searing a piece of meat with a torch" },
    { src: dinner, alt: "Dinner at the counter" },
  ],
  [
    { src: taxi, alt: "A yellow cab crossing a Manhattan intersection" },
    { src: fall, alt: "My scraped palm after falling off a Citi Bike" },
  ],
  [
    { src: tennis, alt: "A courtside view at the US Open practice grounds" },
    { src: midtown, alt: "Looking down a busy street in Midtown" },
    { src: street, alt: "A bike lane in New York in August" },
  ],
  [
    { src: bridge, alt: "A path beside the bridge" },
    { src: river, alt: "The city skyline across the water at night" },
    { src: bet, alt: "Confirmation of a $10,000 CAD e-transfer for the bet", wide: true },
  ],
  [
    { src: october, alt: "The waterfront at dusk in October" },
    { src: heron, alt: "A heron at the edge of a pond" },
  ],
  [
    { src: california, alt: "A sunny street in California" },
    { src: path, alt: "A long path across a lawn" },
    { src: night, alt: "Lights in the distance beyond a deck" },
  ],
  [
    { src: cookingApp, alt: "Screens from the cooking app I made for my mom" },
  ],
  [
    { src: citibike, alt: "My Citi Bike stats for 186 rides, 399 miles and 52 hours 45 minutes" },
    { src: pier, alt: "The New York skyline from the end of a pier" },
  ],
];

export default function Highlights({ children }) {
  const sections = Children.toArray(children).filter(isValidElement);
  const timeline = useRef(null);

  useEffect(() => {
    const groups = Array.from(timeline.current.querySelectorAll("figure"));
    let frame;
    function paint() {
      frame = null;
      const height = window.innerHeight;
      const positions = groups.map(group => group.getBoundingClientRect());
      positions.forEach(({ top, bottom }, i) => {
        if (top > height || bottom < 0) return;
        groups[i].style.setProperty("--edge", `${-top}px`);
      });
    }
    function schedule() {
      frame ??= requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(timeline.current);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={timeline} className={styles.year}>
      {sections.map((section, m) => (
        <div key={m} className={styles.entry}>
          {section}
          <figure className={styles.photos}>
            {months[m].map(({ src, alt, wide }) => (
              <Image className={wide ? styles.receipt : undefined} key={alt} src={src} alt={alt} sizes="(max-width: 540px) 60vw, 300px" />
            ))}
          </figure>
        </div>
      ))}
    </div>
  );
}
