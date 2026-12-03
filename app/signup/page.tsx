import type { Metadata } from "next";
import SignupClient from "./SignupClient";
export const metadata: Metadata = {
  title: "Создать аккаунт — UNIT",
  robots: { index: false, follow: false },
};
export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return <SignupClient initialRole={role === "label" ? "label" : "artist"} />;
}
