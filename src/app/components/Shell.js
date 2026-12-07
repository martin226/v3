"use client";

import { usePathname } from "next/navigation";
import Masthead from "./Masthead";

export const onHome = (pathname) => pathname === "/" || pathname === "/projects";

// What every page sits in. The header stays mounted from page to page, so it
// is not drawn again (and whoever is walking on it carries on) when the rest
// of the page changes underneath.
export default function Shell({ children }) {
  const pathname = usePathname();
  return (
    <div className={onHome(pathname) ? "home" : "site"}>
      <Masthead />
      {children}
    </div>
  );
}
