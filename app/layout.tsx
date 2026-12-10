import { GeistSans } from "geist/font/sans";
import "./globals.css";
import type { Metadata } from "next";
import RouteProviders from "@/components/providers/RouteProviders";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={GeistSans.className}>
      <body className="bg-[#FAFAF9] text-[#17161A] antialiased">
        <RouteProviders>{children}</RouteProviders>
      </body>
    </html>
  );
}
