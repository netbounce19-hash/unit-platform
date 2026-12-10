"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
const CabinetProviders = dynamic(() => import("./CabinetProviders"));
/** The static landing never initializes Supabase or fetches a user's demo library. */
export default function RouteProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  return path === "/" ? (
    children
  ) : (
    <CabinetProviders>{children}</CabinetProviders>
  );
}
