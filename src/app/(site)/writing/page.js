import A from "@/app/components/A";
import { day, getPosts } from "./posts";

export default async function Writing() {
  const posts = await getPosts();
  return (
    <>
      <h1 className="sr-only">Writing</h1>
      <ul className="posts">
        {posts.map(({ title, date, description, slug }) => (
          <li key={slug}>
            <A className="row" href={`/writing/${slug}`}>
              <h2>{title}</h2>
              <p>{description}</p>
              <time dateTime={new Date(date).toISOString().slice(0, 10)}>{day(date)}</time>
            </A>
          </li>
        ))}
      </ul>
    </>
  );
}
