import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Cursor from "@/app/components/Cursor";
import "@/app/onebit.css";
import Masthead from "@/app/components/Masthead";
import Footer from "@/app/components/Footer";

export const metadata = {
  title: "Martin Sit",
  metadataBase: new URL("https://martinsit.ca"),
};

export default function SiteLayout({ children }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <GoogleAnalytics gaId="G-ZVLSZR04HM" />
        {/* without scripts nothing draws the bitmaps, so show the originals */}
        <noscript>
          <style>{".bits{color:inherit!important}.bits>*{visibility:visible!important}"}</style>
        </noscript>
      </head>
      <body>
        <div className="site">
          <Masthead />
          <main>{children}</main>
          <Footer />
        </div>
        <Cursor />
        <SpeedInsights />
      </body>
    </html>
  );
}
