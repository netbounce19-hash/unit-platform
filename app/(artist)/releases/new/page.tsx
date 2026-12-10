"use client";

import { useRouter } from "next/navigation";
import ReleaseBuilder from "@/components/artist/ReleaseBuilder";

export default function NewReleasePage() {
  const router = useRouter();
  return <ReleaseBuilder onClose={() => router.push("/releases")} onSubmit={() => router.replace("/releases")} />;
}
