/** Only allow same-site paths, so `?next=` can't become an open redirect. */
export function safeNextPath(value?: string | null): string {
  if (!value || !value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/";
  return value;
}

/** Appends `?next=` to an auth link, keeping the return path across login/register. */
export function withNext(path: string, next?: string): string {
  return next && next !== "/"
    ? `${path}?next=${encodeURIComponent(next)}`
    : path;
}
