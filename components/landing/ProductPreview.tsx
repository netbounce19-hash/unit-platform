import { getImageProps } from "next/image";

type Cabinet = "artist" | "label";
const screenshots: Record<Cabinet, { title: string; alt: string }> = {
  label: {
    title: "Кабинет лейбла — артист и задачи",
    alt: "Реальный кабинет лейбла UNIT: карточка тестового артиста с релизами, задачами и условиями сотрудничества",
  },
  artist: {
    title: "Кабинет артиста — задачи и релизы",
    alt: "Реальный кабинет тестового артиста UNIT: задачи от менеджера, релизы и статистика",
  },
};

/** Static captures from the deployed app. No database or authenticated preview requests. */
export default function ProductPreview({
  mode = "label",
  eager = false,
}: {
  mode?: Cabinet;
  eager?: boolean;
}) {
  const { title, alt } = screenshots[mode];
  const common = {
    alt,
    sizes:
      "(max-width: 639px) calc(100vw - 40px), (max-width: 1240px) calc(100vw - 64px), 1176px",
    loading: eager ? ("eager" as const) : ("lazy" as const),
    fetchPriority: eager ? ("high" as const) : ("auto" as const),
  };
  const { props: desktop } = getImageProps({
    ...common,
    src: `/landing/${mode}-desktop.webp`,
    width: 1440,
    height: 900,
  });
  const { props: mobile } = getImageProps({
    ...common,
    src: `/landing/${mode}-mobile.webp`,
    width: 390,
    height: 844,
  });
  return (
    <figure className="rounded-[16px] border-[0.5px] border-[#ECEAE5] bg-white overflow-hidden text-left">
      <picture>
        <source
          media="(min-width: 640px)"
          srcSet={desktop.srcSet}
          width={1440}
          height={900}
        />
        {/* getImageProps is Next's documented picture/art-direction API. */}
        <img
          {...mobile}
          alt={alt}
          className="w-full h-auto aspect-[390/844] sm:aspect-[1440/900] object-contain"
        />
      </picture>
      <figcaption className="border-t-[0.5px] border-[#ECEAE5] px-4 sm:px-6 py-3 flex flex-wrap justify-between gap-2 text-[12px] text-[#6E6D73]">
        <span>{title}</span>
        <span>Скриншот тестового аккаунта UNIT</span>
      </figcaption>
    </figure>
  );
}
