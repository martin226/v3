import fs from "fs";
import path from "path";
import GithubSlugger from "github-slugger";

const directory = path.join(process.cwd(), "src/app/(site)/writing");

export const day = (date) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

// What a post's source says about it: its sections, and how long it is.
// The ids are made the way rehype-slug makes them, so the two agree.
function read(slug) {
  const source = fs.readFileSync(path.join(directory, slug, "page.mdx"), "utf8");
  const slugger = new GithubSlugger();
  const sections = [];
  let words = 0;
  let fenced = false;
  for (const line of source.split("\n")) {
    if (line.startsWith("export const meta")) break;
    if (line.startsWith("```")) {
      fenced = !fenced;
      continue;
    }
    if (fenced || /^(import |<)/.test(line)) continue;
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const text = heading[2].trim();
      const id = slugger.slug(text);
      const depth = heading[1].length;
      if (depth === 2) sections.push({ id, text, parts: [] });
      else if (depth === 3 && sections.length) sections.at(-1).parts.push({ id, text });
    }
    words += line.replace(/\]\([^)]*\)/g, "]").split(/\s+/).filter((w) => /\w/.test(w)).length;
  }
  return { sections, words, minutes: Math.max(1, Math.round(words / 230)) };
}

// Every post, newest first. A post is a folder here with a page.mdx in it.
export async function getPosts() {
  const slugs = fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const { meta } = await import(`./${slug}/page.mdx`);
      return { ...meta, slug, ...read(slug) };
    })
  );
  return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
}
