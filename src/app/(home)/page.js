import { preload } from "react-dom";
import Showcase from "./Showcase";
import { experience } from "./content";

export default function Home() {
  // start fetching the first tiles' pictures with the HTML, before any script runs
  for (const p of experience) preload(p.picture.src, { as: "image" });
  return <Showcase />;
}
