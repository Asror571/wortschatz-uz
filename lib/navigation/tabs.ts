/** Shared route ownership for the web shell, including preserved legacy links. */
export function activeTab(path: string) {
  if (path === "/study/review" || path.startsWith("/study/review/"))
    return "/study/review";
  if (
    path.startsWith("/study") ||
    path === "/categories" ||
    path.startsWith("/lessons/") ||
    path === "/games" ||
    path === "/articles"
  )
    return "/study";
  if (path.startsWith("/words")) return "/words";
  if (path === "/login" || path === "/progress" || path.startsWith("/profile"))
    return "/profile";
  return path;
}
