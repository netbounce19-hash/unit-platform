import Link from "next/link";
import { siteOrigin } from "@/lib/siteUrl";
import type { Metadata } from "next";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Minus,
  Library,
  Link2,
  Disc3,
  Users,
  TrendingUp,
  ChartNoAxesCombined,
} from "lucide-react";
import ProductPreview, {
  CollaborationPreview,
} from "@/components/landing/ProductPreview";
import {
  MobileMenu,
  ProductTabs,
  LandingEvents,
} from "@/components/landing/Interactions";
import AuthReturn from "@/components/landing/AuthReturn";
import InlineLogin from "@/components/landing/InlineLogin";
import { features, faq, steps } from "@/lib/landing/content";
import styles from "./landing.module.css";

const origin = siteOrigin();
const title = "UNIT — прозрачная работа лейбла и артиста";
const description =
  "Общий план, понятные сроки и прозрачные согласования. UNIT помогает лейблу и артисту работать на общий результат.";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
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
const nav = [
  ["Возможности", "#features"],
  ["Для лейблов", "#labels"],
  ["Для артистов", "#artists"],
  ["Как это работает", "#workflow"],
];
const primary =
  "inline-flex justify-center items-center gap-3 min-h-11 rounded-full bg-[#17161A] text-white text-[14px] font-medium px-[18px] py-[10px] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17161A]";
const secondary =
  "inline-flex justify-center items-center gap-3 min-h-11 rounded-full border border-[#E5E3DE] bg-white text-[14px] font-medium px-[18px] py-[10px] hover:border-[#D2D0CB] focus-visible:outline-2 focus-visible:outline-offset-4";
const icons = [Users, Disc3, Library, TrendingUp, ChartNoAxesCombined, Link2];
export default function LandingPage() {
  return (
    <div className={styles.landing}>
      <AuthReturn />
      <LandingEvents />
      <a className={styles.skip} href="#main">
        Перейти к содержимому
      </a>
      <header className="relative z-20 border-b-[0.5px] border-[#ECEAE5]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-[80px] flex items-center justify-between gap-5">
          <Link
            prefetch={false}
            href="/"
            aria-label="UNIT — главная"
            className="font-semibold tracking-[0.16em] text-[24px]"
          >
            UNIT<span className="text-[#E23A34]">.</span>
          </Link>
          <nav
            aria-label="Главная навигация"
            className="hidden lg:flex items-center gap-7 text-[13px] text-[#6E6D73]"
          >
            {nav.map(([text, href]) => (
              <a key={href} href={href} className="hover:text-[#17161A]">
                {text}
              </a>
            ))}
          </nav>
          <div className="hidden lg:flex items-center gap-5">
            <a href="/login" className="text-[13px]">
              Войти
            </a>
            <a href="/signup?role=label" className={secondary}>
              Подключить лейбл <ArrowUpRight size={15} />
            </a>
          </div>
          <MobileMenu />
        </div>
      </header>
      <main id="main">
        <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-12">
          <p className="text-[10px] sm:text-[12px] tracking-[0.14em] font-medium mb-6">
            Рабочая платформа для музыкальной индустрии
          </p>
          <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] gap-8 lg:gap-12 items-center mb-12 sm:mb-16">
            <div>
              <h1 className="text-[clamp(38px,5.7vw,76px)] leading-[0.99] tracking-[-0.065em] font-medium max-w-[740px]">
                Лейбл и артист.
                <br />
                <span className="text-[#E23A34]">Общий результат.</span>
              </h1>
              <div className="max-w-[390px] mt-6 lg:pb-2">
                <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#6E6D73]">
                  Релизы, задачи и согласования в одном месте. Понятно лейблу и
                  артисту.
                </p>
                <div className="flex flex-wrap gap-3 mt-7">
                  <a
                    href="/signup?role=label"
                    data-landing-event="hero_label_cta"
                    className={primary}
                  >
                    Подключить лейбл <ArrowUpRight size={16} />
                  </a>
                  <a
                    href="/signup?role=artist"
                    data-landing-event="hero_artist_cta"
                    className={secondary}
                  >
                    Я артист
                  </a>
                </div>
              </div>
            </div>
            <InlineLogin />
          </div>
          <h2 className="sr-only">Два кабинета — один план релиза</h2>
          <CollaborationPreview />
          <div className="flex flex-wrap justify-between gap-3 mt-4 text-[11px] text-[#6E6D73]">
            <span>Create. Connect. Grow.</span>
            <a href="#product" className="flex items-center gap-2">
              Посмотреть кабинеты <ArrowDown size={13} />
            </a>
          </div>
        </section>
        <section className={styles.section} aria-labelledby="problem-title">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-20">
            <div>
              <h2 id="problem-title" className={styles.heading}>
                Взаимодействие проще, когда всё понятно обоим.
              </h2>
              <p className={styles.copy}>
                Демо в мессенджерах. Файлы в облаках. Согласования в чатах.
                Задачи в таблицах. В UNIT обе стороны видят, что согласовано,
                кто за что отвечает и какой шаг следующий.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
              <div>
                <h3 className="font-medium text-[16px] mb-5 text-[#6E6D73]">
                  Без UNIT
                </h3>
                {[
                  "Разрозненные файлы",
                  "Потерянные версии",
                  "Несогласованные задачи",
                  "Непрозрачный процесс",
                ].map((text) => (
                  <p
                    key={text}
                    className="flex items-start gap-2 text-[13px] text-[#6E6D73] py-3 border-b-[0.5px] border-[#ECEAE5]"
                  >
                    <Minus size={16} className="shrink-0" />
                    {text}
                  </p>
                ))}
              </div>
              <div>
                <h3 className="font-medium text-[16px] mb-5">С UNIT</h3>
                {[
                  "Единая библиотека",
                  "Контролируемый доступ",
                  "Понятные процессы",
                  "Совместная работа",
                ].map((text) => (
                  <p
                    key={text}
                    className="flex items-start gap-2 text-[13px] py-3 border-b-[0.5px] border-[#ECEAE5]"
                  >
                    <Check size={16} className="shrink-0" />
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section
          className={styles.section}
          aria-label="UNIT для артистов и лейблов"
        >
          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                id: "labels",
                title: "Для лейблов",
                text: "Собирай работу команды и артистов вокруг общего плана. Согласовывай материалы, обозначай сроки и давай понятную обратную связь.",
                items: [
                  "Ростер артистов",
                  "Согласование релизов",
                  "Материалы и работа команды",
                ],
                role: "label",
                cta: "Подключить лейбл",
              },
              {
                id: "artists",
                title: "Для артистов",
                text: "Видь план работы с лейблом, передавай материалы и получай обратную связь. Понимай, что уже принято и какой шаг сделать дальше.",
                items: [
                  "Библиотека музыки",
                  "Управление демо",
                  "Совместная подготовка релизов",
                ],
                role: "artist",
                cta: "Создать кабинет артиста",
              },
            ].map((item) => (
              <article
                id={item.id}
                key={item.id}
                className="scroll-mt-6 rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-[#F0EEEA] p-6 sm:p-10 flex flex-col"
              >
                <h2 className="text-[32px] sm:text-[40px] font-medium tracking-[-0.04em]">
                  {item.title}
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-[#17161A] max-w-[400px]">
                  {item.text}
                </p>
                <ul className="my-7 space-y-3 text-[14px]">
                  {item.items.map((text) => (
                    <li key={text} className="flex gap-3">
                      <Check size={17} />
                      {text}
                    </li>
                  ))}
                </ul>
                <a
                  href={`/signup?role=${item.role}`}
                  data-landing-event={`${item.role}_section_cta`}
                  className={`${secondary} mt-auto self-start max-w-full rounded-[12px] sm:rounded-full`}
                >
                  {item.cta}
                  <ArrowUpRight size={15} className="shrink-0" />
                </a>
              </article>
            ))}
          </div>
        </section>
        <section
          id="features"
          className={styles.section}
          aria-labelledby="features-title"
        >
          <h2 id="features-title" className={`${styles.heading} max-w-[600px]`}>
            От ростера до выпуска и продвижения.
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 mt-10">
            {features.map((feature, i) => {
              const Icon = icons[i];
              return (
                <article
                  key={feature.title}
                  className="border-t-[0.5px] border-[#ECEAE5] py-7"
                >
                  <Icon size={23} strokeWidth={1.5} className="mb-6" />
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <h3 className="text-[18px] font-medium tracking-[-0.02em]">
                      {feature.title}
                    </h3>
                    {feature.status === "development" && (
                      <span className="text-[11px] text-[#17161A] bg-[#F0EEEA] rounded-full px-2 py-1">
                        В разработке
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#6E6D73] max-w-[340px]">
                    {feature.text}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
        <section
          id="workflow"
          className={styles.section}
          aria-labelledby="workflow-title"
        >
          <h2 id="workflow-title" className={`${styles.heading} max-w-[680px]`}>
            Организуй работу лейбла за четыре шага.
          </h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
            {steps.map(([title, text], i) => (
              <li
                key={title}
                className="border-t-[0.5px] border-[#ECEAE5] pt-5"
              >
                <span className="text-[12px] tabular-nums text-[#6E6D73]">
                  0{i + 1}
                </span>
                <h3 className="mt-5 mb-3 text-[18px] font-medium">{title}</h3>
                <p className="text-[14px] leading-relaxed text-[#6E6D73]">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </section>
        <section
          id="product"
          className={styles.section}
          aria-labelledby="product-title"
        >
          <div className="sm:flex items-end justify-between gap-8 mb-9">
            <h2
              id="product-title"
              className={`${styles.heading} max-w-[650px]`}
            >
              Настоящий рабочий процесс. Без лишних инструментов.
            </h2>
            <p className="text-[12px] text-[#6E6D73] mt-5 sm:max-w-[180px]">
              Мобильные примеры совместной работы. Имена и данные вымышлены.
            </p>
          </div>
          <ProductTabs
            artist={<ProductPreview mode="artist" />}
            label={<ProductPreview mode="label" />}
          />
        </section>
        <section className={styles.section} aria-labelledby="trust-title">
          <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-20">
            <div>
              <h2 id="trust-title" className={styles.heading}>
                Доступ к музыке — по договорённости.
              </h2>
              <p className={styles.copy}>
                Материалы артиста не становятся автоматически доступными всем
                лейблам. Доступ для совместной работы определяется разрешениями.
              </p>
              <p className="mt-6 text-[12px] text-[#6E6D73]">
                Приватный обмен музыкой по ссылке проходит разработку и
                проверку.
              </p>
            </div>
            <div>
              {faq.map(([question, answer]) => (
                <details
                  key={question}
                  className="border-b-[0.5px] border-[#ECEAE5] py-5 group"
                >
                  <summary className="cursor-pointer text-[15px] font-medium pr-5 focus-visible:outline-2">
                    {question}
                  </summary>
                  <p className="text-[14px] leading-relaxed text-[#6E6D73] mt-4 pr-3">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className={`${styles.section} pb-16 sm:pb-24`}>
          <div className="border-t-[0.5px] border-[#ECEAE5] pt-12 sm:pt-20 grid lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
            <h2 className="text-[clamp(36px,4.7vw,64px)] leading-[1.05] font-medium tracking-[-0.05em]">
              Работайте вместе.
              <br />
              Двигайтесь к общему результату.
            </h2>
            <div>
              <p className="text-[15px] text-[#6E6D73] leading-relaxed mb-6">
                Пригласи артистов в UNIT. Общий план, понятные решения и
                обратная связь помогут команде двигать проекты вперёд.
              </p>
              <div className="flex flex-wrap gap-3">
                <a className={primary} href="/signup?role=label">
                  Подключить лейбл
                  <ArrowUpRight size={15} />
                </a>
                <a className={secondary} href="/signup?role=artist">
                  Я артист
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t-[0.5px] border-[#ECEAE5]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-9 flex flex-wrap items-start justify-between gap-8">
          <div>
            <Link
              prefetch={false}
              href="/"
              className="font-semibold text-[22px] tracking-[0.16em]"
            >
              UNIT.
            </Link>
            <p className="text-[12px] text-[#6E6D73] max-w-[260px] mt-3">
              Эффективное и прозрачное взаимодействие лейбла и артиста.
            </p>
          </div>
          <nav
            aria-label="Навигация в подвале"
            className="flex flex-wrap gap-x-7 gap-y-4 max-w-[550px] text-[13px]"
          >
            {[
              ...nav.slice(0, 3),
              ["Войти", "/login"],
              ["Регистрация", "/signup?role=label"],
            ].map(([text, href]) => (
              <a key={href} href={href}>
                {text}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
