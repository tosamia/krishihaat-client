import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { CropCategory } from "@/types/api";

interface CropTile {
  category: CropCategory;
  title: string;
  examples: string;
  image: string;
  alt: string;
}

const CROP_TILES: readonly CropTile[] = [
  {
    category: "Fruit",
    title: "Orchard fruit",
    examples: "Himsagar mango, guava, litchi, banana",
    image: "/images/crops/mango.jpg",
    alt: "A pile of ripe yellow and green mangoes",
  },
  {
    category: "Vegetable",
    title: "Field vegetables",
    examples: "Tomato, potato, greens, gourds, cauliflower",
    image: "/images/crops/greens.jpg",
    alt: "Freshly harvested green leafy vegetables",
  },
  {
    category: "Rice & Grain",
    title: "Rice & grains",
    examples: "Aromatic rice, wheat, lentils, mustard seed",
    image: "/images/crops/rice.jpg",
    alt: "A close-up of long rice grains",
  },
  {
    category: "Fish",
    title: "Freshwater fish",
    examples: "Rohu, hilsa, tilapia, pangash",
    image: "/images/crops/fish.jpg",
    alt: "Fresh whole fish arranged over crushed ice at a market",
  },
  {
    category: "Honey & Dairy",
    title: "Honey & dairy",
    examples: "Sundarbans honey, ghee, fresh milk",
    image: "/images/crops/honey.jpg",
    alt: "A small glass jar of golden honey with a honeycomb",
  },
  {
    category: "Spice",
    title: "Spices",
    examples: "Turmeric, dried chilli, cumin, black pepper",
    image: "/images/crops/spices.jpg",
    alt: "Bowls of colourful spices at a South Asian market",
  },
];

/** Extra themed section: browse the marketplace by crop category. */
export function SeasonalCropsSection() {
  return (
    <section
      id="crops-in-season"
      aria-labelledby="crops-in-season-title"
      className="relative scroll-mt-24 border-y border-brand-line/80 bg-brand-cream-deep/60 py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="field-dots pointer-events-none absolute inset-0 opacity-35 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
      />
      <Container className="relative">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Crops in season"
            title={<span id="crops-in-season-title">Find your harvest by what you love to cook.</span>}
            description="From mango orchards in Rajshahi to honey from the Sundarbans, jump straight into the category you are looking for."
          />
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {CROP_TILES.map((tile, index) => (
            <Reveal key={tile.category} delay={Math.min(index, 5) * 0.06} className="h-full">
              <Link
                href={`/batches?category=${encodeURIComponent(tile.category)}`}
                data-testid="crop-category-tile"
                className="group relative flex h-full min-h-[11.5rem] flex-col justify-end overflow-hidden rounded-[1.75rem] border border-brand-line bg-brand-forest p-5 text-brand-paper shadow-card transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-brand-leaf/40 hover:shadow-lift"
              >
                <Image
                  src={tile.image}
                  alt={tile.alt}
                  fill
                  sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw"
                  className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/92 via-brand-forest-deep/45 to-brand-forest-deep/10"
                />
                <span className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full border border-white/20 bg-brand-forest-deep/45 text-brand-paper backdrop-blur-sm transition-colors duration-300 group-hover:bg-brand-gold group-hover:text-brand-forest">
                  <ArrowUpRight aria-hidden className="size-4" />
                </span>
                <div className="relative">
                  <p className="text-[0.64rem] font-semibold tracking-[0.16em] text-brand-gold uppercase">
                    {tile.category}
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.5rem] leading-tight font-semibold text-brand-paper">
                    {tile.title}
                  </h3>
                  <p className="mt-1.5 text-[0.8rem] leading-relaxed text-brand-paper/75">
                    {tile.examples}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
