"use client";
import { getSupabase } from "./client";
import { accountHome } from "./account-home";
import { siteUrl } from "@/lib/siteUrl";

/** Used by both the dedicated login page and the landing's deferred login form. */
export async function signInAccount(credentials: {
  email: string;
  password: string;
}): Promise<string> {
  const { data, error } =
    await getSupabase().auth.signInWithPassword(credentials);
  if (error) throw error;
  if (!data.user) throw new Error("Не удалось войти");
  return accountHome(data.user);
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
    redirectTo: siteUrl("/reset-password"),
  });
  if (error) throw error;
}
