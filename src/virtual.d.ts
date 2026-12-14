/** The blog posts, supplied at build time by the blogPosts plugin in vite.config.ts. */
declare module "virtual:blog-posts" {
  const posts: { slug: string; raw: string }[];
  export default posts;
}
