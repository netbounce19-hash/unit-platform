"use client";

import { useEffect, useState } from "react";
import { formatBytes, getSignedUrl, listAssets, type Asset, type AssetKind } from "@/lib/supabase/uploads";

export const MATERIAL_DRAG_TYPE = "application/x-unit-release-material";
export type ReleaseSlot = "master" | "cover" | "lyrics" | "documents";

const tabs: { value: AssetKind | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "audio", label: "WAV" },
  { value: "photo", label: "Обложки" },
  { value: "document", label: "Документы" },
];

export function defaultSlot(asset: Asset): ReleaseSlot {
  if (asset.kind === "audio") return "master";
  if (asset.kind === "photo") return "cover";
  return "documents";
}

export default function ReleaseMaterials({ assets, onLoaded, onAdd, allowsLyrics, busy }: {
  assets: Asset[];
  onLoaded: (assets: Asset[]) => void;
  onAdd: (asset: Asset, slot: ReleaseSlot) => void;
  allowsLyrics: boolean;
  busy: boolean;
}) {
  const [tab, setTab] = useState<AssetKind | "all">("all");
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [preview, setPreview] = useState<{ id: string; url: string }>();
  const [previewError, setPreviewError] = useState("");
  useEffect(() => {
    let current = true;
    void listAssets().then((items) => {
      if (!current) return;
      onLoaded(items.filter((asset) =>
        !asset.is_clean_version && (asset.kind !== "audio" || /\.wav$/i.test(asset.storage_path))
      ));
      setState("ready");
    }).catch(() => { if (current) setState("error"); });
    return () => { current = false; };
  }, [attempt, onLoaded]);

  const shown = assets.filter((asset) => (tab === "all" || asset.kind === tab) &&
    (asset.title || asset.storage_path).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));

  return (
    <aside aria-labelledby="materials-title" className="self-start rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-white p-4 lg:sticky lg:top-4">
      <h2 id="materials-title" className="text-[17px] font-medium">Материалы</h2>
      <p className="mt-1 text-[13px] text-[#6E6D73]">Перетащите файл в релиз или нажмите «Добавить».</p>
      <input aria-label="Поиск материалов" placeholder="Поиск материалов" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-3 w-full rounded-[12px] border border-[#E5E3DE] p-2 text-sm" />
      <div className="my-3 flex flex-wrap gap-1" role="group" aria-label="Тип материала">
        {tabs.map(({ value, label }) => <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)} className={`rounded-full border px-3 py-2 text-[12px] ${tab === value ? "border-[#17161A]" : "border-[#E5E3DE]"}`}>{label}</button>)}
      </div>
      {state === "loading" && <p role="status">Загружаем материалы…</p>}
      {state === "error" && <button type="button" onClick={() => { setState("loading"); setAttempt(attempt + 1); }}>Не удалось загрузить. Повторить</button>}
      {state === "ready" && !shown.length && <p className="text-sm text-[#6E6D73]">Подходящих файлов нет. Загрузить файлы можно в конструкторе.</p>}
      <ul className="max-h-80 space-y-2 overflow-y-auto lg:max-h-[55vh]">
        {shown.map((asset) => (
          <li key={asset.id} draggable={!busy} onDragStart={(event) => {
            event.dataTransfer.setData(MATERIAL_DRAG_TYPE, asset.id);
            event.dataTransfer.effectAllowed = "copy";
          }} className="rounded-[12px] border border-[#E5E3DE] p-3">
            <p className="break-all text-sm font-medium">{asset.title || asset.storage_path.split("/").at(-1)}</p>
            <p className="text-xs text-[#6E6D73]">{formatBytes(asset.size_bytes)}</p>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              <button disabled={busy} type="button" className="py-2 text-xs underline" onClick={() => onAdd(asset, defaultSlot(asset))}>Добавить</button>
              {asset.kind === "document" && allowsLyrics && <button disabled={busy} type="button" className="py-2 text-xs underline" onClick={() => onAdd(asset, "lyrics")}>Добавить как текст</button>}
              {asset.kind === "audio" && <button type="button" className="py-2 text-xs underline" onClick={async () => {
                setPreviewError("");
                try { setPreview({ id: asset.id, url: await getSignedUrl(asset.storage_path, 120) }); }
                catch { setPreviewError("Не удалось открыть аудио."); }
              }}>Прослушать</button>}
            </div>
            {preview?.id === asset.id && <audio className="mt-2 w-full" controls src={preview.url} />}
          </li>
        ))}
      </ul>
      {previewError && <p role="alert" className="text-xs text-[#A62018]">{previewError}</p>}
    </aside>
  );
}
