import Link from "next/link";

// A link. Anything that leaves the site opens in a new tab; pages of the site
// change in place, without loading the whole document again.
export default function A({ href = "", children, ...props }) {
  const external = /^https?:\/\//.test(href);
  // a file such as /llms.txt is not a page, so it is fetched the ordinary way
  const page = href.startsWith("/") && !/\.[a-z0-9]+$/i.test(href);
  if (page) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
      {children}
    </a>
  );
}
