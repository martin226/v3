import { preload } from "react-dom";
import Showcase from "../Showcase";
import { projects } from "../content";

export const metadata = { title: "Projects | Martin Sit" };

// The home page, opened on its Projects view.
export default function Projects() {
  for (const p of projects) {
    preload(p.picture.src, {
      as: "image",
      imageSrcSet: p.picture.srcSet,
      imageSizes: p.picture.sizes,
    });
  }
  return (
    <main className="home">
      <Showcase initialView="Projects" />
    </main>
  );
}
