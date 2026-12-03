import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { siteOrigin, mailtoLink } from "@/lib/siteUrl";
import AuthReturn from "@/components/landing/AuthReturn";
import InlineLogin from "@/components/landing/InlineLogin";
import { LandingEvents } from "@/components/landing/Interactions";
import styles from "./landing.module.css";

const title = "UNIT — рабочая платформа для музыкальной индустрии";
const description =
  "Лейбл и артист. Общий результат. Релизы, задачи и согласования в одном месте.";
const feedbackUrl = mailtoLink({
  to: "yanetworth@yandex.ru",
  subject: "UNIT — запрос обратной связи",
  body: "Здравствуйте! Хочу обсудить UNIT.\n\nМой вопрос:\n\nКак со мной связаться:\n",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title,
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "UNIT",
    title,
    description,
    url: "/",
  },
  twitter: { card: "summary", title, description },
};

export default function LandingPage() {
  return (
    <div className={styles.landing}>
      <AuthReturn />
      <LandingEvents />
      <a className={styles.skip} href="#login">
        Перейти ко входу
      </a>
      <main className={styles.frame}>
        <section className={styles.art} aria-labelledby="unit-title">
          <Image
            src="/landing/unit-texture.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1440px) 825px, (min-width: 1024px) 65vw, 100vw"
            className={styles.texture}
          />
          <div className={styles.grid} aria-hidden="true" />
          <header className={styles.brandRow}>
            <Link
              prefetch={false}
              href="/"
              aria-label="UNIT — главная"
              className={styles.logo}
            >
              UNIT<span aria-hidden="true">.</span>
            </Link>
            <a href="#login" className={styles.jump}>
              Войти <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </header>
          <div className={styles.statement}>
            <p className={styles.eyebrow}>
              Рабочая платформа
              <br />
              для музыкальной индустрии
            </p>
            <h1 id="unit-title">
              Лейбл и артист.
              <br />
              Общий результат.
            </h1>
          </div>
          <p className={styles.description}>
            Релизы, задачи и согласования
            <br />в одном месте.
          </p>
        </section>
        <aside className={styles.access} aria-label="Доступ и связь с UNIT">
          <Link
            prefetch={false}
            href="/signup?role=label"
            className={styles.start}
          >
            Создать аккаунт{" "}
            <span className={styles.startIcon}>
              <ArrowUpRight size={20} aria-hidden="true" />
            </span>
          </Link>
          <InlineLogin variant="panel" />
          <section className={styles.feedback} aria-labelledby="feedback-title">
            <h2 id="feedback-title">Обратная связь</h2>
            <a href={feedbackUrl} className={styles.contact}>
              Запросить обратную связь{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <p>Откроется ваше почтовое приложение.</p>
            <a className={styles.email} href={feedbackUrl}>
              yanetworth@yandex.ru
            </a>
          </section>
          <nav className={styles.roles} aria-label="Регистрация в UNIT">
            <Link
              prefetch={false}
              href="/signup?role=artist"
              data-landing-event="hero_artist_cta"
            >
              Я артист <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <Link
              prefetch={false}
              href="/signup?role=label"
              data-landing-event="hero_label_cta"
            >
              Я представляю лейбл <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </nav>
        </aside>
      </main>
    </div>
  );
}
