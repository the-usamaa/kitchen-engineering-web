/** Cache tags shared by public reads (cacheTag) and admin writes (updateTag/revalidateTag). */
export const CACHE_TAGS = {
  settings: "settings",
  media: "media",
  pages: "pages",
  page: (slug: string) => `page:${slug}`,
  caseStudies: "case-studies",
  caseStudy: (slug: string) => `case-study:${slug}`,
  blogPosts: "blog-posts",
  blogPost: (slug: string) => `blog-post:${slug}`,
  products: "products",
  product: (slug: string) => `product:${slug}`,
  categories: "categories",
  redirects: "redirects",
  testimonials: "testimonials",
} as const;
