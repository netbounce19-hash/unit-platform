import Image from "next/image";
import styles from "@/app/landing.module.css";

export default function Artwork() {
  return (
    <div data-artwork aria-hidden="true" className={styles.textureWrap}>
      <Image
        src="/landing/unit-vinyl-light.webp"
        alt=""
        fill
        loading="eager"
        fetchPriority="high"
        sizes="(min-width: 1440px) 825px, (min-width: 1024px) 65vw, 100vw"
        className={styles.texture}
      />
    </div>
  );
}
