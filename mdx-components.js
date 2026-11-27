import A from "@/app/components/A";

// Styling for post content lives in onebit.css under .post.
export function useMDXComponents(components) {
  return { ...components, a: A };
}
