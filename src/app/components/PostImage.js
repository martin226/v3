import NextImage from "next/image";

// Pictures inside a post are shown as they are: no dithering in the blog.
export default function PostImage({ alt = "", ...props }) {
  return (
    <span className="post-image">
      {/* the column is 660px wide, so never ask for more than that (times screen density) */}
      <NextImage alt={alt} sizes="(max-width: 700px) 100vw, 660px" {...props} />
    </span>
  );
}
