import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useMenuData } from '../hooks/useMenuData';
import { SplitImage } from './brand/SplitImage';
import { formatKsh, lowestPrice, openStatus, startingPrice } from '../lib/menuMeta';

interface HeroProps {
  onNavigateMenu: () => void;
  onSelectCategory: (categoryId: string) => void;
}

interface Slide {
  id: string;
  tag: string;
  /** Portrait photo, shown in the card at close to its native size so it stays sharp. */
  image: string;
  categoryId: string;
  /** Price the tag shows: a specific item, or the cheapest in the category. */
  priceItemId?: string;
  priceLabel: string;
}

const SLIDES: Slide[] = [
  {
    id: 'bbq',
    tag: 'BBQ Platters',
    image: '/bbq-platters.jpeg',
    categoryId: 'bbq-platters',
    priceLabel: 'From',
  },
  {
    id: 'coffee',
    tag: 'Coffee & Bakes',
    image: '/coffee-and-pastry.jpeg',
    categoryId: 'hot-cold-drinks',
    priceItemId: 'hb2',
    priceLabel: 'Coffee',
  },
  {
    id: 'pizza',
    tag: 'Pizza & Pasta',
    image: '/Pizza-Margarita.jpg',
    categoryId: 'pizza-pasta',
    priceItemId: 'p1',
    priceLabel: 'Pizza from',
  },
  {
    id: 'kienyeji',
    tag: 'Kienyeji',
    image: '/kienyeji-traditional.jpeg',
    categoryId: 'kienyeji-traditional',
    priceLabel: 'From',
  },
];

const SLIDE_SECONDS = 7;

export const Hero: React.FC<HeroProps> = ({ onNavigateMenu, onSelectCategory }) => {
  const { menuItems } = useMenuData();
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const status = useMemo(() => openStatus(), []);

  const slide = SLIDES[index];

  const price = useMemo(() => {
    if (slide.priceItemId) {
      const item = menuItems.find((i) => i.id === slide.priceItemId);
      if (item) return lowestPrice(item);
    }
    return startingPrice(menuItems.filter((i) => i.category === slide.categoryId));
  }, [menuItems, slide]);

  const goTo = (next: number) => {
    if (next === index) return;
    setPrevious(index);
    setIndex(next);
    setCycle((c) => c + 1);
  };
  const advance = () => goTo((index + 1) % SLIDES.length);

  return (
    <section
      className="bg-bm-cream text-bm-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured at BakeMart"
    >
      <div className="mx-auto grid max-w-[1320px] gap-7 px-4 pb-12 pt-5 sm:px-6 md:grid-cols-[1fr_0.85fr] md:items-center md:gap-10 md:pt-10 lg:gap-16 lg:px-8 lg:pb-16 lg:pt-12">
        {/* Square photo laid flat on the page: crisp edges, no frame, corners, shading or fade. */}
        <div className="w-full md:order-2 md:max-w-[min(620px,70svh)] md:justify-self-end">
          <div className="relative aspect-square w-full overflow-hidden">
            {previous !== null && (
              <img src={SLIDES[previous].image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
            )}
            <SplitImage
              key={`${slide.id}-${cycle}`}
              src={slide.image}
              alt={`${slide.tag} at BakeMart Coffee House`}
              strips={6}
              trigger="mount"
              priority
              className="absolute inset-0"
            />
          </div>

          {/* Caption under the photo: the dish on the left, its price on the right. */}
          <p className="mt-3 flex items-baseline justify-between gap-4 text-bm-ink">
            <span className="font-display text-[1.3rem] uppercase leading-none tracking-[0.03em] sm:text-[1.5rem]">{slide.tag}</span>
            {price !== null && (
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-bm-muted">{slide.priceLabel}</span>
                <span className="font-display text-[2rem] leading-none tracking-[0.02em] sm:text-[2.4rem]">{formatKsh(price)}</span>
              </span>
            )}
          </p>
        </div>

        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-bm-muted">
            {status.label} · Moi Road, Nakuru
          </span>

          <h1 className="sr-only">BakeMart Coffee House, coffee house and restaurant in Nakuru</h1>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNavigateMenu}
              className="group inline-flex items-center gap-2 rounded-full bg-bm-orange px-6 py-3.5 text-sm font-extrabold text-bm-ink transition-[background-color,transform] hover:bg-bm-orange-hot active:scale-95"
            >
              Order now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory(slide.categoryId)}
              className="inline-flex items-center gap-2 rounded-full border border-bm-ink/20 px-6 py-3.5 text-sm font-extrabold text-bm-ink hover:border-bm-ink"
            >
              See {slide.tag}
            </button>
          </div>

          <div className="mt-8 grid max-w-[480px] grid-cols-4 gap-2 sm:gap-3" role="tablist" aria-label="Choose a featured dish">
            {SLIDES.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goTo(i)}
                  className="group text-left"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-bm-ink/10">
                    {active ? (
                      <span
                        key={cycle}
                        className="bm-progress absolute inset-0 rounded-full bg-bm-orange"
                        style={{ animationDuration: `${SLIDE_SECONDS}s`, animationPlayState: paused ? 'paused' : 'running' }}
                        onAnimationEnd={advance}
                      />
                    ) : (
                      <span className={`absolute inset-0 rounded-full ${i < index ? 'bg-bm-ink/30' : ''}`} />
                    )}
                  </span>
                  <span
                    className={`mt-2 hidden text-[12px] font-bold sm:block ${active ? 'text-bm-ink' : 'text-bm-ink/45 group-hover:text-bm-ink/80'}`}
                  >
                    {s.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
