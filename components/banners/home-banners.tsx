import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { Banner } from "@/features/catalogue/queries";
import { BannerCarousel } from "./banner-carousel";
import { CAMPAIGNS, CampaignSlide } from "./campaign-art";

// Artwork size: 1600x900. Two slides show side by side on large screens, so neither becomes a hero.
const frame = "relative block aspect-video w-full overflow-hidden rounded-card";

function Artwork({ banner, priority }: { banner: Banner; priority: boolean }) {
  const common = { alt: banner.alt, sizes: "(min-width: 1280px) 624px, (min-width: 1024px) 50vw, 100vw", fill: true, priority };
  const { props: desktop } = getImageProps({ ...common, src: banner.desktop_image_url });
  return (
    <Link href={banner.href} className={frame}>
      {banner.mobile_image_url ? (
        <picture>
          <source media="(min-width: 640px)" srcSet={desktop.srcSet} sizes={desktop.sizes} />
          <Image {...common} alt={banner.alt} src={banner.mobile_image_url} className="object-cover" />
        </picture>
      ) : (
        <Image {...common} alt={banner.alt} src={banner.desktop_image_url} className="object-cover" />
      )}
    </Link>
  );
}

export function HomeBanners({ banners }: { banners: Banner[] }) {
  if (banners.length) {
    return (
      <BannerCarousel intervalMs={banners[0].interval_ms}>
        {banners.map((b, i) => <Artwork key={b.id} banner={b} priority={i === 0} />)}
      </BannerCarousel>
    );
  }
  return (
    <BannerCarousel>
      {CAMPAIGNS.map((c) => <CampaignSlide key={c.label} campaign={c} />)}
    </BannerCarousel>
  );
}
