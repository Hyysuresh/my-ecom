'use client';
// ============================================================
// components/layout/Navbar.tsx  —  Surmuk Storefront
// ============================================================

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cart';
import { useTryOnStore } from '@/store/tryon';
import { useAuthStore } from '@/store/auth';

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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted]       = useState(false);

  const { totalItems, toggleCart, openCart } = useCartStore();
  const { openTryOn } = useTryOnStore();
  const { account } = useAuthStore();

  const count = mounted ? totalItems() : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      {/* Myntra style Solid Header */}
      <header
        className="fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b flex flex-col bg-white border-[#EAE4DC] shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
      >
        {/* ROW 1: Logo & Segments (left), Search (center), Actions (right) */}
        <div className="w-full max-w-[1300px] mx-auto px-4 md:px-8 lg:px-12 flex items-center justify-between h-14 md:h-16 gap-6 lg:gap-8">

          {/* Left Block: Logo & Brand segments */}
          <div className="flex items-center gap-6 xl:gap-8 h-full shrink-0">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0 h-full">
              <img
                src="/logo.png"
                alt="Surmuk Logo"
                className="w-auto object-contain transition-all duration-300"
                style={{ height: '100px' }}
              />
            </Link>

            {/* Desktop Brand Segments (Myntra style: Women, Jewellery, Cosmetics, Lingerie) */}
            <nav className="hidden xl:flex items-center gap-10  border-neutral-300/40 pl-10 h-full self-stretch">
              
              {/* Women link with Hover Dropdown */}
              <div className="relative group h-full flex items-center">
                <Link
                  href="/shop"
                  className="text-[12px] font-extrabold tracking-widest hover:text-[#C41030] transition-colors uppercase h-full flex items-center gap-1.5 cursor-pointer text-neutral-800"
                >
                  Women <span className="text-[8px] opacity-70">▼</span>
                </Link>

                {/* Hover Dropdown Panel - Horizontal Categories Row */}
                <div
                  className="fixed left-0 right-0 top-14 md:top-16 hidden group-hover:flex bg-white border-b border-[#EAE4DC] shadow-md h-11 items-center justify-center gap-7 z-50 animate-fade-in"
                  style={{ borderTop: '2px solid #C41030' }}
                >
                  {Object.keys(WOMEN_MEGA_COLUMNS).map((dept) => (
                    <div key={dept} className="relative group/sub h-full flex items-center">
                      <span className="text-[12px] font-bold tracking-wider uppercase cursor-pointer hover:text-[#C41030] flex items-center gap-1 font-sans text-neutral-700">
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
                  className="text-[12px] font-extrabold tracking-widest hover:text-[#C41030] transition-colors uppercase h-full flex items-center gap-1.5 cursor-pointer text-neutral-800"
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
                className="text-[12px] font-extrabold tracking-widest hover:text-[#C41030] transition-colors uppercase h-full flex items-center text-neutral-800"
              >
                Beauty
              </Link>

              {/* Lingerie Link with Hover Dropdown */}
              <div className="relative group/lingerie h-full flex items-center">
                <Link
                  href="/shop?category=clothing"
                  className="text-[12px] font-extrabold tracking-widest hover:text-[#C41030] transition-colors uppercase h-full flex items-center gap-1.5 cursor-pointer text-neutral-800"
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

          {/* Center-Right Block: Search bar (Myntra layout) */}
          <div className="hidden md:flex items-center flex-1 max-w-[400px] relative">
            <span
              className="absolute text-xs pointer-events-none text-neutral-400"
              style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            >
              🔍
            </span>
            <input
              type="text"
              placeholder="Search for products, brands and more…"
              className="w-full text-xs py-3.5 pr-4 rounded border border-transparent focus:border-neutral-300 outline-none transition-all bg-[#F3F3F3] text-neutral-800 focus:bg-white"
              // style={{ paddingLeft: '2.3rem' }}
              style={{ paddingLeft: '2.3rem', height: '42px' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  window.location.href = `/shop?search=${encodeURIComponent((e.currentTarget as HTMLInputElement).value.trim())}`;
                }
              }}
            />
          </div>

          {/* Right Block: Action Icons */}
          <div className="flex items-center gap-5 md:gap-7 shrink-0 text-neutral-700">
            <div className="flex items-center gap-5 md:gap-7 mr-4 md:mr-10 xl:mr-20">
              {/* Profile */}
              <Link
                href={account ? '/profile' : '/login'}
                className="hidden sm:flex flex-col items-center justify-center hover:text-[#C41030] transition-colors cursor-pointer group"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 stroke-current text-neutral-700 group-hover:text-[#C41030] transition-colors"
                  fill="none"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span className="text-[10px] font-bold mt-1 text-neutral-800 group-hover:text-[#C41030] transition-colors tracking-wide">
                  {account ? 'Profile' : 'Login'}
                </span>
              </Link>

              {/* Wishlist */}
              <Link
                href="/shop"
                className="hidden sm:flex flex-col items-center justify-center hover:text-[#C41030] transition-colors cursor-pointer group"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 stroke-current text-neutral-700 group-hover:text-[#C41030] transition-colors"
                  fill="none"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span className="text-[10px] font-bold mt-1 text-neutral-800 group-hover:text-[#C41030] transition-colors tracking-wide">
                  Wishlist
                </span>
              </Link>

              {/* Cart Button */}
              <button
                id="cart-toggle-btn"
                onClick={toggleCart}
                aria-label="Open cart"
                className="pressable relative flex flex-col items-center justify-center hover:text-[#C41030] transition-colors cursor-pointer group"
              >
                <div className="relative">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 stroke-current text-neutral-700 group-hover:text-[#C41030] transition-colors"
                    fill="none"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M6 8h12a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1z" />
                    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                  </svg>
                  {count > 0 && (
                    <span
                      className="absolute -top-1 -right-1.5 w-3.5 h-3.5 flex items-center justify-center rounded-full bg-[#C41030] text-white font-bold"
                      style={{ fontSize: '0.55rem' }}
                    >
                      {count}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-1 text-neutral-800 group-hover:text-[#C41030] transition-colors tracking-wide">
                  Bag
                </span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-btn"
              className="pressable xl:hidden p-1 text-lg font-bold"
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
                { label: account ? "My Profile" : "Login / Sign Up", href: account ? '/profile' : '/login' },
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
                className="pressable w-full text-center py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold rounded"
              >
                📷 Virtual Dressing Mirror
              </button>

              <button
                onClick={() => { setMobileOpen(false); openCart(); }}
                className="pressable w-full text-center py-2.5 bg-[#C41030] hover:bg-[#a80e28] text-white text-xs font-bold rounded"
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
