"use client";
import { useEffect } from "react";
/** Keep older confirmation/recovery emails pointing at Site URL working. No tokens are read into React state. */
export default function AuthReturn() {
  useEffect(() => {
    const fragment = new URLSearchParams(location.hash.slice(1));
    const query = new URLSearchParams(location.search);
    if (
      fragment.has("access_token") ||
      fragment.has("error_description") ||
      query.has("code")
    ) {
      const target =
        fragment.get("type") === "recovery" ? "/reset-password" : "/login";
      location.replace(target + location.search + location.hash);
    }
  }, []);
  return null;
}
