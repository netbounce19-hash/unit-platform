"use client";
import { AppProvider } from "./AppProvider";
import { DemoProvider } from "@/components/artist/DemoContext";
export default function CabinetProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProvider>
      <DemoProvider>{children}</DemoProvider>
    </AppProvider>
  );
}
