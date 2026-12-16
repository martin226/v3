import NextImage from "next/image";

const TALLEST = 520; // px

// Pictures inside a post are shown as they are: no dithering in the blog.
// One never grows past its own size, nor taller than a screen can show.
export default function PostImage({ alt = "", src, ...props }) {
  const widest = src?.width ? Math.round(Math.min(src.width, (TALLEST * src.width) / src.height)) : null;
  return (
    <span className="post-image" style={widest ? { "--widest": widest + "px" } : undefined}>
      {/* a picture is at most as wide as the text, about 600px */}
      <NextImage alt={alt} src={src} sizes="(max-width: 899px) 100vw, 600px" {...props} />
    </span>
  );
}
