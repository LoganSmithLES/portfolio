/**
 * Site-wide constants shared by the app and the build (RSS feed, base path).
 * If you rename the GitHub repo, change basePath (and url) to match it.
 */
export const SITE = {
  author: "Logan Smith",
  basePath: "/portfolio/",
  // Public address once deployed to GitHub Pages (used for RSS links).
  url: "https://logansmithles.github.io/portfolio/",
  feedDescription:
    "Robotics, biorobotics, side projects and the occasional opinion — a blog instead of a social feed.",
  github: "https://github.com/LoganSmithLES",
  linkedin: "https://www.linkedin.com/in/les-logan-smith/",
  orcid: "https://orcid.org/0009-0008-8788-3606",
} as const;
