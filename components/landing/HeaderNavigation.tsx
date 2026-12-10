"use client";
import { useRef, useState } from "react";
import styles from "@/app/landing.module.css";

// Copy approved in Figma's four information overlays.
const panels = [
  { nav: "Что такое UNIT", eyebrow: "01 / ПЛАТФОРМА", title: "Что такое UNIT?", paragraphs: ["UNIT — рабочее пространство для независимых артистов, лейблов и музыкальных команд.", "Музыкальные материалы, демо, релизы и совместная работа — в одной системе."], footer: "Для артистов · Для лейблов" },
  { nav: "Тестовый доступ", eyebrow: "02 / РАННИЙ ДОСТУП", title: "Запросить тестовый доступ", paragraphs: ["UNIT развивается в режиме раннего запуска.", "Оставьте Telegram в листе ожидания на главной странице — это действующий способ сообщить о заинтересованности в тестировании."], footer: "Лист ожидания доступен внизу страницы" },
  { nav: "Условия и тарифы", eyebrow: "03 / ИНФОРМАЦИЯ", title: "Условия и тарифы", paragraphs: ["Публичные тарифы и коммерческие условия пока не опубликованы.", "Информация о стоимости и формате доступа появится после утверждения условий запуска."], footer: "Без неподтверждённых цен и обещаний" },
  { nav: "О нас", eyebrow: "04 / UNIT", title: "О нас", paragraphs: ["UNIT создаётся как инструмент для более понятной и организованной работы в музыкальной индустрии.", "В центре продукта — независимые артисты, лейблы и реальные процессы создания и выпуска музыки."], footer: "Create · Connect · Grow" },
];

export default function HeaderNavigation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const panel = active === null ? null : panels[active];
  function open(index: number | null, button: HTMLButtonElement) {
    trigger.current = button;
    setActive(index);
    dialog.current?.showModal();
  }
  function close() { dialog.current?.close(); }
  return <>
    <nav className={styles.desktopNav} aria-label="О платформе UNIT">
      {panels.map((item, index) => <button key={item.nav} type="button" aria-haspopup="dialog" aria-controls="unit-information" onClick={(event) => open(index, event.currentTarget)}>{item.nav}</button>)}
    </nav>
    <button className={styles.mobileMenu} type="button" aria-haspopup="dialog" aria-controls="unit-information" onClick={(event) => open(null, event.currentTarget)}>Меню <span aria-hidden="true">≡</span></button>
    <dialog ref={dialog} id="unit-information" className={`${styles.information} ${panel ? "" : styles.menuDialog}`} data-early-access={active === 1 || undefined} aria-labelledby="unit-information-title" onClose={() => trigger.current?.focus()} onKeyDown={(event) => {
      if (event.key !== "Tab") return;
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex="0"]'));
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }} onClick={(event) => { if (event.target === event.currentTarget) { const box = event.currentTarget.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close(); } }}>
      {panel ? <>
        <div className={styles.informationTop}><p>{panel.eyebrow}</p><button type="button" aria-label="Закрыть" onClick={close}>×</button></div>
        <h2 id="unit-information-title">{panel.title}</h2>
        {panel.paragraphs.map((paragraph) => <p key={paragraph} className={styles.informationParagraph}>{paragraph}</p>)}
        <div className={styles.informationFooter}>{active === 1 ? <a href="#waitlist" onClick={() => { close(); requestAnimationFrame(() => document.getElementById("waitlist-telegram")?.focus()); }}>{panel.footer}</a> : panel.footer}</div>
      </> : <>
        <h2 id="unit-information-title">UNIT / МЕНЮ</h2>
        <nav aria-label="О платформе UNIT">{panels.map((item, index) => <button key={item.nav} type="button" onClick={() => { setActive(index); requestAnimationFrame(() => dialog.current?.querySelector<HTMLButtonElement>("button")?.focus()); }}>{item.nav}</button>)}</nav>
        <button type="button" className={styles.menuClose} onClick={close}>Закрыть ×</button>
      </>}
    </dialog>
  </>;
}
