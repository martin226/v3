"use client";

import { useEffect, useState } from "react";

// The sections of a post, with the one being read marked. The parts of a
// section are listed only while the reader is in it.
export default function Contents({ sections }) {
  const [here, setHere] = useState(null);

  useEffect(() => {
    const ids = sections.flatMap((s) => [s.id, ...s.parts.map((p) => p.id)]);
    let raf = 0;
    const find = () => {
      raf = 0;
      // the last heading to have passed the top third of the window
      const line = window.innerHeight * 0.3;
      let current = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setHere(current);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(find));
    find();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  return (
    <nav className="contents" aria-label="Contents">
      <h2 className="label">Contents</h2>
      <ol>
        {sections.map((section) => {
          const open = section.id === here || section.parts.some((p) => p.id === here);
          return (
            <li key={section.id}>
              <a href={`#${section.id}`} aria-current={open ? "true" : undefined}>
                {section.text}
              </a>
              {section.parts.length > 0 && (
                <ol hidden={!open}>
                  {section.parts.map((part) => (
                    <li key={part.id}>
                      <a href={`#${part.id}`} aria-current={part.id === here ? "true" : undefined}>
                        {part.text}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
