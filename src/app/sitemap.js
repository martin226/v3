import { getPosts } from "./(site)/writing/posts";

const BASE_URL = "https://martinsit.ca";

export default async function sitemap() {
  const posts = await getPosts();

  return [
    { url: BASE_URL },
    { url: `${BASE_URL}/writing` },
    ...posts.map(({ slug, date }) => ({
      url: `${BASE_URL}/writing/${slug}`,
      lastModified: new Date(date),
    })),
  ];
}
