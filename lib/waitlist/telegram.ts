/** Accept a public Telegram username or profile URL. Does not verify ownership or existence. */
export function normalizeTelegram(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 200) return null;
  let username = value.trim();
  if (/^(https?:\/\/)?t\.me\//i.test(username)) {
    try {
      const url = new URL(
        /^https?:\/\//i.test(username) ? username : `https://${username}`,
      );
      if (url.hostname.toLowerCase() !== "t.me" || url.search || url.hash)
        return null;
      username = url.pathname.replace(/^\//, "").replace(/\/$/, "");
    } catch {
      return null;
    }
  }
  username = username.replace(/^@/, "");
  return /^[a-zA-Z0-9_]{1,32}$/.test(username)
    ? `@${username.toLowerCase()}`
    : null;
}
