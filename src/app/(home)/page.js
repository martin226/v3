import { preload } from "react-dom";
import Showcase from "./Showcase";
import { experience } from "./content";

// a link to the home page previews as the figure crossing the name, where
// previews play video (Messages does); everywhere else shows the still
export const metadata = {
  openGraph: {
    title: "Martin Sit",
    url: "/",
    type: "website",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Martin Sit" }],
    videos: [{ url: "https://martinsit.ca/og.mp4", width: 1200, height: 630, type: "video/mp4" }],
  },
};

export default function Home() {
  // start fetching the first tiles' pictures with the HTML, before any script runs
  for (const p of experience) preload(p.picture.src, { as: "image" });
  return <Showcase />;
}
