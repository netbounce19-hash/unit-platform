import Image from "next/image";

type Cabinet = "artist" | "label";
function MobileScreen({
  mode,
  eager = false,
}: {
  mode: Cabinet;
  eager?: boolean;
}) {
  return (
    <div className="w-[calc(100vw_-_100px)] min-w-[220px] max-w-[320px] sm:w-[280px] shrink-0 snap-center">
      <p className="text-[12px] font-medium mb-3 text-center">
        {mode === "label" ? "Кабинет лейбла" : "Кабинет артиста"}
      </p>
      <Image
        src={`/landing/${mode}-mobile.webp`}
        width={780}
        height={1480}
        unoptimized
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        alt={`Демонстрационный мобильный кабинет ${mode === "label" ? "лейбла Север Records" : "артиста Мира Вей"} — совместная подготовка сингла «Тихий свет»`}
        className="w-full h-auto rounded-[16px] border-[0.5px] border-[#E5E3DE]"
      />
    </div>
  );
}
const caption = "Демонстрационные экраны · имена и данные вымышлены";
export function CollaborationPreview() {
  return (
    <figure className="rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-[#F0EEEA] overflow-hidden">
      <div
        role="group"
        aria-label="Два кабинета — один релиз"
        tabIndex={0}
        className="flex gap-5 sm:gap-8 lg:justify-center overflow-x-auto snap-x snap-mandatory p-5 sm:p-8 focus-visible:outline-2 focus-visible:outline-offset-[-4px]"
      >
        <MobileScreen mode="label" eager />
        <MobileScreen mode="artist" eager />
      </div>
      <figcaption className="px-5 pb-5 text-[11px] text-[#17161A] text-center">
        {caption}
      </figcaption>
    </figure>
  );
}
export default function ProductPreview({ mode = "label" }: { mode?: Cabinet }) {
  return (
    <figure className="rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-[#F0EEEA] p-5 sm:p-8">
      <div className="flex justify-center">
        <MobileScreen mode={mode} />
      </div>
      <figcaption className="mt-5 text-[11px] text-[#17161A] text-center">
        {caption}
      </figcaption>
    </figure>
  );
}
