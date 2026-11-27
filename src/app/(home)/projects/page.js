import Showcase from "../Showcase";

export const metadata = { title: "Projects | Martin Sit" };

// The home page, opened on its Projects view.
export default function Projects() {
  return (
    <main className="home">
      <Showcase initialView="Projects" />
    </main>
  );
}
