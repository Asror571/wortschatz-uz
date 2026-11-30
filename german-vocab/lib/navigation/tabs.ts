/** Five-tab ownership; legacy dictionary/review deep links remain valid. */
export function activeTab(path: string) {
  if (path === "/study/review" || path.startsWith("/study/review/")) return "/";
  if (path === "/games" || path.startsWith("/games/") || path === "/articles")
    return "/games";
  if (path === "/speak" || path.startsWith("/speak/")) return "/speak";
  if (
    path.startsWith("/study") ||
    path.startsWith("/words") ||
    path === "/categories" ||
    path.startsWith("/lessons/")
  )
    return "/study";
  if (path === "/login" || path === "/progress" || path.startsWith("/profile"))
    return "/profile";
  return path;
}
