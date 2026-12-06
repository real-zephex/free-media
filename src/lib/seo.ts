export const SITE_URL = "https://fm.zephex.in";
export const SITE_NAME = "Dramaflix";
export const SITE_TITLE = "Dramaflix - Stream Movies & TV Shows Online";
export const SITE_DESCRIPTION =
  "Discover and stream trending movies, popular TV shows, and web series on Dramaflix. Track your watch history and explore detailed cast, ratings, and episode guides.";

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function jsonLdScript(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
