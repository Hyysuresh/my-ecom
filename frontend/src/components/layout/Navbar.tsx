'use client';
// ============================================================
// components/layout/Navbar.tsx  —  Surmuk Storefront
// ============================================================

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart';
import { useTryOnStore } from '@/store/tryon';

// Desktop category menu configurations matching user preferences
const WOMEN_MEGA_COLUMNS: Record<string, Array<{ label: string; href: string; highlight?: boolean }>> = {
  'New & Sale': [
    { label: "What's New", href: "/shop?sort=newest" },
    { label: "Trending Now", href: "/shop" },
    { label: "Best Sellers", href: "/shop" },
    { label: "End of Season Sale", href: "/shop", highlight: true },
    { label: "Flat 50% Off", href: "/shop", highlight: true },
    { label: "Flat 70% Off", href: "/shop", highlight: true },
  ],
  'Indian Wear': [
    { label: "Shop All Indianwear", href: "/shop?category=clothing" },
    { label: "Sarees", href: "/shop?category=clothing" },
    { label: "Kurtas & Kurtis", href: "/shop?category=clothing" },
    { label: "Kurta Sets & Suits", href: "/shop?category=clothing" },
    { label: "Salwar & Patiala", href: "/shop?category=clothing" },
    { label: "Lehengas", href: "/shop?category=clothing" },
  ],
  'Western Wear': [
    { label: "Shop All Westernwear", href: "/shop?category=clothing" },
    { label: "Dresses & Jumpsuits", href: "/shop?category=clothing" },
    { label: "Tops, Tees & Shirts", href: "/shop?category=clothing" },
    { label: "Co-ords & Sets", href: "/shop?category=clothing" },
    { label: "Jeans & Trousers", href: "/shop?category=clothing" },
    { label: "Skirts & Shorts", href: "/shop?category=clothing" },
  ],
  'Footwear': [
    { label: "Shop All Footwear", href: "/shop" },
    { label: "Heels & Pumps", href: "/shop" },
    { label: "Flats & Sandals", href: "/shop" },
    { label: "Sneakers", href: "/shop" },
    { label: "Juttis & Mojris", href: "/shop" },
  ],
  'Active & Sports': [
    { label: "Shop All Activewear", href: "/shop" },
    { label: "Sports Bras", href: "/shop" },
    { label: "Leggings & Tights", href: "/shop" },
    { label: "Active Tops", href: "/shop" },
    { label: "Tracksuits", href: "/shop" },
  ],
  'Watches & Other': [
    { label: "Shop All Watches", href: "/shop?category=jewelry" },
    { label: "Analog Watches", href: "/shop?category=jewelry" },
    { label: "Smart Watches", href: "/shop?category=jewelry" },
    { label: "Bags & Clutches", href: "/shop" },
    { label: "Accessories", href: "/shop" },
  ]
};

const JEWELLERY_SUBCATEGORIES = [
  { label: "Shop All", href: "/shop?category=jewelry" },
  { label: "Fashion Jewellery", href: "/shop?category=jewelry" },
  { label: "Fine Jewellery", href: "/shop?category=jewelry" },
  { label: "Silver Jewellery", href: "/shop?category=jewelry" },
  { label: "Coins & Bars", href: "/shop?category=jewelry" },
  { label: "Earrings", href: "/shop?category=jewelry" },
  { label: "Jewellery sets", href: "/shop?category=jewelry" },
  { label: "Necklaces", href: "/shop?category=jewelry" },
  { label: "Bracelets & Bangles", href: "/shop?category=jewelry" },
  { label: "Rings", href: "/shop?category=jewelry" },
  { label: "Anklets", href: "/shop?category=jewelry" },
  { label: "Maangtika", href: "/shop?category=jewelry" },
  { label: "Nose Rings", href: "/shop?category=jewelry" },
];

const LINGERIE_SUBCATEGORIES = [
  { label: "Shop All", href: "/shop?category=clothing" },
  { label: "Bra", href: "/shop?category=clothing" },
  { label: "Underwear", href: "/shop?category=clothing" },
  { label: "Shapewear", href: "/shop?category=clothing" },
  { label: "Sleepwear", href: "/shop?category=clothing" },
  { label: "Slips & Camisoles", href: "/shop?category=clothing" },
  { label: "Bra & Underwear Sets", href: "/shop?category=clothing" },
  { label: "Lingerie Accessories", href: "/shop?category=clothing" },
  { label: "Thermals", href: "/shop?category=clothing" },
  { label: "Swimwear", href: "/shop?category=clothing" },
  { label: "Maternity Bras", href: "/shop?category=clothing" },
  { label: "Maternity Underwear", href: "/shop?category=clothing" },
  { label: "Maternity Sleep & Lounge", href: "/shop?category=clothing" },
];

export default function Navbar() {
  const [scrolled, setScrolled]     = useState(false);
  const [hovered, setHovered]       = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted]       = useState(false);

  const { totalItems, toggleCart, openCart } = useCartStore();
  const { openTryOn } = useTryOnStore();

  const count = mounted ? totalItems() : 0;

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSolid = scrolled || hovered;

  return (
    <>
      {/* Nykaa style Two-Row Header */}
      <header
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b flex flex-col"
        style={{
          background: isSolid
            ? '#FFFFFF'
            : 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)',
          borderColor: isSolid ? '#EAE4DC' : 'transparent',
          boxShadow: isSolid ? '0 4px 12px rgba(0,0,0,0.05)' : 'none',
        }}
      >
        {/* ROW 1: Logo & Segments (left), Search (center), Actions (right) */}
        <div className="container-custom flex items-center justify-between h-14 md:h-15 gap-5">

          {/* Left Block: Logo & Brand segments */}
          <div className="flex items-center gap-6 xl:gap-8 h-full self-stretch">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0 h-full">
              <img
                src="/logo.png"
                alt="Surmuk Logo"
                className={`w-auto object-contain transition-all duration-300 ${
                  !isSolid ? 'brightness-0 invert' : ''
                }`}
                style={{ height: '45px' }}
              />
            </Link>

            {/* Desktop Brand Segments (Nykaa style: Women, Jewellery, Cosmetics, Lingerie) */}
            <nav className="hidden xl:flex items-center gap-5 border-l border-neutral-300/40 pl-6 h-full self-stretch">
              
              {/* Women link with Hover Dropdown */}
              <div className="relative group h-full flex items-center">
                <Link
                  href="/shop"
                  className={`text-[11px] font-extrabold tracking-wider hover:text-[#C41030] transition-colors uppercase h-full flex items-center gap-1 cursor-pointer ${
                    isSolid ? 'text-neutral-800' : 'text-white'
                  }`}
                >
                  Women <span className="text-[8px] opacity-70">▼</span>
                </Link>

                {/* Hover Dropdown Panel - Horizontal Categories Row */}
                <div
                  className="fixed left-0 right-0 top-14 md:top-16 hidden group-hover:flex bg-white border-b border-[#EAE4DC] shadow-md h-11 items-center justify-center gap-7 z-50 animate-fadeIn"
                  style={{ borderTop: '2px solid #C41030' }}
                >
                  {Object.keys(WOMEN_MEGA_COLUMNS).map((dept) => (
                    <div key={dept} className="relative group/sub h-full flex items-center">
                      <span className="text-[10px] font-bold tracking-wider uppercase cursor-pointer hover:text-[#C41030] flex items-center gap-1 font-sans text-neutral-700">
                        {dept} <span className="text-[8px] opacity-70">▼</span>
                      </span>

                      {/* Nested Vertical Dropdown Box */}
                      <div
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-0 hidden group-hover/sub:block bg-white border border-[#EAE4DC] shadow-2xl p-4 z-50 rounded-b-md w-[200px]"
                        style={{ borderTop: '2px solid #C41030' }}
                      >
                        <div className="flex flex-col gap-2 text-left">
                          {WOMEN_MEGA_COLUMNS[dept].map((item, idx) => (
                            <Link
                              key={idx}
                              href={item.href}
                              className={`text-[11px] font-semibold transition-all duration-150 block hover:translate-x-0.5 ${
                                item.highlight
                                  ? 'text-[#C41030] hover:text-[#8b0920]'
                                  : 'text-neutral-700 hover:text-black'
                              }`}
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Jewellery Link with Hover Dropdown */}
              <div className="relative group/jewel h-full flex items-center">
                <Link
                  href="/shop?category=jewelry"
                  className={`text-[11px] font-extrabold tracking-wider hover:text-[#C41030] transition-colors uppercase h-full flex items-center gap-1 cursor-pointer ${
                    isSolid ? 'text-neutral-800' : 'text-white'
                  }`}
                >
                  Jewellery <span className="text-[8px] opacity-70">▼</span>
                </Link>
                {/* Jewellery Dropdown Panel */}
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-0 hidden group-hover/jewel:block bg-white border border-[#EAE4DC] shadow-2xl p-4 z-50 rounded-b-md w-[200px]"
                  style={{ borderTop: '2px solid #C41030' }}
                >
                  <div className="flex flex-col gap-2 text-left">
                    {JEWELLERY_SUBCATEGORIES.map((item, idx) => (
                      <Link
                        key={idx}
                        href={item.href}
                        className="text-[11px] font-semibold text-neutral-700 hover:text-[#C41030] hover:translate-x-0.5 transition-all duration-150 block"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Beauty Link (Simple) */}
              <Link
                href="/shop?category=makeup"
                className={`text-[11px] font-extrabold tracking-wider hover:text-[#C41030] transition-colors uppercase h-full flex items-center ${
                  isSolid ? 'text-neutral-800' : 'text-white'
                }`}
              >
                Beauty
              </Link>

              {/* Lingerie Link with Hover Dropdown */}
              <div className="relative group/lingerie h-full flex items-center">
                <Link
                  href="/shop?category=clothing"
                  className={`text-[11px] font-extrabold tracking-wider hover:text-[#C41030] transition-colors uppercase h-full flex items-center gap-1 cursor-pointer ${
                    isSolid ? 'text-neutral-800' : 'text-white'
                  }`}
                >
                  Lingerie <span className="text-[8px] opacity-70">▼</span>
                </Link>
                {/* Lingerie Dropdown Panel */}
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-0 hidden group-hover/lingerie:block bg-white border border-[#EAE4DC] shadow-2xl p-4 z-50 rounded-b-md w-[220px]"
                  style={{ borderTop: '2px solid #C41030' }}
                >
                  <div className="flex flex-col gap-2 text-left">
                    {LINGERIE_SUBCATEGORIES.map((item, idx) => (
                      <Link
                        key={idx}
                        href={item.href}
                        className="text-[11px] font-semibold text-neutral-700 hover:text-[#C41030] hover:translate-x-0.5 transition-all duration-150 block"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </nav>
          </div>

          {/* Center-Right Block: Search bar (Nykaa layout) */}
          <div className="hidden md:flex items-center flex-1 max-w-[280px] relative">
            <span
              className={`absolute text-xs pointer-events-none ${isSolid ? 'text-neutral-400' : 'text-white/60'}`}
              style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            >
              🔍
            </span>
            <input
              type="text"
              placeholder="Search for products, styles, brands..."
              className={`w-full text-xs py-2.5 pr-4 rounded border border-transparent focus:border-neutral-300 outline-none transition-all ${
                isSolid
                  ? 'bg-[#F3F3F3] text-neutral-800 focus:bg-white'
                  : 'bg-white/10 text-white placeholder-white/60 focus:bg-white/20'
              }`}
              style={{ paddingLeft: '2.3rem' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  window.location.href = `/shop?search=${(e.currentTarget as HTMLInputElement).value}`;
                }
              }}
            />
          </div>

          {/* Right Block: Action Icons */}
          <div className={`flex items-center gap-5 shrink-0 text-xs font-bold ${isSolid ? 'text-neutral-700' : 'text-white'}`}>
            <Link href="/shop" className="hidden sm:flex items-center gap-1 hover:text-[#C41030] transition-colors">
              👤 Account
            </Link>
            <Link href="/shop" className="hidden sm:flex items-center gap-1 hover:text-[#C41030] transition-colors">
              ♡ Wishlist
            </Link>

            {/* Cart Button */}
            <button
              id="cart-toggle-btn"
              onClick={toggleCart}
              aria-label="Open cart"
              className="relative p-1 hover:text-[#C41030] transition-colors flex items-center gap-1 cursor-pointer font-bold"
            >
              👜 Cart
              {count > 0 && (
                <span
                  className="absolute -top-1 -right-2 w-3.5 h-3.5 flex items-center justify-center rounded-full bg-[#C41030] text-white font-bold"
                  style={{ fontSize: '0.55rem' }}
                >
                  {count}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-btn"
              className="xl:hidden p-1 text-lg font-bold"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t bg-white border-neutral-200 shadow-inner">
            <nav className="container-custom py-5 flex flex-col gap-4">
              {[
                { label: "What's New", href: '/shop?sort=newest' },
                { label: "Sale", href: '/shop' },
                { label: "Indian Wear", href: '/shop?category=clothing' },
                { label: "Western Wear", href: '/shop?category=clothing' },
                { label: "Footwear", href: '/shop' },
                { label: "Active & Sports", href: '/shop' },
                { label: "Watches", href: '/shop?category=jewelry' },
                { label: "Jewellery", href: '/shop?category=jewelry' },
                { label: "Beauty", href: '/shop?category=makeup' },
                { label: "Lingerie", href: '/shop?category=clothing' },
                { label: "Other", href: '/shop' },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-xs font-bold tracking-wide py-2 border-b border-neutral-100 text-neutral-800 uppercase block"
                >
                  {link.label}
                </Link>
              ))}

              <button
                onClick={() => { setMobileOpen(false); openTryOn(); }}
                className="w-full text-center py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold rounded"
              >
                📷 Virtual Dressing Mirror
              </button>

              <button
                onClick={() => { setMobileOpen(false); openCart(); }}
                className="w-full text-center py-2.5 bg-[#C41030] hover:bg-[#a80e28] text-white text-xs font-bold rounded"
              >
                View Cart ({count} items)
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
