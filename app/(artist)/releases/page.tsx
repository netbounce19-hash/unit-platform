import AddButton from "@/components/ui/AddButton";
import ReleaseCarousel from "@/components/artist/ReleaseCarousel";

export default function ReleasesPage() {
  return (
    <>
      <div className="mb-4">
        <h1 className="text-[22px] font-medium tracking-[-0.01em]">Релизы</h1>
        <p className="mt-[3px] text-[14px] text-[#6E6D73]">Готовящиеся и вышедшие</p>
        <AddButton label="Создать релиз" href="/releases/new" className="mt-3" />
      </div>
      <ReleaseCarousel />
    </>
  );
}
