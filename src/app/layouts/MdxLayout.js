import A from "@/app/components/A";
import Contents from "@/app/components/Contents";
import { day, getPosts } from "@/app/(site)/writing/posts";

// A post: the title and the text in one column down the middle of the page,
// with the sections listed small in the left margin.
export default async function MdxLayout({ meta, children }) {
  const posts = await getPosts(meta.title);
  const at = posts.findIndex((post) => post.title === meta.title);
  const post = posts[at];
  const newer = posts[at - 1];
  const older = posts[at + 1];

  return (
    <article className="post">
      <header className="row post-head">
        <p className="post-meta">
          <time dateTime={new Date(post.date).toISOString().slice(0, 10)}>{day(post.date)}</time>
          <span aria-hidden="true"> · </span>
          {post.minutes} min read
        </p>
        <h1>{post.title}</h1>
        <p className="deck">{post.subtitle || post.description}</p>
      </header>
      <div className="row post-main">
        {post.sections.length > 1 && <Contents sections={post.sections} />}
        <div className="prose">{children}</div>
      </div>
      {(older || newer) && (
        <nav className="row post-next" aria-label="More writing">
          {[
            ["Older", older],
            ["Newer", newer],
          ].map(([label, other]) =>
            other ? (
              <A key={label} href={`/writing/${other.slug}`}>
                <span className="label">{label}</span>
                <span className="title">{other.title}</span>
              </A>
            ) : (
              <span key={label} />
            )
          )}
        </nav>
      )}
    </article>
  );
}
