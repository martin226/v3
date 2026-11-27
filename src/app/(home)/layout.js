import { GeistSans } from "geist/font/sans";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Cursor from "@/app/components/Cursor";
import "@/app/onebit.css";

export const metadata = {
  title: "Martin Sit",
  description:
    "Martin Sit. Engineering at Polymarket, computer science at the University of Waterloo.",
  metadataBase: new URL("https://martinsit.ca"),
};

export default function HomeLayout({ children }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <head>
        <GoogleAnalytics gaId="G-ZVLSZR04HM" />
        {/* without scripts nothing draws the bitmaps, so show the originals */}
        <noscript>
          <style>{".home{visibility:visible!important}.bits{color:inherit!important}.bits>*{visibility:visible!important}"}</style>
        </noscript>
      </head>
      <body>
        {children}
        <Cursor />
        <SpeedInsights />
      </body>
    </html>
  );
}
