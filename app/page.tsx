import Link from "next/link";
import type { Metadata } from "next";
import localFont from "next/font/local";
import HeaderNavigation from "@/components/landing/HeaderNavigation";
import { siteOrigin } from "@/lib/siteUrl";
import AuthReturn from "@/components/landing/AuthReturn";
import InlineLogin from "@/components/landing/InlineLogin";
import Waitlist from "@/components/landing/Waitlist";
import { InteractiveGrid } from "@/components/ui/interactive-grid";
import { LandingEvents } from "@/components/landing/Interactions";
import styles from "./landing.module.css";

const archivo = localFont({ src: "../public/fonts/ArchivoNarrow.ttf", variable: "--font-archivo", display: "swap", weight: "400 700" });
const familjen = localFont({ src: "../public/fonts/FamiljenGrotesk.ttf", variable: "--font-familjen", display: "swap", weight: "400 700" });

const title =
  "UNIT Artist — рабочая онлайн-платформа для музыкальной индустрии";
const description =
  "Эффективное взаимодействие лейблов, артистов и специалистов индустрии.";
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title,
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "UNIT Artist",
    title,
    description,
    url: "/",
  },
  twitter: { card: "summary", title, description },
};

export default function LandingPage() {
  return (
    <div className={`${styles.landing} ${archivo.variable} ${familjen.variable}`}>
      <AuthReturn />
      <LandingEvents />
      <a className={styles.skip} href="#login">
        Перейти ко входу
      </a>
      <main className={styles.frame}>
        <section className={styles.art} aria-labelledby="unit-title">
          <InteractiveGrid cellSize={41.6} className={styles.interactiveGrid} />
          <header className={styles.brandRow}>
            <Link
              prefetch={false}
              href="/"
              aria-label="UNIT Artist — главная"
              className={styles.logo}
            >
              UNIT
              <span className={styles.logoDot} aria-hidden="true">
                .
              </span>
            </Link>
            <HeaderNavigation />
          </header>
          <div className={styles.statement}>
            <h1 id="unit-title">UNIT ARTIST</h1>
            <p className={styles.positioning}>
              Рабочая онлайн-платформа
              <br />
              для музыкальной индустрии.
            </p>
          </div>
          <p className={styles.description}>
            Эффективное взаимодействие лейблов, артистов и специалистов
            индустрии.
          </p>
        </section>
        <aside className={styles.access} aria-label="Вход в UNIT Artist">
          <InlineLogin variant="panel" />
        </aside>
        <footer className={styles.waitlist}>
          <Waitlist />
        </footer>
      </main>
    </div>
  );
}
