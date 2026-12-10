export const RELEASE_GENRES = [
  "Поп", "Хип-хоп / Рэп", "R&B / Соул", "Электронная музыка", "Рок",
  "Альтернатива", "Метал", "Джаз", "Классика", "Фолк", "Другое",
] as const;

export type TrackVersion = "instrumental" | "full";

export function parseTrackDuration(value: string): number | null {
  const match = /^(\d{1,4}):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]) || null;
}

export async function validateMaster(file: File): Promise<void> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const text = String.fromCharCode(...header);
  if (!/\.wav$/i.test(file.name) || !["RIFF", "RF64", "RIFX"].includes(text.slice(0, 4)) ||
      String.fromCharCode(...header.slice(8, 12)) !== "WAVE") {
    throw new Error("Выберите мастер в формате WAV.");
  }
}

export async function validateReleaseCover(file: File): Promise<void> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const jpeg = /\.jpe?g$/i.test(file.name) && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = /\.png$/i.test(file.name) && [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => bytes[i] === byte);
  if (!jpeg && !png) throw new Error("Обложка должна быть в формате JPEG или PNG.");
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    try {
      await image.decode();
    } catch {
      throw new Error("Не удалось прочитать обложку. Выберите другой файл.");
    }
    if (image.naturalWidth !== 3000 || image.naturalHeight !== 3000) {
      throw new Error(`Размер обложки — ${image.naturalWidth}×${image.naturalHeight}. Требуется ровно 3000×3000 пикселей.`);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function formatTrackDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
