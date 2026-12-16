"use client";

import { usePathname } from "next/navigation";
import Bits from "./Bits";
import Runner from "./Runner";
import A from "@/app/components/A";

// The header of every page, mounted once for the whole site.
export default function Masthead() {
  const pathname = usePathname();
  const onHome = pathname === "/";

  return (
    <header className="row mast">
      {/* the page's heading on the home page. Always the same element, so that
          the name is not drawn again from one page to the next */}
      <div className="name" role={onHome ? "heading" : undefined} aria-level={onHome ? 1 : undefined}>
        <A href="/" aria-label="Martin Sit, home">
          <Bits cell={3} tile={3}>
            Martin Sit
          </Bits>
          <Runner />
        </A>
      </div>
      <ul>
        <li className="switch">
          <A href="/writing" aria-current={pathname.startsWith("/writing") ? "page" : undefined}>
            Writing
          </A>
        </li>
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
