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

// The header of every page, mounted once for the whole site. On the home page
// Experience and Projects only change the address (the strip below follows
// it); from anywhere else they are links back to it.
export default function Masthead() {
  const pathname = usePathname();
  const onHome = pathname === "/" || pathname === "/projects";
  const view = pathname === "/projects" ? "Projects" : "Experience";
  const show = (href) => {
    if (href !== pathname) window.history.pushState(null, "", href);
  };

  return (
    <header className="row mast">
      {/* the page's heading on the home page. Always the same element, so that
          the name is not drawn again from one page to the next */}
      <div className="name" role={onHome ? "heading" : undefined} aria-level={onHome ? 1 : undefined}>
        {/* on the home page this switches back to Experience without a reload */}
        <A
          href="/"
          aria-label="Martin Sit, home"
          onClick={
            onHome
              ? (e) => {
                  e.preventDefault();
                  show("/");
                }
              : undefined
          }
        >
          <Bits cell={4} tile={3}>
            Martin Sit
          </Bits>
          <Runner />
        </A>
      </div>
      <ul className="switch">
        {items.map((item) => (
          <li key={item.label}>
            {onHome && item.label !== "Writing" ? (
              <button
                type="button"
                aria-pressed={view === item.label}
                onClick={() => show(item.href)}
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
