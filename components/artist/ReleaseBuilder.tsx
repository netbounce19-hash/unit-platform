"use client";

import { useEffect, useRef, useState, DragEvent } from "react";
import ReleaseMaterials, { MATERIAL_DRAG_TYPE, type ReleaseSlot } from "./ReleaseMaterials";
import { getSignedUrl, type Asset } from "@/lib/supabase/uploads";
import { getSupabase } from "@/lib/supabase/client";
import { releaseDraft } from "@/lib/releaseDraft";
import {
  Plus,
  Trash2,
  FileAudio,
  FileText,
  Users,
  Copyright,
  Check,
  ImagePlus,
  Paperclip,
  Loader2,
} from "lucide-react";
import { parseTrackDuration, RELEASE_GENRES, validateMaster, validateReleaseCover, type TrackVersion } from "@/lib/releaseRequirements";
import { createRelease } from "@/lib/supabase/cabinet";

interface CoAuthor {
  id: number;
  name: string;
  role: string;
  share: string; // percent as string for controlled input
}

const ROLES = [
  "Автор музыки",
  "Автор текста",
  "Исполнитель",
  "Продюсер",
  "Аранжировщик",
];

// ── Compact light-themed file dropzone ─────────────────────
function UploadField({
  icon,
  label,
  hint,
  accept,
  file,
  onFile,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  accept: string;
  file: File | null;
  onFile: (f: File | null) => void;
}) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFile(f);
  };

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setDragging(false);
      }}
      onDrop={handleDrop}
      className={`flex items-center gap-3 rounded-[12px] border border-dashed px-4 py-[14px] cursor-pointer focus-within:ring-2 focus-within:ring-[#17161A] transition ${
        dragging
          ? "border-[#17161A] bg-[#F0EEEA]"
          : file
          ? "border-[#1F9D6B]/50 bg-[#E9F6EF]"
          : "border-[#D2D0CB] hover:border-[#17161A]/50 hover:bg-[#FAFAF9]"
      }`}
    >
      <input
        type="file"
        accept={accept}
        className="sr-only"
        aria-label={label}
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) onFile(file); }}
      />
      <span
        className={`w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 ${
          file ? "bg-[#1F9D6B] text-white" : "bg-[#F0EEEA] text-[#6E6D73]"
        }`}
      >
        {file ? <Check className="w-[18px] h-[18px]" strokeWidth={2.5} /> : icon}
      </span>
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-[#17161A]">{label}</div>
        <div className="text-[12px] text-[#A6A5AB] truncate">
          {file ? file.name : hint}
        </div>
      </div>
    </label>
  );
}

// ── Multi-file upload (PDF-договора) ───────────────────────
function MultiFileField({
  files,
  onAdd,
  onRemove,
}: {
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = Array.from(e.dataTransfer.files || []);
          if (dropped.length) onAdd(dropped);
        }}
        className={`flex items-center gap-3 rounded-[12px] border border-dashed px-4 py-[14px] cursor-pointer transition ${
          dragging
            ? "border-[#17161A] bg-[#F0EEEA]"
            : "border-[#D2D0CB] hover:border-[#17161A]/50 hover:bg-[#FAFAF9]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            const picked = Array.from(e.target.files || []);
            if (picked.length) onAdd(picked);
            e.target.value = "";
          }}
        />
        <span className="w-9 h-9 rounded-[12px] bg-[#F0EEEA] text-[#6E6D73] flex items-center justify-center shrink-0">
          <Paperclip className="w-[18px] h-[18px]" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-[#17161A]">
            Загрузить договора (PDF)
          </div>
          <div className="text-[12px] text-[#A6A5AB]">
            Можно несколько файлов
          </div>
        </div>
      </div>

      {files.map((f, i) => (
        <div
          key={i}
          className="flex items-center gap-2 rounded-[12px] bg-[#FAFAF9] border-[0.5px] border-[#ECEAE5] px-3 py-[8px]"
        >
          <FileText className="w-[15px] h-[15px] text-[#6E6D73] shrink-0" strokeWidth={1.75} />
          <span className="text-[13px] text-[#17161A] truncate flex-1">{f.name}</span>
          <button
            onClick={() => onRemove(i)}
            aria-label="Удалить документ"
            className="w-6 h-6 shrink-0 rounded-[12px] flex items-center justify-center text-[#A6A5AB] hover:text-[#17161A] hover:bg-[#F0EEEA] transition"
          >
            <Trash2 className="w-[14px] h-[14px]" strokeWidth={1.75} />
          </button>
        </div>
      ))}
    </div>
  );
}

interface BuilderDraft {
  title: string;
  plannedDate: string;
  cover: File | null;
  audio: File | null;
  lyrics: File | null;
  copyrightHolder: string;
  coAuthors: CoAuthor[];
  docs: File[];
  genre: string;
  duration: string;
  version: TrackVersion;
}

async function draftOwner() {
  const { data, error } = await getSupabase().auth.getUser();
  if (error || !data.user) throw new Error("Войдите, чтобы работать с черновиком.");
  return data.user.id;
}

export default function ReleaseBuilder({ onClose, onSubmit }: {
  onClose: () => void;
  onSubmit: () => void;
}) {
  const [title, setTitle] = useState("");
  const [plannedDate, setPlannedDate] = useState("");
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [lyrics, setLyrics] = useState<File | null>(null);
  const [copyrightHolder, setCopyrightHolder] = useState("");
  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([
    { id: 1, name: "KXDE", role: "Автор музыки", share: "100" },
  ]);
  const [docs, setDocs] = useState<File[]>([]);
  const [genre, setGenre] = useState("");
  const [duration, setDuration] = useState("");
  const [version, setVersion] = useState<TrackVersion>("full");
  const [coverError, setCoverError] = useState("");
  const [masterError, setMasterError] = useState("");
  const coverRequest = useRef(0);
  const masterRequest = useRef(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [materials, setMaterials] = useState<Asset[]>([]);
  const [materialStatus, setMaterialStatus] = useState("");
  const [working, setWorking] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");
  const operations = useRef(false);

  async function addMaterial(asset: Asset, slot: ReleaseSlot) {
    const compatible = (slot === "master" && asset.kind === "audio") ||
      (slot === "cover" && asset.kind === "photo") ||
      ((slot === "documents" || slot === "lyrics") && asset.kind === "document");
    if (!compatible || (slot === "lyrics" && version !== "full")) {
      setMaterialStatus("Этот файл не подходит для выбранного поля.");
      return;
    }
    if (busy || operations.current) return;
    operations.current = true;
    setWorking(true);
    setMaterialStatus("Читаем файл из библиотеки…");
    try {
      const response = await fetch(await getSignedUrl(asset.storage_path, 120));
      if (!response.ok) throw new Error("Не удалось прочитать файл из библиотеки.");
      const blob = await response.blob();
      const name = asset.storage_path.split("/").at(-1)?.replace(/^\d+-/, "") || "material";
      const file = new File([blob], name, { type: blob.type });
      if (slot === "master") { await validateMaster(file); setAudio(file); setMasterError(""); }
      if (slot === "cover") { await validateReleaseCover(file); setCover(file); setCoverPreview(URL.createObjectURL(file)); setCoverError(""); }
      if (slot === "lyrics") setLyrics(file);
      if (slot === "documents") setDocs((previous) => previous.some((item) =>
        item.name === file.name && item.size === file.size) ? previous : [...previous, file]);
      setMaterialStatus(`Добавлен файл: ${asset.title || name}`);
    } catch (error) {
      setMaterialStatus(error instanceof Error ? error.message : "Не удалось добавить файл.");
    } finally {
      operations.current = false;
      setWorking(false);
    }
  }

  function allowMaterialDrop(event: DragEvent) {
    if (event.dataTransfer.types.includes(MATERIAL_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    }
  }

  function dropMaterial(event: DragEvent, slot: ReleaseSlot) {
    const id = event.dataTransfer.getData(MATERIAL_DRAG_TYPE);
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    const material = materials.find((asset) => asset.id === id);
    if (material) void addMaterial(material, slot);
  }

  async function manageDraft(action: "read" | "save") {
    if (busy || operations.current) return;
    operations.current = true;
    setWorking(true);
    try {
      const owner = await draftOwner();
      if (action === "save") {
        await releaseDraft<BuilderDraft>(owner, "save", {
          title, plannedDate, cover, audio, lyrics, copyrightHolder, coAuthors, docs, genre, duration, version,
        });
        setDraftStatus("Черновик сохранён в этом браузере.");
      } else {
        const draft = await releaseDraft<BuilderDraft>(owner, "read");
        if (!draft) { setDraftStatus("В этом браузере нет сохранённого черновика."); return; }
        setTitle(draft.title);
        setPlannedDate(draft.plannedDate);
        setGenre(draft.genre);
        setDuration(draft.duration);
        setVersion(draft.version);
        setLyrics(draft.lyrics);
        setCopyrightHolder(draft.copyrightHolder);
        setCoAuthors(draft.coAuthors);
        setDocs(draft.docs);
        await Promise.all([draft.cover ? pickCover(draft.cover) : Promise.resolve(), pickMaster(draft.audio)]);
        if (!draft.cover) { setCover(null); setCoverPreview(null); setCoverError(""); }
        setDraftStatus("Черновик восстановлен.");
      }
    } catch {
      setDraftStatus("Не удалось открыть хранилище черновиков. Проверьте доступное место и настройки браузера.");
    } finally {
      operations.current = false;
      setWorking(false);
    }
  }

  async function pickCover(file: File) {
    const request = ++coverRequest.current;
    setCover(null);
    setCoverPreview(null);
    setCoverError("");
    try {
      await validateReleaseCover(file);
      if (request === coverRequest.current) {
        setCover(file);
        setCoverPreview(URL.createObjectURL(file));
      }
    } catch (error) {
      if (request === coverRequest.current) setCoverError((error as Error).message);
    }
  }

  async function pickMaster(file: File | null) {
    const request = ++masterRequest.current;
    setAudio(null);
    setMasterError("");
    if (!file) return;
    try {
      await validateMaster(file);
      if (request === masterRequest.current) setAudio(file);
    } catch (error) {
      if (request === masterRequest.current) setMasterError((error as Error).message);
    }
  }

  useEffect(() => () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);
  useEffect(() => () => {
    coverRequest.current++;
    masterRequest.current++;
  }, []);

  const totalShare = coAuthors.reduce(
    (sum, a) => sum + (parseFloat(a.share) || 0),
    0
  );
  const shareOk = Math.round(totalShare) === 100;

  const updateAuthor = (id: number, patch: Partial<CoAuthor>) =>
    setCoAuthors((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );

  const addAuthor = () =>
    setCoAuthors((prev) => [
      ...prev,
      { id: Date.now(), name: "", role: "Автор текста", share: "" },
    ]);

  const removeAuthor = (id: number) =>
    setCoAuthors((prev) => prev.filter((a) => a.id !== id));

  const durationSeconds = parseTrackDuration(duration);
  const missing = !title.trim() ? "Впишите название релиза"
    : !genre ? "Выберите жанр"
    : !durationSeconds ? "Укажите хронометраж в формате ММ:СС"
    : !audio ? "Добавьте мастер WAV"
    : !cover ? "Добавьте обложку 3000×3000"
    : version === "full" && !lyrics ? "Добавьте текст песни"
    : !shareOk ? "Доли должны составлять 100%" : "";
  const canSubmit = !missing;

  const handleSubmit = async () => {
    if (busy || operations.current || !canSubmit || !audio || !cover || !durationSeconds) return;
    setBusy(true);
    setUploadError(null);
    if (audio) setProgress(0);
    try {
      await createRelease({
        title,
        plannedDate,
        cover,
        audio,
        metadata: { genre, durationSeconds, version },
        lyrics: version === "full" ? lyrics : null,
        documents: docs,
        onProgress: audio ? setProgress : undefined,
      });
      try { await releaseDraft(await draftOwner(), "delete"); } catch { /* The release was already sent. */ }
      onSubmit();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Не удалось создать релиз");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div>
      <button type="button" onClick={onClose} disabled={busy || working} className="mb-3 rounded-full border border-[#E5E3DE] px-4 py-2 text-sm">← К релизам</button>
      <h1 className="mb-4 text-[24px] font-medium">Конструктор релиза</h1>
      <div className="grid gap-4 lg:grid-cols-[minmax(230px,1fr)_minmax(0,2fr)]">
        <ReleaseMaterials assets={materials} onLoaded={setMaterials} onAdd={addMaterial} allowsLyrics={version === "full"} busy={busy || working} />
        <section aria-label="Состав релиза" className="min-w-0 rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-white">
          <div className="px-[22px] pt-5">
            <h2 className="text-[17px] font-medium">Состав релиза</h2>
            <p role="status" className="mt-1 text-[13px] text-[#6E6D73]">{materialStatus}</p>
          </div>
          <fieldset className="min-w-0" disabled={busy || working}>
              <div className="px-[22px] py-5 space-y-6">
                {/* Название */}
                <section className="space-y-3">
                  <label className="block">
                    <span className="block text-[13px] font-medium text-[#6E6D73] mb-[7px]">
                      Название релиза
                    </span>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Например, Midnight Protocol"
                      className="w-full text-[14px] rounded-[12px] border border-[#E5E3DE] bg-white px-3 py-[10px] outline-none focus:border-[#17161A] transition placeholder:text-[#C4C3C8]"
                    />
                  </label>

                  <label className="block text-[13px]">
                    Жанр
                    <select className="mt-1 block w-full rounded-[12px] border border-[#E5E3DE] p-3" value={genre} onChange={(e) => setGenre(e.target.value)}>
                      <option value="">Выберите жанр</option>
                      {RELEASE_GENRES.map((choice) => <option key={choice}>{choice}</option>)}
                    </select>
                  </label>
                  <label className="block text-[13px]">
                    Хронометраж трека (ММ:СС)
                    <input className="mt-1 block w-full rounded-[12px] border border-[#E5E3DE] p-3" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="03:45" maxLength={7} />
                  </label>
                  <label className="block text-[13px]">
                    Тип трека
                    <select className="mt-1 block w-full rounded-[12px] border border-[#E5E3DE] p-3" value={version} onChange={(e) => {
                      const next = e.target.value as TrackVersion;
                      setVersion(next);
                      if (next === "instrumental") setLyrics(null);
                    }}>
                      <option value="full">Полный трек</option>
                      <option value="instrumental">Инструментальный</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="flex items-center justify-between mb-[7px]">
                      <span className="text-[13px] font-medium text-[#6E6D73]">Дата релиза</span>
                      <span className="text-[11px] text-[#A6A5AB]">можно указать позже</span>
                    </span>
                    <input
                      type="date"
                      value={plannedDate}
                      onChange={(e) => setPlannedDate(e.target.value)}
                      className="w-full text-[14px] rounded-[12px] border border-[#E5E3DE] bg-white px-3 py-[10px] outline-none focus:border-[#17161A] transition"
                    />
                  </label>
                </section>

                {/* Обложка */}
                <section className="space-y-3" onDragOver={allowMaterialDrop} onDrop={(event) => dropMaterial(event, "cover")}>
                  <div className="text-[13px] font-medium text-[#6E6D73]">
                    Обложка релиза
                  </div>
                  <label
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const file = event.dataTransfer.files[0];
                      if (file) void pickCover(file);
                    }}
                    className="flex items-center gap-4 rounded-[12px] border border-dashed border-[#D2D0CB] hover:border-[#17161A]/50 hover:bg-[#FAFAF9] p-3 cursor-pointer focus-within:ring-2 focus-within:ring-[#17161A] transition"
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                      className="sr-only"
                      aria-label="Обложка релиза"
                      onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void pickCover(file); }}
                    />
                    <span className="w-[64px] h-[64px] rounded-[12px] shrink-0 overflow-hidden bg-[#F0EEEA] flex items-center justify-center">
                      {coverPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={coverPreview} alt="Обложка" className="w-full h-full object-cover" />
                      ) : (
                        <ImagePlus className="w-6 h-6 text-[#A6A5AB]" strokeWidth={1.5} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-[#17161A]">
                        {cover ? "Заменить обложку" : "Загрузить обложку"}
                      </div>
                      <div className="text-[12px] text-[#A6A5AB] truncate">
                        {cover ? cover.name : "JPG или PNG · 3000×3000"}
                      </div>
                    </div>
                  </label>
                  {cover && <button type="button" className="text-xs underline" onClick={() => { coverRequest.current++; setCover(null); setCoverPreview(null); }}>Убрать обложку</button>}
                  {coverError && <p role="alert" className="text-[13px] text-[#A62018]">{coverError}</p>}
                </section>

                {/* Files */}
                <section className="space-y-3">
                  <div className="text-[13px] font-medium text-[#6E6D73]">
                    Файлы
                  </div>
                  <div onDragOver={allowMaterialDrop} onDrop={(event) => dropMaterial(event, "master")}><UploadField
                    icon={<FileAudio className="w-[18px] h-[18px]" strokeWidth={1.75} />}
                    label="Загрузить мастер"
                    hint="Только WAV"
                    accept=".wav,audio/wav,audio/x-wav"
                    file={audio}
                    onFile={pickMaster}
                  /></div>
                  {audio && <button type="button" className="text-xs underline" onClick={() => void pickMaster(null)}>Убрать мастер</button>}
                  {masterError && <p role="alert" className="text-[13px] text-[#A62018]">{masterError}</p>}
                  {version === "full" && <div onDragOver={allowMaterialDrop} onDrop={(event) => dropMaterial(event, "lyrics")}><UploadField
                    icon={<FileText className="w-[18px] h-[18px]" strokeWidth={1.75} />}
                    label="Загрузить текст"
                    hint="Текст песни · TXT, PDF или DOCX"
                    accept=".txt,.pdf,.doc,.docx,.rtf"
                    file={lyrics}
                    onFile={setLyrics}
                  />{lyrics && <button type="button" className="mt-2 text-xs underline" onClick={() => setLyrics(null)}>Убрать текст</button>}</div>}
                </section>

                {/* Copyright holder */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-[13px] font-medium text-[#6E6D73]">
                    <Copyright className="w-[15px] h-[15px]" strokeWidth={1.75} />
                    Авторские права
                  </div>
                  <label className="block">
                    <span className="block text-[12px] text-[#A6A5AB] mb-[6px]">
                      Правообладатель
                    </span>
                    <input
                      value={copyrightHolder}
                      onChange={(e) => setCopyrightHolder(e.target.value)}
                      placeholder="Напр. KXDE / UNIT Records"
                      className="w-full text-[14px] rounded-[12px] border border-[#E5E3DE] bg-white px-3 py-[10px] outline-none focus:border-[#17161A] transition placeholder:text-[#C4C3C8]"
                    />
                  </label>
                </section>

                {/* Co-authors & shares */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-[#6E6D73]">
                      <Users className="w-[15px] h-[15px]" strokeWidth={1.75} />
                      Со-авторы и доли
                    </div>
                    <span
                      className={`text-[12px] font-medium px-[10px] py-[3px] rounded-full ${
                        shareOk
                          ? "bg-[#E9F6EF] text-[#166B49]"
                          : "bg-[#F0EEEA] text-[#17161A]"
                      }`}
                    >
                      {totalShare % 1 === 0 ? totalShare : totalShare.toFixed(1)}% из
                      100%
                    </span>
                  </div>

                  <div className="space-y-2">
                    {coAuthors.map((a) => (
                      <div key={a.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                        <input
                          value={a.name}
                          onChange={(e) =>
                            updateAuthor(a.id, { name: e.target.value })
                          }
                          placeholder="Имя"
                          className="flex-1 min-w-0 text-[14px] rounded-[12px] border border-[#E5E3DE] bg-white px-3 py-[9px] outline-none focus:border-[#17161A] transition placeholder:text-[#C4C3C8]"
                        />
                        <select
                          value={a.role}
                          onChange={(e) =>
                            updateAuthor(a.id, { role: e.target.value })
                          }
                          className="text-[13px] rounded-[12px] border border-[#E5E3DE] bg-white px-2 py-[9px] outline-none focus:border-[#17161A] transition text-[#17161A] cursor-pointer shrink-0 w-[130px]"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <div className="relative w-[72px] shrink-0">
                          <input
                            value={a.share}
                            onChange={(e) =>
                              updateAuthor(a.id, {
                                share: e.target.value.replace(/[^\d.]/g, ""),
                              })
                            }
                            inputMode="decimal"
                            placeholder="0"
                            className="w-full text-[14px] text-right rounded-[12px] border border-[#E5E3DE] bg-white pl-3 pr-6 py-[9px] outline-none focus:border-[#17161A] transition placeholder:text-[#C4C3C8]"
                          />
                          <span className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[13px] text-[#A6A5AB] pointer-events-none">
                            %
                          </span>
                        </div>
                        <button
                          onClick={() => removeAuthor(a.id)}
                          disabled={coAuthors.length === 1}
                          aria-label="Удалить со-автора"
                          className="w-8 h-8 shrink-0 rounded-[12px] flex items-center justify-center text-[#A6A5AB] hover:text-[#17161A] hover:bg-[#F0EEEA] transition disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#A6A5AB]"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={addAuthor}
                    className="inline-flex items-center gap-[6px] text-[13px] font-medium text-[#17161A] hover:opacity-80 transition"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2} />
                    Добавить со-автора
                  </button>
                </section>

                {/* Договора с со-авторами */}
                <section className="space-y-3" onDragOver={allowMaterialDrop} onDrop={(event) => dropMaterial(event, "documents")}>
                  <div className="flex items-center gap-2 text-[13px] font-medium text-[#6E6D73]">
                    <FileText className="w-[15px] h-[15px]" strokeWidth={1.75} />
                    Договора с со-авторами
                  </div>
                  <p className="text-[12px] leading-[1.45] text-[#A6A5AB]">
                    Загрузите сюда подписанные договора с вашими со-авторами — авторами,
                    битмейкерами, музыкантами, звукорежиссёрами и др. Формат PDF.
                  </p>
                  <MultiFileField
                    files={docs}
                    onAdd={(added) => setDocs((prev) => [...prev, ...added])}
                    onRemove={(index) =>
                      setDocs((prev) => prev.filter((_, i) => i !== index))
                    }
                  />
                </section>
              </div>

          </fieldset>
              {/* Footer */}
              <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm px-[22px] py-[16px] border-t-[0.5px] border-[#ECEAE5]">
                {uploadError && (
                  <div className="text-[12px] text-[#17161A] bg-[#F0EEEA] border-[0.5px] border-[#D2D0CB] rounded-[12px] px-3 py-[8px] mb-3">
                    {uploadError}
                  </div>
                )}
                {progress !== null && (
                  <div className="h-[6px] bg-[#F0EEEA] rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-[#17161A] rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                )}
                <p role="status" className="mb-2 text-[12px] text-[#6E6D73]">{draftStatus}</p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12px] text-[#A6A5AB]">
                    {busy
                      ? progress !== null
                        ? `Загрузка… ${progress}%`
                        : "Сохраняем…"
                      : missing || "Готово к отправке"}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" disabled={busy || working} onClick={() => void manageDraft("read")} className="rounded-full px-3 py-2 text-xs underline">Открыть черновик</button>
                    <button type="button" disabled={busy || working} onClick={() => void manageDraft("save")} className="rounded-full border border-[#E5E3DE] px-3 py-2 text-xs">Сохранить черновик</button>
                    <button
                      onClick={handleSubmit}
                      disabled={!canSubmit || busy || working}
                      className="inline-flex items-center gap-2 bg-[#17161A] text-white font-medium text-[14px] px-[18px] py-[10px] rounded-full hover:bg-[#2A282E] transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {busy && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />}
                      Отправить менеджеру
                    </button>
                  </div>
                </div>
              </div>
        </section>
      </div>
    </div>
  );
}
