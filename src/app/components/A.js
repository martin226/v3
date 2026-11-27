// A link. Anything that leaves the site opens in a new tab.
export default function A({ href = "", children, ...props }) {
  const external = /^https?:\/\//.test(href);
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
      {children}
    </a>
  );
}
