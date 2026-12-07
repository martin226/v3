import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Cursor from "@/app/components/Cursor";
import Shell from "@/app/components/Shell";
import "@/app/onebit.css";

export const metadata = {
  title: "Martin Sit",
  metadataBase: new URL("https://martinsit.ca"),
};

export default function RootLayout({ children }) {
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
        <Shell>{children}</Shell>
        <Cursor />
        <SpeedInsights />
      </body>
    </html>
  );
}
