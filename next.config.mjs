import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
  // projects used to have a page of their own; they are on the home page now
  async redirects() {
    return [{ source: "/projects", destination: "/", permanent: true }];
  },
};

const withMDX = createMDX({
  // Plugins are named as strings, not imported, so the bundler can load them itself.
  options: {
    remarkPlugins: [["remark-toc", { tight: true, maxDepth: 3 }]],
    rehypePlugins: ["rehype-prism-plus", "rehype-slug"],
  },
});

export default withMDX(nextConfig);
