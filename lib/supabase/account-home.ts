"use client";
import type { User } from "@supabase/supabase-js";
import { fetchMyOrg } from "./label";

/** A role selected on the landing is an onboarding preference, never a permission. */
export async function accountHome(user: User): Promise<string> {
  const pending = user.user_metadata?.pending_invite_token;
  if (typeof pending === "string" && pending)
    return `/invite/${encodeURIComponent(pending)}`;
  const org = await fetchMyOrg();
  if (org || user.user_metadata?.pending_label_name) return "/label/roster";
  return "/dashboard";
}
