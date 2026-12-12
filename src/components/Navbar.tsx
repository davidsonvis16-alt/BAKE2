import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Clock, Facebook, Heart, Instagram, MessageCircle, Music2, Phone, Search, X, Youtube } from 'lucide-react';
import CarvedLogo from './CarvedLogo';
import { CATEGORIES } from '../data/menuData';
import { useMenuData } from '../hooks/useMenuData';
import { useScrollLock } from '../hooks/useScrollLock';
import { formatKsh, orderCategories, PHONE_TEL, shortCategoryName, startingPrice, whatsappLink } from '../lib/menuMeta';
import { requestSearchFocus } from '../lib/searchFocus';
import { clearSearchHistory, loadSearchHistory, saveSearch } from '../lib/searchHistory';

export type ActivePage = 'home' | 'menu' | 'category' | 'reservation' | 'admin' | 'gallery' | 'about' | 'faq' | 'specials';

interface NavbarProps {
  wishlistCount: number;
  activePage: ActivePage;
  onNavigate: (path: string) => void;
  onOpenWishlist: () => void;
  /** Shared with the menu page's own search box. */
  searchQuery: string;
  onSearchChange: (query: string) => void;
  /** The phone "More" sheet; opened from the bottom tab bar. */
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}

const SOCIALS = [
  { href: 'https://www.instagram.com/bakemartcoffeehouse/', label: 'Instagram', icon: Instagram },
  { href: 'https://www.facebook.com/BakemartCoffeeHouse/', label: 'Facebook', icon: Facebook },
  { href: 'https://www.tiktok.com/@bakemartcoffeehouse', label: 'TikTok', icon: Music2 },
  { href: 'https://www.youtube.com/@bakemartcoffeehouse', label: 'YouTube', icon: Youtube },
];

export const Navbar: React.FC<NavbarProps> = ({
  wishlistCount,
  activePage,
  onNavigate,
  onOpenWishlist,
  searchQuery,
  onSearchChange,
  menuOpen: mobileOpen,
  onMenuOpenChange: setMobileOpen,
}) => {
  const [megaOpen, setMegaOpen] = useState(false);
  const { menuItems } = useMenuData();
  const categories = useMemo(() => orderCategories(CATEGORIES), []);

  // Placeholder reads "Search the menu", then quietly steps through the food on offer.
  const hints = useMemo(() => ['Search the menu', ...categories.map(shortCategoryName)], [categories]);
  const [hint, setHint] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setHint((i) => (i + 1) % hints.length), 2600);
    return () => clearInterval(t);
  }, [hints.length]);
  useScrollLock(mobileOpen);

  const links: { label: string; path: string; active: boolean }[] = [
    { label: 'Home', path: '/', active: activePage === 'home' },
    { label: 'Menu', path: '/menu', active: activePage === 'menu' || activePage === 'category' },
    { label: 'Deals', path: '/specials', active: activePage === 'specials' },
    { label: 'Gallery', path: '/gallery', active: activePage === 'gallery' },
    { label: 'About', path: '/about', active: activePage === 'about' },
    { label: 'FAQ', path: '/faq', active: activePage === 'faq' },
    { label: 'Reserve', path: '/reservation', active: activePage === 'reservation' },
  ];

  const go = (path: string) => {
    setMegaOpen(false);
    setMobileOpen(false);
    onNavigate(path);
  };

  // Typing anywhere takes you to the full menu, which filters live on the same query.
  const searchMenu = (query: string) => {
    onSearchChange(query);
    if (activePage !== 'menu') onNavigate('/menu');
  };

  // Leaving the menu files what you typed under recent searches and clears the bar.
  const [history, setHistory] = useState<string[]>(loadSearchHistory);
  const [searchFocused, setSearchFocused] = useState(false);
  const prevPage = useRef(activePage);
  useEffect(() => {
    const left = prevPage.current === 'menu' && activePage !== 'menu';
    prevPage.current = activePage;
    if (left && searchQuery.trim()) {
      setHistory(saveSearch(searchQuery));
      onSearchChange('');
    }
  }, [activePage]);

  const pickRecent = (query: string) => {
    setSearchFocused(false);
    searchMenu(query);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate('/menu');
    requestSearchFocus();
  };

  return (
    <>
      {/* Light header: links left, search stretched through the middle, carved badge right. */}
      <header data-site-header className="sticky top-0 z-50 border-b border-bm-line bg-bm-cream text-bm-ink">
        <div className="relative mx-auto grid h-16 max-w-[1320px] grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[auto_1fr_auto] lg:gap-8 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <div className="hidden items-center lg:flex">
            <nav className="flex items-center" aria-label="Main">
              {links.filter((l) => l.label !== 'Home').map((link) =>
                link.label === 'Menu' ? (
                  <div key={link.label} onMouseEnter={() => setMegaOpen(true)} onMouseLeave={() => setMegaOpen(false)}>
                    <NavLink
                      link={link}
                      onClick={() => go(link.path)}
                      trailing={<ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`} />}
                    />
                  <AnimatePresence>
                    {megaOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="pointer-events-none absolute inset-x-0 top-full pt-[2px]"
                      >
                        <div className="mx-auto max-w-[1320px] px-8">
                          <div className="pointer-events-auto mx-auto w-[840px] overflow-hidden rounded-b-[14px] border-x border-b border-bm-line bg-white shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]">
                            <div className="grid grid-cols-3 gap-px bg-bm-line">
                              {categories.map((c) => {
                                const from = startingPrice(menuItems.filter((i) => i.category === c.id));
                                return (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => go(`/category/${c.id}`)}
                                    className="group flex items-center gap-3 bg-white p-3 text-left transition-colors hover:bg-bm-cream"
                                  >
                                    <img src={c.image} alt="" className="h-11 w-11 shrink-0 rounded-[8px] object-cover" loading="lazy" />
                                    <span className="min-w-0">
                                      <span className="block truncate font-display text-[0.95rem] uppercase tracking-[0.03em] text-bm-ink group-hover:text-bm-orange">
                                        {shortCategoryName(c)}
                                      </span>
                                      {from !== null && (
                                        <span className="mt-1 block font-mono text-[11px] font-semibold text-bm-muted">from {formatKsh(from)}</span>
                                      )}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            <button
                              type="button"
                              onClick={() => go('/menu')}
                              className="flex w-full items-center justify-between bg-bm-orange px-5 py-4 font-display text-[1.05rem] uppercase tracking-[0.05em] text-bm-ink transition-colors hover:bg-bm-orange-hot"
                            >
                              View the full menu
                              <span className="font-mono text-[11px] font-bold tracking-wider">{menuItems.length} ITEMS →</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  </div>
                ) : (
                  <NavLink key={link.label} link={link} onClick={() => go(link.path)} />
                )
              )}
            </nav>
          </div>

          <form role="search" onSubmit={submitSearch} className="relative min-w-0">
            <label className="flex h-11 w-full items-center gap-2.5 rounded-full border border-bm-ink/15 bg-white px-4 transition-colors focus-within:border-bm-ink">
              <Search className="h-[18px] w-[18px] shrink-0 text-bm-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => searchMenu(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder={hints[hint]}
                aria-label="Search the menu"
                className="min-w-0 flex-1 appearance-none truncate bg-transparent text-[14px] font-semibold text-bm-ink outline-none placeholder:font-medium placeholder:text-bm-muted [&::-webkit-search-cancel-button]:hidden"
              />
            </label>

            {searchFocused && !searchQuery && history.length > 0 && (
              <div
                className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-[14px] border border-bm-line bg-white shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]"
                onMouseDown={(e) => e.preventDefault()}
              >
                <div className="flex items-center justify-between px-4 pb-1 pt-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-bm-muted">Recent searches</span>
                  <button
                    type="button"
                    onClick={() => setHistory(clearSearchHistory())}
                    className="text-[12px] font-bold text-bm-muted hover:text-bm-orange"
                  >
                    Clear
                  </button>
                </div>
                {history.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => pickRecent(q)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-semibold text-bm-ink hover:bg-bm-cream"
                  >
                    <Clock className="h-4 w-4 shrink-0 text-bm-muted" />
                    <span className="truncate">{q}</span>
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="flex items-center justify-end gap-1.5">
            {wishlistCount > 0 && (
              <IconButton label="Favourites" onClick={onOpenWishlist} badge={wishlistCount}>
                <Heart className="h-5 w-5" />
              </IconButton>
            )}
            <button type="button" onClick={() => go('/')} className="shrink-0" aria-label="BakeMart Coffee House home">
              <CarvedLogo className="h-11 w-11 rounded-full lg:h-12 lg:w-12" />
            </button>
          </div>
        </div>

        {/* Tablet: links get their own strip under the search row. */}
        <nav className="hidden border-t border-bm-line md:block lg:hidden" aria-label="Main">
          <div className="mx-auto flex h-11 max-w-[1320px] items-center justify-center gap-1 px-6">
            {links.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => go(link.path)}
                aria-current={link.active ? 'page' : undefined}
                className={`h-11 px-4 text-[13px] font-bold transition-colors ${
                  link.active ? 'text-bm-orange shadow-[inset_0_-2px_0_var(--color-bm-orange)]' : 'text-bm-ink/65 hover:text-bm-ink'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-bm-cream text-bm-ink md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-bm-line px-4 sm:px-6">
              <span className="flex items-center gap-3">
                <img src="/logo.jpeg" alt="" className="h-10 w-10 rounded-full object-cover" />
                <span className="text-left">
                  <span className="block font-display text-[1.3rem] leading-[0.85] tracking-[0.02em]">BAKEMART</span>
                  <span className="mt-[5px] block font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.26em] text-bm-muted">
                    Coffee House
                  </span>
                </span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full bg-bm-ink/5 hover:bg-bm-ink/10"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-6 sm:px-6" data-lenis-prevent>
              <nav aria-label="Mobile">
                {links.map((link, i) => (
                  <motion.button
                    key={link.label}
                    type="button"
                    onClick={() => go(link.path)}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex w-full items-center justify-between border-b border-bm-line py-3 text-left font-display text-[2.6rem] uppercase leading-none ${
                      link.active ? 'text-bm-orange' : 'text-bm-ink'
                    }`}
                  >
                    {link.label}
                    <span className="font-mono text-xs font-bold text-bm-ink/30">0{i + 1}</span>
                  </motion.button>
                ))}
              </nav>

              <p className="mt-8 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-bm-orange">Jump to</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {categories.slice(0, 8).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(`/category/${c.id}`)}
                    className="flex items-center gap-2.5 rounded-[12px] bg-white p-2 text-left ring-1 ring-bm-line hover:ring-bm-orange"
                  >
                    <img src={c.image} alt="" className="h-9 w-9 shrink-0 rounded-[8px] object-cover" loading="lazy" />
                    <span className="truncate font-display text-[0.85rem] uppercase tracking-[0.02em]">{shortCategoryName(c)}</span>
                  </button>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2">
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-bm-orange py-3.5 font-display text-[0.95rem] uppercase tracking-[0.06em] text-bm-ink"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={PHONE_TEL}
                  className="flex items-center justify-center gap-2 rounded-full border border-bm-ink/20 py-3.5 font-display text-[0.95rem] uppercase tracking-[0.06em]"
                >
                  <Phone className="h-4 w-4" />
                  Call us
                </a>
              </div>
              <p className="mt-6 text-center font-mono text-[11px] text-bm-muted">Tropical House, Moi Road · Open daily 7AM–8PM</p>
              <div className="mt-4 flex justify-center gap-5 text-bm-ink/60">
                {SOCIALS.map(({ href, label, icon: Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-bm-orange">
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/**
 * Signage nav item. The label rolls up and an orange copy rolls in behind it — the same
 * kinetic-type idea the marquee and the footer wordmark use — so there is no travelling
 * pill or underline to fight the orange rule under the header.
 */
const NavLink: React.FC<{
  link: { label: string; active: boolean };
  onClick: () => void;
  trailing?: React.ReactNode;
}> = ({ link, onClick, trailing }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={link.active ? 'page' : undefined}
    className={`group flex h-[72px] items-center gap-1.5 px-3.5 text-[14px] font-bold ${
      link.active ? 'text-bm-orange' : 'text-bm-ink/75'
    }`}
  >
    <span className="relative block overflow-hidden py-[2px]">
      <span
        className={`block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          link.active ? '-translate-y-full' : 'group-hover:-translate-y-full'
        }`}
      >
        {link.label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 block py-[2px] text-bm-orange transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          link.active ? 'translate-y-0' : 'translate-y-full group-hover:translate-y-0'
        }`}
      >
        {link.label}
      </span>
    </span>
    {trailing}
  </button>
);

const IconButton: React.FC<{ label: string; onClick: () => void; badge?: number; children: React.ReactNode }> = ({
  label,
  onClick,
  badge = 0,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="relative grid h-10 w-10 place-items-center rounded-full text-bm-ink transition-colors hover:bg-bm-ink/5 hover:text-bm-orange"
  >
    {children}
    {badge > 0 && (
      <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-bm-orange px-1 font-mono text-[10px] font-bold text-bm-ink">
        {badge}
      </span>
    )}
  </button>
);
