import {
  Check,
  Disc3,
  FileAudio,
  FileImage,
  FileText,
  ArrowRight,
} from "lucide-react";
/** Isolated, read-only product composition. Synthetic names, no data clients or actions. */
export default function ProductPreview({
  mode = "artist",
  compact = false,
}: {
  mode?: "artist" | "label";
  compact?: boolean;
}) {
  const artist = mode === "artist";
  return (
    <div className="rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-white overflow-hidden text-left">
      <div className="border-b-[0.5px] border-[#ECEAE5] px-4 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <span className="font-semibold tracking-[0.16em]">UNIT</span>
        <span className="text-[#6E6D73]">
          {artist ? "Кабинет артиста" : "Кабинет лейбла"} · демоданные
        </span>
      </div>
      <div
        className={`grid ${compact ? "md:grid-cols-[1.3fr_1fr]" : "lg:grid-cols-[1.3fr_1fr]"}`}
      >
        <div className="p-5 sm:p-8 min-w-0">
          <p className="text-[12px] text-[#6E6D73] mb-1">
            {artist ? "Материалы" : "Ростер"}
          </p>
          <h3 className="text-[24px] sm:text-[30px] font-medium tracking-[-0.03em] mb-7">
            {artist ? "Музыка в работе" : "Артисты и проекты"}
          </h3>
          <div className="space-y-1">
            {(artist
              ? [
                  ["Новая глава — демо", "Аудио · версия 02", FileAudio],
                  ["Новая глава — мастер", "Аудио · финальная версия", Disc3],
                  ["Обложка сингла", "Изображение · 3000 × 3000", FileImage],
                  ["Данные об авторах", "Документ · PDF", FileText],
                ]
              : [
                  ["Демо-артист А", "Сингл · ожидает решения", Disc3],
                  ["Демо-артист Б", "EP · материалы загружены", FileAudio],
                  ["Демо-артист В", "Промо · результат на проверке", FileText],
                ]
            ).map(([title, detail, Icon]) => {
              const RowIcon = Icon as typeof FileAudio;
              return (
                <div
                  key={String(title)}
                  className="flex items-center gap-3 py-3 border-b-[0.5px] border-[#ECEAE5] last:border-0"
                >
                  <div className="w-10 h-10 shrink-0 rounded-[12px] bg-[#F0EEEA] flex items-center justify-center">
                    <RowIcon size={18} strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium break-words">
                      {String(title)}
                    </p>
                    <p className="text-[12px] text-[#6E6D73]">
                      {String(detail)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="bg-[#F5F4F1] p-5 sm:p-8 border-t-[0.5px] md:border-t-0 md:border-l-[0.5px] border-[#ECEAE5] min-w-0">
          <div className="flex items-center gap-2 text-[12px] text-[#6E6D73] mb-6">
            <span className="w-2 h-2 rounded-full bg-[#E23A34]" />
            {artist ? "Подготовка релиза" : "Модерация релиза"}
          </div>
          <Disc3 size={42} strokeWidth={1} className="mb-4" />
          <h3 className="text-[23px] font-medium tracking-[-0.02em]">
            Новая глава
          </h3>
          <p className="text-[13px] text-[#6E6D73] mt-1 mb-6">
            Сингл · демонстрационный проект
          </p>
          <ol className="space-y-4 text-[13px]">
            {[
              "Аудио и обложка загружены",
              "Данные об авторах заполнены",
              artist ? "На согласовании у менеджера" : "Текст на проверке",
            ].map((text, i) => (
              <li key={text} className="flex items-start gap-3">
                <span
                  className={`w-5 h-5 shrink-0 flex items-center justify-center rounded-full ${i < 2 ? "bg-[#17161A] text-white" : "border border-[#E5E3DE]"}`}
                >
                  {i < 2 ? <Check size={12} /> : <ArrowRight size={12} />}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
