import React from 'react';
import { Home, LayoutGrid, ShoppingBag, Tag, UtensilsCrossed } from 'lucide-react';
import { useCartAnimation } from './CartAnimation';
import type { ActivePage } from './Navbar';

interface MobileBottomNavProps {
  activePage: ActivePage;
  cartCount: number;
  moreOpen: boolean;
  onNavigate: (path: string) => void;
  onOpenCart: () => void;
  onOpenMore: () => void;
}

/** Phone-only app-style tab bar; tablets and desktops navigate from the header. */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ activePage, cartCount, moreOpen, onNavigate, onOpenCart, onOpenMore }) => {
  const { setCartRef } = useCartAnimation();

  const tab = (label: string, Icon: typeof Home, onClick: () => void, active: boolean) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? 'text-bm-orange' : 'text-bm-ink/55'}`}
    >
      {active && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-bm-orange" />}
      <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 2} />
      {label}
    </button>
  );

  const onSheetPage = ['gallery', 'about', 'faq', 'reservation'].includes(activePage);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-bm-line bg-bm-cream pb-[env(safe-area-inset-bottom)] text-bm-ink md:hidden"
      aria-label="Quick navigation"
    >
      <div className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {tab('Home', Home, () => onNavigate('/'), activePage === 'home' && !moreOpen)}
        {tab('Menu', UtensilsCrossed, () => onNavigate('/menu'), (activePage === 'menu' || activePage === 'category') && !moreOpen)}
        <button
          ref={(el) => setCartRef(el, 'dock')}
          type="button"
          onClick={onOpenCart}
          className="flex flex-col items-center justify-center"
          aria-label={`Cart, ${cartCount} items`}
        >
          <span className="relative -mt-5 grid h-12 w-12 place-items-center rounded-full bg-bm-orange text-bm-ink ring-4 ring-bm-cream">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-bm-ink px-1 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </span>
        </button>
        {tab('Deals', Tag, () => onNavigate('/specials'), activePage === 'specials' && !moreOpen)}
        {tab('More', LayoutGrid, onOpenMore, moreOpen || onSheetPage)}
      </div>
    </nav>
  );
};
