'use client';
// ============================================================
// app/page.tsx  —  Surmuk Storefront Homepage (v4 — Clean Layout)
// ============================================================

import { useEffect, useState } from 'react';
import type { Product } from '@/types';
import { fetchProducts } from '@/lib/api';
import toast from 'react-hot-toast';

// Import subcomponents
import { TICKER_ITEMS } from '@/components/homepage/constants';
import HeroSlider from '@/components/homepage/HeroSlider';
import CollectionSection from '@/components/homepage/CollectionSection';
import RecommendedSection from '@/components/homepage/RecommendedSection';
import LuxeEditSection from '@/components/homepage/LuxeEditSection';
import TopTrendsSection from '@/components/homepage/TopTrendsSection';
import BigDealsSection from '@/components/homepage/BigDealsSection';
import SpringSummerSection from '@/components/homepage/SpringSummerSection';
import ReviewsSection from '@/components/homepage/ReviewsSection';

// ── useScrollReveal ───────────────────────────────────────────────────────────
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -48px 0px' }
    );
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useScrollReveal();

  useEffect(() => {
    fetchProducts({ limit: 20, page: 1 })
      .then((r) => setProducts(r.data))
      .catch(() => toast.error('Could not load items.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white font-sans overflow-x-hidden page-enter">
      {/* ── TICKER ──────────────────────────────────────────────────────────── */}
      <div className="bg-[#1A1816] overflow-hidden py-2.5">
        <div className="marquee-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="text-[0.7rem] font-medium text-neutral-400 px-8 shrink-0">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ── 1. HERO SLIDER ── */}
      <HeroSlider />

      {/* ── 2. SHOP THE COLLECTION ── */}
      <CollectionSection />

      {/* ── 3. RECOMMENDED FOR YOU ── */}
      <RecommendedSection products={products} loading={loading} />

      {/* ── 4. LUXE EDIT ── */}
      <LuxeEditSection />

      {/* ── 5. TOP TRENDS ── */}
      <TopTrendsSection />

      {/* ── 6. THE BIG DEALS ── */}
      <BigDealsSection />

      {/* ── 7. SPRING SUMMER 26 ── */}
      <SpringSummerSection products={products} loading={loading} />

      {/* ── 8. CUSTOMER REVIEWS SLIDER ── */}
      <ReviewsSection />
    </div>
  );
}
