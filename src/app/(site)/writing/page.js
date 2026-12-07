import fs from "fs";
import path from "path";
import A from "@/app/components/A";

export default async function Writing() {
  // Path to the writing directory
  const postsDirectory = path.join(process.cwd(), "src/app/(site)/writing");

  // Read all entries (files and folders) in the `writing` directory
  const entries = fs.readdirSync(postsDirectory, { withFileTypes: true });

  // Filter for directories only
  const folderNames = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  // For each folder, dynamically import the `page.mdx` file and extract its meta
  const posts = await Promise.all(
    folderNames.map(async (folderName) => {
      const { meta } = await import(`./${folderName}/page.mdx`);
      return { ...meta, slug: folderName }; // Use folder name as the slug
    })
  );

  // Sort posts by date (most recent first)
  posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  return (
    <>
      <h1 className="sr-only">Writing</h1>
      <ul className="posts">
        {posts.map(({ title, date, description, slug }) => (
          <li className="row" key={slug}>
            <h2>
              <A href={`/writing/${slug}`}>{title}</A>
            </h2>
            <p>{description}</p>
            <time dateTime={new Date(date).toISOString().slice(0, 10)}>
              {new Date(date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </time>
          </li>
        ))}
      </ul>
    </>
  );
}
