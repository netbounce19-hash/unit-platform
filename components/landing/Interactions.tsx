"use client";
import { useEffect, useRef, useState } from "react";
import { emitLandingEvent, type LandingEvent } from "@/lib/landing/analytics";
import { Menu, X } from "lucide-react";
export const navItems = [
  ["Возможности", "#features"],
  ["Для лейблов", "#labels"],
  ["Для артистов", "#artists"],
  ["Как это работает", "#workflow"],
];
export function LandingEvents() {
  useEffect(() => {
    emitLandingEvent("landing_view");
    const click = (event: MouseEvent) => {
      const target = (event.target as Element).closest<HTMLElement>(
        "[data-landing-event]",
      );
      if (target) emitLandingEvent(target.dataset.landingEvent as LandingEvent);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="lg:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        className="w-11 h-11 flex items-center justify-center rounded-full focus-visible:outline-2"
        aria-label={open ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={open}
        aria-controls="landing-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <nav
          id="landing-menu"
          aria-label="Мобильная навигация"
          className="absolute top-full inset-x-0 bg-[#FAFAF9] border-b-[0.5px] border-[#ECEAE5] p-5 flex flex-col gap-1"
          onClick={() => setOpen(false)}
        >
          {navItems.map(([label, href]) => (
            <a
              className="px-3 py-3 rounded-[12px] hover:bg-[#F0EEEA] focus-visible:outline-2"
              key={href}
              href={href}
            >
              {label}
            </a>
          ))}
          <a className="px-3 py-3" href="/login">
            Войти
          </a>
          <a className="px-3 py-3 font-medium" href="/signup?role=label">
            Подключить лейбл
          </a>
        </nav>
      )}
    </div>
  );
}
export function ProductTabs({
  artist,
  label,
}: {
  artist: React.ReactNode;
  label: React.ReactNode;
}) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div>
      <div
        role="tablist"
        aria-label="Посмотреть кабинет"
        className="inline-flex flex-wrap gap-1 p-1 rounded-[12px] border border-[#E5E3DE] mb-6"
      >
        {["Label Dashboard", "Artist Dashboard"].map((name, index) => (
          <button
            key={name}
            ref={(element) => {
              refs.current[index] = element;
            }}
            role="tab"
            id={`preview-tab-${index}`}
            aria-controls={`preview-panel-${index}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              if (
                ["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)
              ) {
                event.preventDefault();
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? 1
                      : 1 - index;
                setActive(next);
                refs.current[next]?.focus();
              }
            }}
            className={`px-[14px] py-[10px] text-[13px] rounded-[12px] focus-visible:outline-2 ${active === index ? "bg-[#17161A] text-white" : "hover:bg-[#F0EEEA]"}`}
          >
            {name}
          </button>
        ))}
      </div>
      {[label, artist].map((view, index) => (
        <div
          key={index}
          id={`preview-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`preview-tab-${index}`}
          hidden={active !== index}
          tabIndex={0}
        >
          {view}
        </div>
      ))}
    </div>
  );
}
