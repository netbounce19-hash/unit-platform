"use client";
import { useState } from "react";
import styles from "@/app/landing.module.css";
import { Loader2 } from "lucide-react";
import { normalizeTelegram } from "@/lib/waitlist/telegram";

export default function Waitlist() {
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
    <section id="waitlist" className={styles.waitlistContent} aria-labelledby="waitlist-title">
      <div className={styles.waitlistCopy}>
        <p className={styles.eyebrow}>РАННИЙ ДОСТУП</p>
        <h2 id="waitlist-title">
          {saved ? "Вы в листе ожидания" : <><span className={styles.desktopCopy}>Присоединиться к листу ожидания</span><span className={styles.mobileCopy}>Будь среди первых.</span></>}
        </h2>
        <p role={saved ? "status" : undefined}>
          {saved ? "Сообщим о запуске в Telegram." : <><span className={styles.desktopCopy}>Оставь Telegram — сообщим, когда откроется доступ.</span><span className={styles.mobileCopy}>Оставь Telegram — сообщим о запуске UNIT.</span></>}
        </p>
      </div>
      {!saved && <form id="waitlist-form" onSubmit={submit} aria-busy={busy} className={styles.waitlistForm}>
        <label htmlFor="waitlist-telegram">Ваш Telegram</label>
        <div className={styles.waitlistFields}>
          <input id="waitlist-telegram" name="telegram" type="text" inputMode="text" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={200} value={telegram} onChange={(event) => setTelegram(event.target.value)} aria-invalid={!!error} aria-describedby={error ? "waitlist-error" : "waitlist-purpose"} placeholder="@username" />
          <button type="submit" disabled={busy || !telegram.trim()}>
            {busy && <Loader2 size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
            Записаться
          </button>
        </div>
        <div hidden aria-hidden="true"><label htmlFor="waitlist-website">Website</label><input id="waitlist-website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <p id="waitlist-purpose" className={styles.waitlistPurpose}>Только чтобы сообщить о запуске UNIT.</p>
        {error && <p id="waitlist-error" role="alert" className={styles.waitlistError}>{error}</p>}
      </form>}
    </section>
  );
}
