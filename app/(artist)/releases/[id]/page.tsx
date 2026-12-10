"use client";

import { formatTrackDuration } from "@/lib/releaseRequirements";

import { use, useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Disc3,
  Upload,
  Loader2,
  FileAudio,
  ImageIcon,
  FileText,
  ExternalLink,
  Check,
  CircleAlert,
  ShieldCheck,
} from "lucide-react";
import { formatPlannedDate } from "@/components/artist/ReleaseCarousel";
import ReleasePromoCard from "@/components/artist/ReleasePromoCard";
import {
  fetchRelease,
  updateRelease,
  listReleaseAssets,
  addReleaseAsset,
  releaseStatusLabels,
  type ReleaseView,
  type ReleaseAsset,
} from "@/lib/supabase/cabinet";
import { formatBytes, type AssetKind } from "@/lib/supabase/uploads";

const KINDS: { key: AssetKind; label: string; accept: string; icon: React.ReactNode }[] = [
  {
    key: "audio",
    label: "Аудио",
    accept: "audio/*,.wav,.flac,.mp3,.aiff",
    icon: <FileAudio className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    key: "photo",
    label: "Обложка",
    accept: "image/*,.jpg,.jpeg,.png,.webp",
    icon: <ImageIcon className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    key: "document",
    label: "Документ",
    accept: ".pdf,.doc,.docx,.txt,.rtf",
    icon: <FileText className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
];

export default function ReleasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [release, setRelease] = useState<ReleaseView | null>(null);
  const [assets, setAssets] = useState<ReleaseAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [savingDate, setSavingDate] = useState(false);
  const [kind, setKind] = useState<AssetKind>("audio");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cleanRef = useRef<HTMLInputElement>(null);
  const [cleanProgress, setCleanProgress] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetchRelease(id);
      setRelease(r);
      setDate(r?.planned_date ?? "");
      if (r) setAssets(await listReleaseAssets(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить релиз");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const saveDate = async () => {
    setSavingDate(true);
    setError(null);
    try {
      await updateRelease(id, { plannedDate: date || null });
      setRelease((r) => (r ? { ...r, planned_date: date || null } : r));
      setToast("Дата релиза сохранена");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить дату");
    } finally {
      setSavingDate(false);
    }
  };

  // Цензурная версия по запросу модерации — отдельный аудиофайл с отметкой
  const onPickClean = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setCleanProgress(0);
    try {
      await addReleaseAsset(id, file, "audio", setCleanProgress, { clean: true });
      setAssets(await listReleaseAssets(id));
      setToast("Цензурная версия отправлена лейблу");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Загрузка не удалась");
    } finally {
      setCleanProgress(null);
      if (cleanRef.current) cleanRef.current.value = "";
    }
  };

  const onPick = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      await addReleaseAsset(id, file, kind, setProgress);
      setAssets(await listReleaseAssets(id));
      setToast("Файл добавлен к релизу");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Загрузка не удалась");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#A6A5AB]">
        <Loader2 className="w-5 h-5 animate-spin" strokeWidth={2} />
      </div>
    );
  }

  if (!release) {
    return (
      <>
        <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] p-[22px]">
          <div className="text-[16px] font-semibold tracking-[-0.01em]">Релиз не найден</div>
          <p className="text-[13px] text-[#6E6D73] mt-2">
            Возможно, он был удалён или у вас нет к нему доступа.
          </p>
        </div>
      </>
    );
  }

  const badge = releaseStatusLabels[release.status] ?? {
    label: release.status,
    cls: "bg-[#F0EEEA] text-[#6E6D73]",
  };
  const current = KINDS.find((k) => k.key === kind)!;
  const uploading = progress !== null;
  const dateChanged = (release.planned_date ?? "") !== date;

  return (
    <>
      {/* На десктопе: слева статус и дата, справа загрузка и файлы.
          Порядок блоков тот же, что на телефоне. */}
      <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
      <div className="min-w-0">
      {/* Шапка релиза */}
      <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] p-[22px] mb-4">
        <div className="flex items-center gap-4">
          <div className="w-[72px] h-[72px] rounded-[12px] overflow-hidden border-[0.5px] border-[#ECEAE5] shrink-0 bg-[#17161A] flex items-center justify-center">
            {release.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={release.coverUrl}
                alt={`Обложка релиза ${release.title}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <Disc3 className="w-8 h-8 text-white/60" strokeWidth={1.5} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[20px] font-medium tracking-[-0.01em] truncate">
              {release.title}
            </div>
            {release.genre && release.duration_seconds && release.track_version && (
              <p className="mt-2 text-[13px] text-[#6E6D73]">
                {release.genre} · {formatTrackDuration(release.duration_seconds)} · {release.track_version === "instrumental" ? "Инструментальный" : "Полный трек"}
              </p>
            )}
            <div className="flex items-center gap-[6px] text-[13px] text-[#6E6D73] mt-[3px]">
              <CalendarDays className="w-[14px] h-[14px] shrink-0" strokeWidth={1.75} />
              {formatPlannedDate(release.planned_date) ?? (
                <span className="text-[#A6A5AB]">Дата не назначена</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Приёмка менеджером */}
      <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] p-[22px] mb-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="text-[16px] font-semibold tracking-[-0.01em]">Приёмка менеджером</div>
          <span
            className={`text-[12px] font-medium px-[10px] py-[4px] rounded-full shrink-0 ${badge.cls}`}
          >
            {badge.label}
          </span>
        </div>
        <p className="text-[13px] text-[#6E6D73] leading-[1.5]">
          {release.status === "pending_approval" &&
            "Релиз отправлен менеджеру и ждёт решения. Пока он на согласовании, можно догружать материалы."}
          {release.status === "approved" &&
            `Менеджер принял релиз${release.approved_at ? ` ${formatPlannedDate(release.approved_at.slice(0, 10))}` : ""}.`}
          {release.status === "rejected" &&
            "Менеджер отклонил релиз. Свяжитесь с ним в чате, чтобы узнать причину."}
          {release.status === "in_progress" && "Лейбл ведёт релиз в работу."}
          {release.status === "released" && "Релиз вышел и доступен на площадках."}
          {release.status === "draft" && "Черновик ещё не отправлен менеджеру."}
        </p>
        {!release.org_id && (
          <div className="flex items-start gap-[10px] rounded-[12px] border-[0.5px] border-[#F0E2BF] bg-[#FBF1DE] px-[14px] py-[11px] mt-3">
            <CircleAlert className="w-[14px] h-[14px] text-[#8A5A16] shrink-0 mt-[2px]" strokeWidth={2} />
            <p className="text-[12px] leading-[1.45] text-[#6E6D73]">
              Этот релиз не привязан к лейблу, поэтому менеджер его не видит. Так бывает у релизов,
              созданных до подключения приёмки.
            </p>
          </div>
        )}
      </div>

      {/* Модерация — после приёмки лейбл проверяет трек перед отгрузкой */}
      {(release.status === "approved" || release.status === "in_progress" || release.status === "released") &&
        release.org_id && (
          <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] p-[22px] mb-4">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
                <ShieldCheck className="w-[17px] h-[17px] text-[#6E6D73]" strokeWidth={1.75} />
                Модерация
              </div>
              <span
                className={`text-[12px] font-medium px-[10px] py-[4px] rounded-full shrink-0 ${
                  release.moderation_status === "passed"
                    ? "bg-[#E9F6EF] text-[#166B49]"
                    : release.moderation_status === "needs_changes"
                      ? "bg-[#F0EEEA] text-[#17161A]"
                      : "bg-[#FBF1DE] text-[#8A5A16]"
                }`}
              >
                {release.moderation_status === "passed"
                  ? "Пройдена"
                  : release.moderation_status === "needs_changes"
                    ? "Нужны правки"
                    : "Идёт проверка"}
              </span>
            </div>

            {release.moderation_status === "pending" && (
              <p className="text-[13px] text-[#6E6D73] leading-[1.5]">
                Перед отгрузкой лейбл прослушивает трек и проверяет его на ограничения закона. Если что-то
                нужно поправить, здесь появится комментарий.
              </p>
            )}

            {release.moderation_status === "passed" && (
              <p className="text-[13px] text-[#6E6D73] leading-[1.5]">
                Трек проверен
                {release.moderated_at ? ` ${formatPlannedDate(release.moderated_at.slice(0, 10))}` : ""}
                {release.is_explicit ? " и отмечен знаком 18+." : "."}
              </p>
            )}

            {release.moderation_status === "needs_changes" && (
              <>
                {release.moderation_comment && (
                  <div className="rounded-[12px] bg-[#FAFAF9] border-[0.5px] border-[#ECEAE5] px-[14px] py-[11px] text-[13px] leading-[1.5] mb-3">
                    <div className="text-[11.5px] text-[#A6A5AB] mb-1">Комментарий лейбла</div>
                    {release.moderation_comment}
                  </div>
                )}
                <input
                  ref={cleanRef}
                  type="file"
                  accept="audio/*,.wav,.flac,.mp3,.aiff"
                  className="hidden"
                  onChange={(e) => onPickClean(e.target.files?.[0] ?? null)}
                />
                <button
                  onClick={() => cleanRef.current?.click()}
                  disabled={cleanProgress !== null}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#17161A] text-white font-medium text-[14px] px-[18px] py-[10px] rounded-full hover:bg-[#2A282E] transition disabled:opacity-60"
                >
                  {cleanProgress !== null ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Загрузка… {cleanProgress}%
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" strokeWidth={2} />
                      Загрузить цензурную версию
                    </>
                  )}
                </button>
                <p className="text-[12px] text-[#A6A5AB] mt-2">
                  Если правки не про цензурную версию — ответьте менеджеру в чате.
                </p>
              </>
            )}
          </div>
        )}

      {/* Питчинг и кампании лейбла по этому релизу */}
      {release.org_id && <ReleasePromoCard releaseId={release.id} />}

      {/* Дата релиза */}
      <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] p-[22px] mb-4">
        <div className="text-[16px] font-semibold tracking-[-0.01em] mb-1">Дата релиза</div>
        <p className="text-[13px] text-[#6E6D73] mb-3">
          Менеджер видит эту дату в кабинете лейбла и планирует по ней питчинг.
        </p>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 text-[14px] rounded-[12px] border border-[#E5E3DE] bg-white px-3 py-[10px] outline-none focus:border-[#17161A] transition"
          />
          <button
            onClick={saveDate}
            disabled={!dateChanged || savingDate}
            className="shrink-0 bg-[#17161A] text-white font-medium text-[14px] px-[18px] py-[10px] rounded-full hover:bg-[#2A282E] transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {savingDate ? "Сохраняем…" : "Сохранить"}
          </button>
        </div>
      </div>

      </div>

      <div className="min-w-0">
      {/* Догрузить данные */}
      <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] p-[22px] mb-4">
        <div className="text-[16px] font-semibold tracking-[-0.01em] mb-1">Догрузить данные</div>
        <p className="text-[13px] text-[#6E6D73] mb-4">
          Мастер, обложка или документы — файлы прикрепятся к этому релизу.
        </p>

        <div className="grid grid-cols-3 gap-2 mb-3">
          {KINDS.map((k) => (
            <button
              key={k.key}
              onClick={() => setKind(k.key)}
              disabled={uploading}
              className={`flex items-center justify-center gap-2 text-[13px] font-medium rounded-full px-[14px] py-[8px] border transition disabled:opacity-50 ${
                kind === k.key
                  ? "border-[#17161A] bg-[#F0EEEA] text-[#17161A]"
                  : "border-[#E5E3DE] bg-white text-[#6E6D73] hover:border-[#D2D0CB]"
              }`}
            >
              {k.icon}
              {k.label}
            </button>
          ))}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={current.accept}
          className="hidden"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        />

        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-3 rounded-[12px] border border-dashed border-[#D2D0CB] px-5 py-[16px] hover:border-[#17161A] hover:bg-[#F0EEEA]/50 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span className="w-9 h-9 rounded-full bg-[#17161A] text-white flex items-center justify-center shrink-0">
            <Upload className="w-[18px] h-[18px]" strokeWidth={2} />
          </span>
          <span className="text-[14px] font-medium">
            {uploading ? `Загрузка… ${progress}%` : `Выбрать ${current.label.toLowerCase()}`}
          </span>
        </button>

        {uploading && (
          <div className="h-2 bg-[#F0EEEA] rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-[#17161A] rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Файлы релиза */}
      <div className="bg-white border-[0.5px] border-[#ECEAE5] rounded-[16px] px-[22px] pt-[18px] pb-[14px] mb-4">
        <div className="text-[16px] font-semibold tracking-[-0.01em] mb-1">Файлы релиза</div>
        {assets.length === 0 ? (
          <div className="py-8 text-[13px] text-[#A6A5AB] text-center">
            К релизу пока ничего не прикреплено
          </div>
        ) : (
          assets.map((a, i) => (
            <div
              key={a.id}
              className={`flex items-center gap-3 py-[13px] ${
                i > 0 ? "border-t-[0.5px] border-[#ECEAE5]" : ""
              }`}
            >
              <span className="w-9 h-9 rounded-[12px] bg-[#F0EEEA] text-[#6E6D73] flex items-center justify-center shrink-0">
                {KINDS.find((k) => k.key === a.kind)?.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[14px] font-medium truncate">{a.title}</span>
                  {a.is_clean_version && (
                    <span className="text-[11px] font-medium px-[8px] py-[2px] rounded-full bg-[#F0EEEA] text-[#17161A] shrink-0">
                      цензурная
                    </span>
                  )}
                </div>
                <div className="text-[12px] text-[#A6A5AB] mt-[2px]">
                  {formatBytes(a.size_bytes)} · {new Date(a.created_at).toLocaleDateString("ru-RU")}
                </div>
              </div>
              {a.url && (
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Открыть ${a.title}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#6E6D73] hover:bg-[#F0EEEA] transition shrink-0"
                >
                  <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                </a>
              )}
            </div>
          ))
        )}
      </div>

      </div>
      </div>

      {error && (
        <div className="text-[13px] text-[#17161A] bg-[#F0EEEA] border-[0.5px] border-[#D2D0CB] rounded-[12px] px-3 py-[9px]">
          {error}
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-[10px] bg-[#17161A] text-white text-[13px] font-medium pl-[14px] pr-[18px] py-[11px] rounded-full"
        >
          <span className="w-5 h-5 rounded-full bg-[#1F9D6B] flex items-center justify-center shrink-0">
            <Check className="w-[13px] h-[13px]" strokeWidth={3} />
          </span>
          {toast}
        </div>
      )}
    </>
  );
}
