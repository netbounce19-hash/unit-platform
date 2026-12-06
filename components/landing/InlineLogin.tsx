"use client";
import styles from "@/app/landing.module.css";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";

const inputClass =
  "w-full rounded-[12px] border border-[#E5E3DE] bg-[#FAFAF9] px-3 py-[11px] text-[14px] outline-none focus:border-[#17161A] focus-visible:ring-1 focus-visible:ring-[#17161A] placeholder:text-[#6E6D73]";
export default function InlineLogin({
  variant = "card",
}: {
  variant?: "card" | "panel";
}) {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"label" | "artist">("label");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"login" | "reset" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !email.trim() || !password) return;
    setBusy("login");
    setError(null);
    setNotice(null);
    try {
      // Load Supabase only after an explicit login/reset action, keeping the landing static.
      const { signInAccount } = await import("@/lib/supabase/login-actions");
      const destination = await signInAccount({
        email: email.trim(),
        password,
      });
      setPassword("");
      router.replace(destination);
    } catch (failure) {
      const message =
        failure instanceof Error ? failure.message : "Не удалось войти";
      setError(
        message === "Invalid login credentials"
          ? "Неверная почта или пароль"
          : message === "Email not confirmed"
            ? "Подтвердите почту по ссылке из письма"
            : "Не удалось войти. Проверьте данные и попробуйте ещё раз.",
      );
    } finally {
      setBusy(null);
    }
  };
  const reset = async () => {
    if (busy) return;
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError("Введите почту — пришлём ссылку для сброса пароля");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Проверьте адрес почты");
      return;
    }
    setBusy("reset");
    try {
      const { requestPasswordReset } =
        await import("@/lib/supabase/login-actions");
      await requestPasswordReset(email.trim());
      setNotice("Проверьте почту — отправили ссылку для сброса пароля.");
    } catch {
      setError("Не удалось отправить письмо. Попробуйте ещё раз.");
    } finally {
      setBusy(null);
    }
  };
  return (
    <section
      id="login"
      aria-labelledby="landing-login-title"
      className={
        variant === "panel"
          ? styles.loginPanel
          : "w-full max-w-[390px] lg:justify-self-end rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-white p-5 sm:p-7 scroll-mt-6"
      }
    >
      <h2
        id="landing-login-title"
        className="text-[22px] font-medium tracking-[-0.03em] mb-4"
      >
        Войти в UNIT
      </h2>
      {variant === "panel" && <p className={styles.roleLabel}>ТИП АККАУНТА</p>}
      <div
        role="group"
        aria-label="Тип аккаунта"
        className="grid grid-cols-2 gap-1 rounded-[12px] bg-[#F0EEEA] p-1 mb-4"
      >
        {(["label", "artist"] as const).map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={accountType === type}
            onClick={() => setAccountType(type)}
            className={`min-h-11 rounded-full px-[14px] py-[8px] text-[13px] font-medium ${accountType === type ? "bg-[#17161A] text-white" : "text-[#6E6D73] hover:text-[#17161A]"}`}
          >
            {type === "label" ? "Лейбл" : "Артист"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} aria-busy={!!busy}>
        <label
          htmlFor="landing-email"
          className="block text-[13px] font-medium mb-2"
        >
          Почта
        </label>
        <input
          id="landing-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
          placeholder="you@example.com"
        />
        <div className="flex justify-between items-center gap-3 mt-4 mb-2">
          <label htmlFor="landing-password" className="text-[13px] font-medium">
            Пароль
          </label>
          <button
            type="button"
            onClick={reset}
            disabled={!!busy}
            className="min-h-11 text-[12px] text-[#6E6D73] hover:text-[#17161A] rounded-full disabled:opacity-50"
          >
            {busy === "reset" ? "Отправляем…" : "Забыли пароль?"}
          </button>
        </div>
        <input
          id="landing-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClass}
        />
        {error && (
          <p role="alert" className="text-[13px] mt-3 leading-relaxed">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-[13px] mt-3 leading-relaxed">
            {notice}
          </p>
        )}
        <button
          disabled={!!busy || !email.trim() || !password}
          type="submit"
          className="mt-5 w-full min-h-11 flex justify-center items-center gap-2 rounded-full bg-[#17161A] text-white text-[14px] font-medium px-[18px] py-[10px] hover:bg-[#2A282E] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {busy === "login" && (
            <Loader2
              aria-hidden="true"
              size={15}
              className="animate-spin motion-reduce:animate-none"
            />
          )}
          Войти
        </button>
      </form>
      <div className="border-t-[0.5px] border-[#ECEAE5] mt-4 pt-3 flex flex-wrap gap-2 items-center justify-between text-[12px]">
        <span className="text-[#6E6D73]">Впервые в UNIT?</span>
        <Link
          prefetch={false}
          href={`/signup?role=${accountType}`}
          className="inline-flex items-center gap-1 min-h-11 font-medium"
        >
          Создать аккаунт
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
