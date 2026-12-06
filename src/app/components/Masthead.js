"use client";

import { usePathname } from "next/navigation";
import Bits from "./Bits";
import Runner from "./Runner";
import A from "@/app/components/A";

const items = [
  { label: "Experience", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Writing", href: "/writing" },
];

// The header of every page. On the home page Experience and Projects switch
// the strip in place (pass `view` and `onView`); everywhere else they are
// links back to it.
export default function Masthead({ view, onView }) {
  const pathname = usePathname();
  const onHome = Boolean(onView);
  const Name = onHome ? "h1" : "p";
  const name = (
    <Bits cell={4} tile={3}>
      Martin Sit
    </Bits>
  );

  return (
    <header className="row mast">
      <Name className="name">
        {/* on the home page this switches back to Experience without a reload */}
        <A
          href="/"
          aria-label="Martin Sit, home"
          onClick={
            onHome
              ? (e) => {
                  e.preventDefault();
                  onView("Experience");
                }
              : undefined
          }
        >
          {name}
          <Runner />
        </A>
      </Name>
      <ul className="switch">
        {items.map((item) => (
          <li key={item.label}>
            {onHome && item.label !== "Writing" ? (
              <button
                type="button"
                aria-pressed={view === item.label}
                onClick={() => onView(item.label)}
              >
                {item.label}
              </button>
            ) : (
              <A
                href={item.href}
                aria-current={
                  item.label === "Writing" && pathname.startsWith("/writing") ? "page" : undefined
                }
              >
                {item.label}
              </A>
            )}
          </li>
        ))}
      </ul>
      <ul>
        <li>
          <A href="mailto:martinsit288@gmail.com">Email</A>
        </li>
        <li>
          <A href="https://x.com/martinsit">X</A>
        </li>
        <li>
          <A href="https://github.com/martin226">GitHub</A>
        </li>
        <li>
          <A href="https://www.linkedin.com/in/martin-sit/">LinkedIn</A>
        </li>
      </ul>
    </header>
  );
}
