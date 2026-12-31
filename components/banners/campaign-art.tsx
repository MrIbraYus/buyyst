import { ChevronRight, type LucideIcon, Footprints, Gem, Glasses, Headphones, Lamp, ShoppingBag, Shirt, Smartphone, Sofa, Watch, Gamepad2, Sparkles } from "lucide-react";
import Link from "next/link";

/**
 * Built-in campaign slides, composed like the owner's Tiki reference (docs/references/tiki-banners.jpg):
 * department label, two-line headline, perk strip, pill button and a product stage.
 * The stage holds icons, never invented products, and the perks state no offers or prices.
 * Sizes use container units so each slide scales like 1600x900 artwork.
 */
export type Campaign = {
  label: string; icon: LucideIcon; lines: [string, string]; perks: [string, string][]; href: string;
  scene: string; ink: string; strip: string; button: string; items: [LucideIcon, LucideIcon, LucideIcon];
};

export const CAMPAIGNS: Campaign[] = [
  {
    label: "Buyyst shop", icon: ShoppingBag, lines: ["Ready now", "or preorder it"], perks: [["Local stock", "Ready"], ["On the way", "Preorder"]], href: "/shop",
    scene: "from-forest via-forest to-[#0b6b32]", ink: "text-white", strip: "bg-lime text-forest", button: "bg-white text-forest", items: [ShoppingBag, Watch, Gem],
  },
  {
    label: "Sneakers & fashion", icon: Shirt, lines: ["Fresh fits", "for every day"], perks: [["Shop for", "Men"], ["Shop for", "Women"], ["Shop for", "Kids"]], href: "/categories",
    scene: "from-[#ffd9c2] via-[#ffb184] to-tangerine", ink: "text-forest", strip: "bg-forest text-white", button: "bg-white text-forest", items: [Shirt, Footprints, Glasses],
  },
  {
    label: "Gadgets", icon: Smartphone, lines: ["Tech that", "keeps up"], perks: [["Phone", "Accessories"], ["Play", "Gaming"]], href: "/categories",
    scene: "from-lace via-ice to-[#6fb8f5]", ink: "text-forest", strip: "bg-[#14489c] text-white", button: "bg-white text-[#14489c]", items: [Headphones, Smartphone, Gamepad2],
  },
  {
    label: "Home & living", icon: Sofa, lines: ["Light up", "your space"], perks: [["For your", "Kitchen"], ["For your", "Room"]], href: "/categories",
    scene: "from-[#f4ffd9] via-[#d6f98a] to-lime", ink: "text-forest", strip: "bg-forest text-lime", button: "bg-forest text-white", items: [Lamp, Sofa, Sparkles],
  },
];

const PODIUMS = [
  { box: "left-0 bottom-[10%] w-[34%]", tile: "aspect-[3/4]", step: "h-[9cqw]" },
  { box: "left-[31%] bottom-[10%] w-[40%] z-10", tile: "aspect-square", step: "h-[4cqw]" },
  { box: "right-0 bottom-[10%] w-[31%]", tile: "aspect-[4/5]", step: "h-[13cqw]" },
];

export function CampaignSlide({ campaign: c }: { campaign: Campaign }) {
  return (
    <Link href={c.href} className="@container block">
      <span className={`relative block aspect-video overflow-hidden rounded-card bg-gradient-to-br ${c.scene} ${c.ink}`}>
        <span aria-hidden className="absolute -right-[8cqw] -top-[18cqw] size-[55cqw] rounded-full bg-white/20" />
        <span aria-hidden className="absolute -bottom-[30cqw] left-[30cqw] size-[55cqw] rounded-full bg-white/10" />

        <span aria-hidden className="absolute inset-y-0 right-[3%] block w-[42%]">
          {c.items.map((Item, i) => (
            <span key={i} className={`absolute block ${PODIUMS[i].box}`}>
              <span className={`mx-auto grid w-[82%] place-content-center rounded-[3cqw] bg-white/95 text-forest shadow-[0_2cqw_3cqw_rgb(0_0_0/0.18)] ${PODIUMS[i].tile}`}>
                <Item className="size-[8cqw]" strokeWidth={1.4} />
              </span>
              <span className={`mt-[1cqw] block rounded-t-[50%/1.5cqw] border-t-[1.2cqw] border-white/80 bg-white/45 ${PODIUMS[i].step}`} />
            </span>
          ))}
        </span>

        <span className="relative flex h-full w-[58%] flex-col items-start justify-between p-[4.5cqw]">
          <span className="flex items-center gap-[1cqw] text-[2.6cqw] font-bold uppercase tracking-wide">
            <c.icon aria-hidden className="size-[4cqw]" />{c.label}
          </span>
          <span className="grid gap-[2cqw]">
            <span className="font-display text-[5.8cqw] font-bold leading-[1.18]">{c.lines[0]}<br />{c.lines[1]}</span>
            <span className={`flex w-fit divide-x divide-current/30 rounded-[1.8cqw] py-[1.1cqw] ${c.strip}`}>
              {c.perks.map(([small, big]) => (
                <span key={big} className="grid justify-items-center px-[1.8cqw] leading-tight">
                  <span className="text-[1.9cqw]">{small}</span><span className="text-[2.8cqw] font-bold">{big}</span>
                </span>
              ))}
            </span>
          </span>
          <span className={`flex items-center gap-[0.5cqw] rounded-full px-[3.5cqw] py-[1.5cqw] text-[2.8cqw] font-bold shadow ${c.button}`}>
            Shop now<ChevronRight aria-hidden className="size-[3.2cqw]" />
          </span>
        </span>
      </span>
    </Link>
  );
}
