"use client";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { normalizeTelegram } from "@/lib/waitlist/telegram";

export default function Waitlist() {
  const [open, setOpen] = useState(false);
  const [telegram, setTelegram] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    const normalized = normalizeTelegram(telegram);
    if (!normalized) {
      setError("Укажите @username или ссылку t.me/username");
      return;
    }
    setBusy(true);
    try {
      const data = new FormData(event.currentTarget);
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegram: normalized,
          website: data.get("website") || "",
        }),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) throw new Error("SAVE_FAILED");
      setSaved(true);
      setTelegram("");
    } catch {
      setError("Не удалось записаться. Попробуйте ещё раз позже.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section
      className="border-t-[0.5px] border-[#D2D0CB] p-6"
      aria-labelledby="waitlist-title"
    >
      {saved ? (
        <div role="status">
          <h2
            id="waitlist-title"
            className="text-[21px] font-medium tracking-[-0.025em]"
          >
            Вы в листе ожидания
          </h2>
          <p className="text-[12px] text-[#6E6D73] mt-2">
            Сообщим о запуске в Telegram.
          </p>
        </div>
      ) : (
        <>
          <button
            id="waitlist-title"
            type="button"
            aria-expanded={open}
            aria-controls="waitlist-form"
            onClick={() => setOpen(!open)}
            className="min-h-11 w-full flex justify-between items-center gap-3 text-left text-[14px] font-medium rounded-[12px]"
          >
            Добавиться в лист ожидания
            <ArrowRight size={17} aria-hidden="true" className="shrink-0" />
          </button>
          <form
            id="waitlist-form"
            hidden={!open}
            onSubmit={submit}
            aria-busy={busy}
            className="mt-4"
          >
            <label
              htmlFor="waitlist-telegram"
              className="block text-[13px] mb-2"
            >
              Ваш Telegram
            </label>
            <input
              id="waitlist-telegram"
              name="telegram"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={200}
              value={telegram}
              onChange={(event) => setTelegram(event.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "waitlist-error" : "waitlist-purpose"}
              placeholder="@username"
              className="w-full rounded-[12px] border border-[#E5E3DE] bg-white px-3 py-[11px] text-[14px] outline-none focus:border-[#17161A]"
            />
            <div hidden aria-hidden="true">
              <label htmlFor="waitlist-website">Website</label>
              <input
                id="waitlist-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <p
              id="waitlist-purpose"
              className="text-[11px] text-[#6E6D73] mt-2"
            >
              Только для сообщения о запуске UNIT.
            </p>
            {error && (
              <p id="waitlist-error" role="alert" className="text-[12px] mt-3">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || !telegram.trim()}
              className="mt-4 w-full min-h-11 flex justify-center items-center gap-2 rounded-full bg-[#17161A] text-white text-[13px] font-medium px-[14px] py-[8px] disabled:opacity-40"
            >
              {busy && (
                <Loader2
                  size={14}
                  aria-hidden="true"
                  className="animate-spin motion-reduce:animate-none"
                />
              )}
              Записаться
            </button>
          </form>
        </>
      )}
    </section>
  );
}
