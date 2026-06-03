'use client';
// ============================================================
// app/page.tsx  —  Surmuk Storefront Homepage (v4 — Clean Layout)
// ============================================================

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/types';
import { fetchProducts } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';
import { useTryOnStore } from '@/store/tryon';
import { useCartStore } from '@/store/cart';
import toast from 'react-hot-toast';

// ── Data ──────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { label: 'Westernwear', image: '/assets/product_clothing_1.png',       link: '/shop?category=clothing' },
  { label: 'Indianwear',  image: '/assets/tryon_model_1780328177099.png', link: '/shop?category=clothing' },
  { label: 'Men',         image: '/assets/product_clothing_2.png',       link: '/shop?category=clothing' },
  { label: 'Jewellery',   image: '/assets/hero_jewelry.png',             link: '/shop?category=jewelry' },
  { label: 'Cosmetics',   image: '/assets/hero_makeup.png',              link: '/shop?category=makeup' },
  { label: 'Footwear',    image: '/assets/product_clothing_1.png',       link: '/shop' },
  { label: 'Bags',        image: '/assets/product_jewelry_1.png',        link: '/shop' },
  { label: 'Activewear',  image: '/assets/product_clothing_2.png',       link: '/shop' },
];

const PROMISES = [
  { title: 'Artisanal Handloom',     desc: 'Sourced directly from Jaipur weavers',  icon: '🎨' },
  { title: 'Pure Natural Fabrics',   desc: 'Organic cotton, linen & mulberry silk', icon: '🍃' },
  { title: 'Authenticity Certified', desc: 'BIS Hallmarked gold & silver accents',  icon: '🛡️' },
  { title: 'Direct Artisan Support', desc: '100% fair trade wages guaranteed',      icon: '🤝' },
];

const TICKER_ITEMS = [
  '✦ FREE shipping on orders above ₹999',
  '✦ New arrivals every Friday',
  '✦ End of Season Sale — Up to 75% Off',
  '✦ BIS Hallmarked Jewellery',
  '✦ Handcrafted by 200+ artisans',
  '✦ Virtual Try-On Mirror now live',
  '✦ Hassle-free 30-day returns',
  '✦ COD available pan-India',
];

const STATS = [
  { value: '2L+',  label: 'Happy Customers' },
  { value: '5K+',  label: 'Curated Products' },
  { value: '200+', label: 'Artisan Partners' },
  { value: '4.8★', label: 'Average Rating' },
];

const LUXE_CARDS = [
  { label: 'Bridesmaid Edit',   image: '/assets/tryon_model_1780328177099.png', link: '/shop?category=clothing' },
  { label: 'Travel & Resort',   image: '/assets/hero_clothing.png',             link: '/shop?category=clothing' },
  { label: 'Sequined Diva',     image: '/assets/product_clothing_2.png',        link: '/shop?category=clothing' },
  { label: 'Under ₹20K Store',  image: '/assets/product_clothing_1.png',        link: '/shop' },
];

const REVIEWS = [
  {
    text: "Very comfortable top - if there were more colours in the same top, I would definitely buy",
    name: "PUNITA",
    location: "Mumbai",
    avatar: "P",
    image: "/cat-saree.png"
  },
  {
    text: "Such a beautiful dress 😍 loved it.",
    name: "LAVANYA",
    location: "Delhi",
    avatar: "L",
    image: "/luxe-bridesmaid.png"
  },
  {
    text: "Purchased this kurta & it's perfect for Summers light breezy & lovely print. Perfect to soak the sweat",
    name: "RAKSHA",
    location: "Bangalore",
    avatar: "R",
    image: "/cat-kurta.png"
  },
  {
    text: "It's so comfortable and I just loved the color.. so bright and beautiful! I totally see myself wearing this for summers! ❤️",
    name: "AKANKSHA",
    location: "Delhi",
    avatar: "A",
    image: "/cat-indianwear.png"
  },
  {
    text: "Very nice looking awesome",
    name: "BHAVYA",
    location: "Bangalore",
    avatar: "B",
    image: "/cat-westernwear.png"
  },
  {
    text: "Absolutely loved the quality of the fabric! The dress fits perfectly and the color is gorgeous. Will definitely order again!",
    name: "DIYA",
    location: "Jaipur",
    avatar: "D",
    image: "/luxe-resort.png"
  },
  {
    text: "The jewellery pieces are stunning. They look so elegant and look even better in real life. Outstanding customer service too!",
    name: "PRIYA",
    location: "Pune",
    avatar: "P",
    image: "/cat-jewellery.png"
  },
  {
    text: "Super soft western wear, fits like a glove. The activewear is extremely breathable and perfect for morning runs.",
    name: "MEHAK",
    location: "Gurgaon",
    avatar: "M",
    image: "/cat-activewear.png"
  }
];


const HERO_SLIDES = [
  {
    image: '/assets/w_banner_1.png',
    insetSrc: '/assets/w_banner_2.png',
    title: 'S Walks Paris',
    subtitle: "L'après-midi Collection 26",
    link: '/shop?category=clothing',
    positionClass: 'md:left-[48%] md:right-[10%] md:items-end md:text-right',
    titleFont: "'Pinyon Script', cursive",
    titleWeight: '400',
    titleSize: 'clamp(2.8rem, 7.5vw, 6.2rem)',
    titleColor: '#fff',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: 'rgba(255,255,255,0.9)',
    subtitleTransform: 'uppercase',
    buttonBg: '#C41030',
    showBrandTag: true,
    align: 'right',
  },
  {
    image: '/assets/w_banner_2.png',
    insetSrc: '/assets/w_banner_3.png',
    title: 'Modern Indo-Western',
    subtitle: 'Contemporary Geometrics & Silks',
    link: '/shop?category=clothing',
    positionClass: 'md:left-[12%] md:right-[48%] md:items-start md:text-left',
    titleFont: "'Monsieur La Doulaise', cursive",
    titleWeight: '400',
    titleSize: 'clamp(3.2rem, 8vw, 7rem)',
    titleColor: '#F2E8DF',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: '#D9C5B2',
    subtitleTransform: 'uppercase',
    buttonBg: '#8C6239',
    showBrandTag: false,
    align: 'left',
  },
  {
    image: '/assets/w_banner_3.png',
    insetSrc: '/assets/w_banner_4.png',
    title: 'Festive Celebrations',
    subtitle: 'Royal Jaipur Bridal Collection',
    link: '/shop?category=clothing',
    positionClass: 'md:left-[10%] md:right-[10%] md:items-center md:text-center',
    titleFont: 'Outfit, sans-serif',
    titleWeight: '900',
    titleSize: 'clamp(2.4rem, 6vw, 5rem)',
    titleColor: '#fff',
    subtitleFont: 'Georgia, serif',
    subtitleColor: 'rgba(255,255,255,0.85)',
    subtitleTransform: 'uppercase',
    buttonBg: '#C41030',
    showBrandTag: true,
    align: 'center',
  },
  {
    image: '/assets/w_banner_4.png',
    insetSrc: '/assets/w_banner_5.png',
    title: 'Pastel Embroidery',
    subtitle: 'Georgettes & Handcrafted Threads',
    link: '/shop?category=clothing',
    positionClass: 'md:left-[10%] md:right-[48%] md:items-start md:text-left',
    titleFont: "'Great Vibes', cursive",
    titleWeight: '400',
    titleSize: 'clamp(3.2rem, 8vw, 6rem)',
    titleColor: '#FFF0F5',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: '#E6C2D7',
    subtitleTransform: 'uppercase',
    buttonBg: '#D4A5B8',
    showBrandTag: false,
    align: 'left',
  },
  {
    image: '/assets/w_banner_5.png',
    insetSrc: '/assets/w_banner_1.png',
    title: 'Summer Fusion',
    subtitle: 'Breezy daily fare & boho shades',
    link: '/shop',
    positionClass: 'md:left-[8%] md:right-[52%] md:items-start md:text-left',
    titleFont: "'Pinyon Script', cursive",
    titleWeight: '400',
    titleSize: 'clamp(3.2rem, 7.5vw, 6.5rem)',
    titleColor: '#fff',
    subtitleFont: 'Outfit, sans-serif',
    subtitleColor: '#B0E0E6',
    subtitleTransform: 'uppercase',
    buttonBg: '#4682B4',
    showBrandTag: true,
    align: 'left',
  }
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="text-[0.7rem] font-extrabold text-[#C41030] uppercase tracking-[0.18em] mb-2">
      {children}
    </p>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl sm:text-3xl font-black text-neutral-900 leading-tight">
      {children}
    </h2>
  );
}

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
  });
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { openTryOn } = useTryOnStore();
  const { addItem, openCart } = useCartStore();

  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({ aesthetic: '', accent: '', occasion: '' });
  const [recommendedProduct, setRecommendedProduct] = useState<Product | null>(null);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [isTrendsPaused, setIsTrendsPaused] = useState(false);
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

  // Reviews Slider state
  const [reviewsVisibleCards, setReviewsVisibleCards] = useState(2);
  const [reviewsActiveIndex, setReviewsActiveIndex] = useState(0);
  const [isReviewsPaused, setIsReviewsPaused] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setReviewsVisibleCards(1);
      } else {
        setReviewsVisibleCards(2);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isReviewsPaused) return;
    const interval = setInterval(() => {
      setReviewsActiveIndex((prev) => {
        const maxIndex = REVIEWS.length - reviewsVisibleCards;
        return prev < maxIndex ? prev + 1 : 0;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [reviewsVisibleCards, isReviewsPaused]);

  const isReviewsMobile = reviewsVisibleCards === 1;
  const reviewsCardWidth = isReviewsMobile ? 280 : 340;
  const reviewsCardHeight = isReviewsMobile ? 320 : 400;
  const reviewsGap = isReviewsMobile ? 16 : 24;

  const reviewsCenterOffset = isReviewsMobile
    ? (reviewsActiveIndex * (reviewsCardWidth + reviewsGap) + reviewsCardWidth / 2)
    : (reviewsActiveIndex * (reviewsCardWidth + reviewsGap) + reviewsCardWidth + reviewsGap / 2);

  const reviewsPadding = isReviewsMobile ? 16 : 48;
  const reviewsTotalWidth = REVIEWS.length * reviewsCardWidth + (REVIEWS.length - 1) * reviewsGap;

  useScrollReveal();

  useEffect(() => {
    fetchProducts({ limit: 20, page: 1 })
      .then((r) => setProducts(r.data))
      .catch(() => toast.error('Could not load items.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = document.getElementById('trends-scroll');
    if (!el || isTrendsPaused) return;

    const interval = setInterval(() => {
      const cardWidth = 316;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= maxScroll - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isTrendsPaused]);

  const handleQuizAnswer = (key: string, value: string, next: number) => {
    const updated = { ...quizAnswers, [key]: value };
    setQuizAnswers(updated);
    setQuizStep(next);
    if (next === 4) {
      setTimeout(() => {
        let cat: 'jewelry' | 'clothing' | 'makeup' = 'clothing';
        if (updated.accent === 'gold' || updated.aesthetic === 'heritage') cat = 'jewelry';
        else if (updated.accent === 'crimson' || updated.aesthetic === 'boho') cat = 'makeup';
        const list = products.filter((p) => p.category === cat);
        setRecommendedProduct(list[Math.floor(Math.random() * list.length)] || products[0]);
        setQuizStep(5);
      }, 1400);
    }
  };

  const resetQuiz = () => {
    setQuizAnswers({ aesthetic: '', accent: '', occasion: '' });
    setRecommendedProduct(null);
    setQuizStep(0);
  };

  const addRecommendedToCart = () => {
    if (!recommendedProduct) return;
    const sizes = recommendedProduct.sizes ? (JSON.parse(recommendedProduct.sizes) as string[]) : [];
    const shades = recommendedProduct.shades ? (JSON.parse(recommendedProduct.shades) as Array<{ name: string }>) : [];
    addItem(recommendedProduct, sizes[0] ?? shades[0]?.name ?? 'Standard');
    openCart();
    toast.success(`${recommendedProduct.name} added to cart!`);
  };

  return (
    <div className="bg-white font-sans overflow-x-hidden">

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

      {/* ── 1. HERO SLIDER — wforwoman style ─────────────────────────────────── */}
      <section className="hero-section-container" style={{ position: 'relative', width: '100%', overflow: 'hidden', background: '#F5F0EA' }}>
        {/* Inject styles for Hero Slider chevrons and animations */}
        <style dangerouslySetInnerHTML={{ __html: `
          @import url('https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Monsieur+La+Doulaise&family=Great+Vibes&display=swap');
          .hero-section-container {
            height: 80vh;
            min-height: 500px;
          }
          @media (min-width: 768px) {
            .hero-section-container {
              height: 100vh;
              min-height: 700px;
            }
          }
          .hero-arrow {
            transition: all 0.3s ease !important;
          }
          .hero-arrow:hover {
            background-color: #1A1816 !important;
            color: #fff !important;
            border-color: #1A1816 !important;
            transform: translateY(-50%) scale(1.1) !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
          }
          .hero-dot {
            transition: all 0.3s ease !important;
          }
          .hero-dot:hover {
            transform: scale(1.2) !important;
          }
        `}} />

        {/* Sliding track for horizontal sliding animation */}
        <div
          style={{
            display: 'flex',
            width: `${HERO_SLIDES.length * 100}%`,
            height: '100%',
            transform: `translateX(-${currentHeroSlide * (100 / HERO_SLIDES.length)}%)`,
            transition: 'transform 0.85s cubic-bezier(0.25, 1, 0.5, 1)',
          }}
        >
          {HERO_SLIDES.map((slide, idx) => {
            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  width: `${100 / HERO_SLIDES.length}%`,
                  height: '100%',
                  flexShrink: 0,
                }}
              >
                {/* Background Main Image */}
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  style={{ objectFit: 'cover', objectPosition: 'center center' }}
                  unoptimized
                  priority={idx === 0}
                />

                {/* Gradient overlay for contrast */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.35) 100%)',
                  zIndex: 2,
                }} />

                {/* Inset Runway Card top/left (like wforwoman) */}
                <div style={{
                  position: 'absolute',
                  left: '6%',
                  top: '16%',
                  bottom: '16%',
                  width: '240px',
                  border: '4px solid #fff',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                  overflow: 'hidden',
                  zIndex: 5,
                  borderRadius: 2,
                  display: 'none', // Hide on small devices
                }} className="md:block">
                  {/* label on the side */}
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 32,
                    background: '#C41030',
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 900,
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    letterSpacing: '0.12em',
                  }}>
                    RUNWAY EDIT
                  </div>
                  {/* inset image */}
                  <div style={{ marginLeft: 32, height: '100%', position: 'relative' }}>
                    <Image
                      src={slide.insetSrc}
                      alt="Runway Edit Detail"
                      fill
                      style={{ objectFit: 'cover', objectPosition: 'top center' }}
                      unoptimized
                    />
                  </div>
                </div>

                {/* Dynamic Text Overlay */}
                <div style={{
                  position: 'absolute',
                  left: '6%',
                  right: '6%',
                  top: '52%',
                  transform: 'translateY(-50%)',
                  zIndex: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: slide.align === 'left' ? 'flex-start' : slide.align === 'right' ? 'flex-end' : 'center',
                  textAlign: slide.align === 'left' ? 'left' : slide.align === 'right' ? 'right' : 'center',
                }} className={slide.positionClass}>
                  
                  {/* Brand mini icon/logo (w style red square) */}
                  {slide.showBrandTag && (
                    <div style={{
                      background: '#C41030',
                      color: '#fff',
                      width: 38,
                      height: 38,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: 22,
                      fontFamily: 'Georgia, serif',
                      marginBottom: 16,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      borderRadius: 2
                    }}>
                      S
                    </div>
                  )}

                  {/* Main title */}
                  <h1 style={{
                    fontFamily: slide.titleFont,
                    fontSize: slide.titleSize,
                    fontWeight: slide.titleWeight as any,
                    color: slide.titleColor,
                    letterSpacing: '0.04em',
                    margin: '0 0 10px 0',
                    lineHeight: 1.15,
                    textShadow: '0 2px 8px rgba(0,0,0,0.25)',
                  }}>
                    {slide.title}
                  </h1>

                  {/* Subtitle */}
                  <p style={{
                    color: slide.subtitleColor,
                    fontSize: 'clamp(0.85rem, 2vw, 1.1rem)',
                    fontFamily: slide.subtitleFont,
                    fontWeight: 500,
                    margin: '0 0 28px 0',
                    letterSpacing: '0.15em',
                    textTransform: slide.subtitleTransform as any,
                    textShadow: '0 1px 4px rgba(0,0,0,0.2)',
                  }}>
                    {slide.subtitle}
                  </p>

                  {/* Shop button link */}
                  <Link href={slide.link} style={{ textDecoration: 'none' }}>
                    <button style={{
                      background: slide.buttonBg,
                      color: '#fff',
                      border: 'none',
                      padding: '12px 36px',
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1A1816')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = slide.buttonBg)}
                    >
                      Explore Now
                    </button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating Chevrons (slider arrows) */}
        {/* Left Chevron */}
        <button
          onClick={() => {
            setCurrentHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
          }}
          className="hero-arrow"
          style={{
            position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#fff',
          }}
          aria-label="Previous Banner"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Right Chevron */}
        <button
          onClick={() => {
            setCurrentHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
          }}
          className="hero-arrow"
          style={{
            position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#fff',
          }}
          aria-label="Next Banner"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Bottom Dot Nav Indicators */}
        <div style={{
          position: 'absolute',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 10,
          zIndex: 10,
        }}>
          {HERO_SLIDES.map((_, idx) => {
            const isSelected = idx === currentHeroSlide;
            return (
              <button
                key={idx}
                onClick={() => setCurrentHeroSlide(idx)}
                className="hero-dot"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  border: 'none',
                  background: isSelected ? '#C41030' : 'rgba(255, 255, 255, 0.4)',
                  boxShadow: isSelected ? '0 0 6px #C41030' : 'none',
                  cursor: 'pointer',
                  padding: 0,
                }}
                aria-label={`Go to slide ${idx + 1}`}
              />
            );
          })}
        </div>
      </section>

      {/* ── STATS BAR REMOVED ── */}

      {/* ── 3. SHOP THE COLLECTION — Nykaa full-width slider ────────────────── */}
      <section style={{ background: '#fff', padding: '28px 0 24px', borderBottom: '1px solid #f0ece6' }}>

        {/* Heading — contained */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 18px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1816', margin: 0, fontFamily: 'Outfit, sans-serif' }}>
            Shop the Collection
          </h2>
        </div>

        {/* Full-width scrollable row — cards bleed to edges like Nykaa */}
        <div style={{
          display: 'flex',
          gap: 14,
          overflowX: 'auto',
          paddingLeft: 24,
          paddingRight: 24,
          paddingBottom: 4,
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}>
          {[
            { src: '/cat-westernwear.png', label: 'Westernwear',  href: '/shop?category=clothing&subcategories=Tops,Dresses' },
            { src: '/cat-indianwear.png',  label: 'Indianwear',   href: '/shop?category=clothing&subcategories=Sarees,Kurtas' },
            { src: '/cat-saree.png',       label: 'Sarees',       href: '/shop?category=clothing&subcategories=Sarees' },
            { src: '/cat-kurta.png',       label: 'Kurta Sets',   href: '/shop?category=clothing&subcategories=Kurtas' },
            { src: '/cat-lingerie.png',    label: 'Lingerie',     href: '/shop?category=clothing&subcategories=Briefs,Bra,Lingerie Set' },
            { src: '/cat-innerwear.png',   label: 'Innerwear',    href: '/shop?category=clothing&subcategories=Briefs,Bra' },
            { src: '/cat-jewellery.png',   label: 'Jewellery',    href: '/shop?category=jewelry'  },
            { src: '/cat-cosmetics.png',   label: 'Cosmetics',    href: '/shop?category=makeup'   },
            { src: '/cat-footwear.png',    label: 'Footwear',     href: '/shop'                   },
            { src: '/cat-bags.png',        label: 'Bags',         href: '/shop'                   },
            { src: '/cat-activewear.png',  label: 'Activewear',   href: '/shop?category=clothing&subcategories=Bra,TShirts' },
            { src: '/cat-winterwear.png',  label: 'Winterwear',   href: '/shop?category=clothing&subcategories=Leggings' },
          ].map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0, textDecoration: 'none', width: 106 }}
            >
              {/* Square card — orange-red gradient bg like Nykaa */}
              <div
                style={{
                  width: 106,
                  height: 106,
                  borderRadius: 14,
                  overflow: 'hidden',
                  position: 'relative',
                  background: 'linear-gradient(145deg, #E8420A 0%, #C1350D 45%, #F05A1A 100%)',
                  boxShadow: '0 2px 8px rgba(200,50,0,0.16)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 20px rgba(200,50,0,0.25)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(200,50,0,0.16)';
                }}
              >
                <Image
                  src={cat.src}
                  alt={cat.label}
                  fill
                  style={{ objectFit: 'cover', objectPosition: 'top center' }}
                  unoptimized
                />
              </div>
              {/* Label */}
              <span style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#2D2010',
                textAlign: 'center',
                fontFamily: 'Outfit, sans-serif',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
              }}>
                {cat.label}
              </span>
            </Link>
          ))}
        </div>

      </section>

      {/* ── 4. RECOMMENDED FOR YOU — FabIndia style ─────────────────────────── */}
      <section style={{ background: '#fff', padding: '48px 0 52px', borderBottom: '1px solid #f0ece6' }}>
        
        {/* Inject hover and animation styles */}
        <style dangerouslySetInnerHTML={{ __html: `
          .fab-arrow {
            transition: all 0.3s ease !important;
          }
          .fab-arrow:hover {
            background-color: #C41030 !important;
            color: #fff !important;
            border-color: #C41030 !important;
            transform: translateY(-50%) scale(1.1) !important;
            box-shadow: 0 4px 12px rgba(196, 16, 48, 0.3) !important;
          }
          .fab-scroll-container::-webkit-scrollbar {
            display: none;
          }
          .add-to-bag-btn {
            transform: translateY(100%);
            transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .product-card-wrap:hover .add-to-bag-btn {
            transform: translateY(0);
          }
        `}} />

        {/* Heading */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 28px', textAlign: 'center' }}>
          <h2 style={{
            fontFamily: 'Georgia, serif',
            fontSize: 26,
            fontWeight: 400,
            color: '#1A1816',
            margin: 0,
            fontStyle: 'italic',
            letterSpacing: '0.03em'
          }}>
            Recommended For You
          </h2>
          <div style={{ width: 48, height: 1.5, background: '#C41030', margin: '14px auto 0' }} />
        </div>

        {/* Carousel wrapper */}
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>

          {/* Left Arrow */}
          <button
            id="fab-prev"
            onClick={() => {
              const el = document.getElementById('fab-scroll');
              if (el) el.scrollBy({ left: -316, behavior: 'smooth' });
            }}
            className="fab-arrow"
            style={{
              position: 'absolute', left: 20, top: '40%', transform: 'translateY(-50%)',
              zIndex: 10, width: 44, height: 44, borderRadius: '50%',
              border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              color: '#333',
            }}
            aria-label="Previous Products"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Right Arrow */}
          <button
            id="fab-next"
            onClick={() => {
              const el = document.getElementById('fab-scroll');
              if (el) el.scrollBy({ left: 316, behavior: 'smooth' });
            }}
            className="fab-arrow"
            style={{
              position: 'absolute', right: 20, top: '40%', transform: 'translateY(-50%)',
              zIndex: 10, width: 44, height: 44, borderRadius: '50%',
              border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              color: '#333',
            }}
            aria-label="Next Products"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Scrollable product row */}
          <div
            id="fab-scroll"
            className="fab-scroll-container"
            style={{
              display: 'flex',
              gap: 16,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              paddingLeft: 48,
              paddingRight: 48,
              paddingBottom: 12,
            }}
          >
            {loading
              ? [...Array(6)].map((_, i) => (
                  <div key={i} style={{ flexShrink: 0, width: 280 }}>
                    <div style={{ width: '100%', aspectRatio: '3/4', background: '#f0ebe4', borderRadius: 8 }} />
                    <div style={{ height: 14, background: '#f0ebe4', borderRadius: 4, margin: '14px 0 6px', width: '80%' }} />
                    <div style={{ height: 12, background: '#f0ebe4', borderRadius: 4, width: '40%' }} />
                  </div>
                ))
              : products.map((p) => {
                  const discount = p.old_price
                    ? Math.round(((p.old_price - p.price) / p.old_price) * 100)
                    : 0;
                  
                  // Compute simple deterministic rating for style
                  const mockRating = (3.8 + (p.name.charCodeAt(0) % 13) / 10).toFixed(1);
                  const mockReviewsCount = (p.name.charCodeAt(1) * 3) + 12;

                  return (
                    <div
                      key={p.id}
                      className="product-card-wrap"
                      style={{
                        flexShrink: 0,
                        width: 280,
                        position: 'relative',
                        transition: 'transform 0.3s ease',
                      }}
                      onMouseEnter={() => setHoveredProductId(p.id)}
                      onMouseLeave={() => setHoveredProductId(null)}
                    >
                      <Link
                        href={`/product/${p.id}`}
                        style={{ textDecoration: 'none', display: 'block' }}
                      >
                        {/* Product Image Container */}
                        <div style={{
                          position: 'relative',
                          width: '100%',
                          aspectRatio: '3/4',
                          background: '#F5F0EA',
                          overflow: 'hidden',
                          borderRadius: 8,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                          transition: 'box-shadow 0.3s ease',
                        }}>
                          {/* Premium Sale Badge */}
                          {discount > 20 && (
                            <div style={{
                              position: 'absolute',
                              top: 12,
                              left: 12,
                              zIndex: 5,
                              background: '#C41030',
                              color: '#fff',
                              fontSize: 9,
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              padding: '3px 8px',
                              borderRadius: 4,
                              letterSpacing: '0.05em',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}>
                              Sale
                            </div>
                          )}

                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            style={{
                              objectFit: 'cover',
                              transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                              transform: hoveredProductId === p.id ? 'scale(1.05)' : 'scale(1)'
                            }}
                            unoptimized
                          />

                          {/* Hover Add to Bag Overlay Button */}
                          <button
                            className="add-to-bag-btn"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const sizes = p.sizes ? (JSON.parse(p.sizes) as string[]) : [];
                              addItem(p, sizes[0] ?? 'Standard');
                              openCart();
                              toast.success(`${p.name} added to cart!`);
                            }}
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              height: 48,
                              background: '#C41030',
                              color: '#fff',
                              border: 'none',
                              fontSize: 12,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.08em',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 8,
                              zIndex: 6,
                              outline: 'none',
                            }}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                              <line x1="3" y1="6" x2="21" y2="6" />
                              <path d="M16 10a4 4 0 0 1-8 0" />
                            </svg>
                            Add To Bag
                          </button>
                        </div>

                        {/* Info details */}
                        <div style={{ paddingTop: 14 }}>
                          {/* Dynamic Stars & Rating */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                            <span style={{ color: '#F5A623', fontSize: 13, letterSpacing: '-0.5px' }}>
                              {'★'.repeat(Math.round(parseFloat(mockRating)))}
                              {'☆'.repeat(5 - Math.round(parseFloat(mockRating)))}
                            </span>
                            <span style={{
                              fontSize: 11,
                              color: '#878078',
                              fontFamily: 'Outfit, sans-serif',
                              fontWeight: 500
                            }}>
                              {mockRating} ({mockReviewsCount})
                            </span>
                          </div>

                          <p style={{
                            fontSize: 15,
                            fontWeight: 500,
                            color: '#1A1816',
                            margin: '0 0 6px',
                            fontFamily: 'Outfit, sans-serif',
                            lineHeight: 1.4,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}>
                            {p.name}
                          </p>

                          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 15, fontWeight: 700, color: '#1A1816', fontFamily: 'Outfit, sans-serif' }}>
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                            {p.old_price && (
                              <>
                                <span style={{ fontSize: 13, color: '#999', textDecoration: 'line-through', fontFamily: 'Outfit, sans-serif' }}>
                                  M.R.P. ₹{p.old_price.toLocaleString('en-IN')}
                                </span>
                                <span style={{ fontSize: 12, color: '#C41030', fontWeight: 600, fontFamily: 'Outfit, sans-serif' }}>
                                  ({discount}% Off)
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
          </div>
        </div>
      </section>


      {/* ── 6. LUXE EDIT (Nykaa Fashion style) — Full-Width Banner Grid ────── */}
      <section style={{ background: '#FAF7F4', padding: 0 }}>
        {/* Nykaa-style: large left hero + 2×2 right grid — stretching 100% width */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.15fr 1fr',
            gap: 12,
            overflow: 'hidden',
            background: '#2D0A11',
            minHeight: 520,
            width: '100%',
          }}
        >
          {/* ── LEFT: Big hero image with text overlay ────────────────── */}
          <Link href="/shop" style={{ position: 'relative', display: 'block', overflow: 'hidden', cursor: 'pointer' }}>
            <Image
              src="/luxe-hero.png"
              alt="Luxe Edit — Surmuk Bridal Collection"
              fill
              style={{ objectFit: 'cover', transition: 'transform 0.6s ease' }}
              unoptimized
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1.04)')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1)')}
            />
            {/* gradient overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 50%, transparent 100%)',
            }} />
            {/* text */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '36px 40px' }}>
              <h2 style={{
                fontFamily: 'Georgia, serif',
                fontSize: 48,
                fontWeight: 900,
                color: '#fff',
                letterSpacing: '0.04em',
                lineHeight: 1.1,
                margin: 0,
                textTransform: 'uppercase',
              }}>
                LUXE EDIT
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, margin: '10px 0 20px', lineHeight: 1.5 }}>
                A Spectacular assortment of<br />minimal yet alluring styles
              </p>
              <span style={{
                display: 'inline-block',
                background: '#fff',
                color: '#1A1816',
                fontWeight: 800,
                fontSize: 14,
                padding: '12px 26px',
                borderRadius: 4,
                letterSpacing: '0.02em',
              }}>
                Shop Now →
              </span>
            </div>
          </Link>

          {/* ── RIGHT: 2×2 grid ────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 12, padding: '12px 12px 12px 0' }}>
            {[
              { src: '/luxe-bridesmaid.png', label: 'Bridesmaid Edit',  href: '/shop?category=clothing' },
              { src: '/luxe-resort.png',     label: 'Travel & Resort',  href: '/shop?category=clothing' },
              { src: '/luxe-sequin.png',     label: 'Sequined Diva',    href: '/shop?category=clothing' },
              { src: '/luxe-under20k.png',   label: 'Under 20K Store',  href: '/shop' },
            ].map((card) => (
              <Link
                key={card.label}
                href={card.href}
                style={{ position: 'relative', display: 'block', borderRadius: 8, overflow: 'hidden', background: '#1a0a0d', cursor: 'pointer' }}
              >
                <Image
                  src={card.src}
                  alt={card.label}
                  fill
                  style={{ objectFit: 'cover', transition: 'transform 0.5s ease' }}
                  unoptimized
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1.06)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1)')}
                />
                {/* subtle bottom fade */}
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)',
                }} />
                <p style={{
                  position: 'absolute',
                  bottom: 14,
                  left: 16,
                  right: 16,
                  margin: 0,
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  lineHeight: 1.3,
                  textShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }}>
                  {card.label}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6.5. TOP TRENDS (Ajio style Slider) ────────────────────────────────────── */}
      <section style={{ background: '#fff', padding: '48px 0 52px', borderBottom: '1px solid #f0ece6' }}>
        
        {/* Inject scroll styles for Top Trends */}
        {/* Inject scroll styles for Top Trends */}
        <style dangerouslySetInnerHTML={{ __html: `
          .trends-arrow {
            transition: all 0.3s ease !important;
          }
          .trends-arrow:hover {
            background-color: #C41030 !important;
            color: #fff !important;
            border-color: #C41030 !important;
            transform: translateY(-50%) scale(1.1) !important;
            box-shadow: 0 4px 12px rgba(196, 16, 48, 0.3) !important;
          }
          .trends-scroll-container::-webkit-scrollbar {
            display: none;
          }
          .trend-card-img {
            transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1) !important;
          }
          .trend-card-wrap:hover .trend-card-img {
            transform: scale(1.06) !important;
          }
        `}} />

        {/* Heading */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 28px', textAlign: 'center' }}>
          <h2 style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 28,
            fontWeight: 800,
            color: '#1A1816',
            margin: 0,
            letterSpacing: '0.03em',
            textTransform: 'uppercase'
          }}>
            Top Trends
          </h2>
          <div style={{ width: 48, height: 2, background: '#C41030', margin: '14px auto 0' }} />
        </div>

        {/* Carousel wrapper */}
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>

          {/* Left Arrow */}
          <button
            id="trends-prev"
            onClick={() => {
              const el = document.getElementById('trends-scroll');
              if (el) el.scrollBy({ left: -316, behavior: 'smooth' });
            }}
            className="trends-arrow"
            style={{
              position: 'absolute', left: 20, top: '40%', transform: 'translateY(-50%)',
              zIndex: 10, width: 44, height: 44, borderRadius: '50%',
              border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              color: '#333',
            }}
            aria-label="Previous Trends"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Right Arrow */}
          <button
            id="trends-next"
            onClick={() => {
              const el = document.getElementById('trends-scroll');
              if (el) el.scrollBy({ left: 316, behavior: 'smooth' });
            }}
            className="trends-arrow"
            style={{
              position: 'absolute', right: 20, top: '40%', transform: 'translateY(-50%)',
              zIndex: 10, width: 44, height: 44, borderRadius: '50%',
              border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              color: '#333',
            }}
            aria-label="Next Trends"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Scrollable product row */}
          <div
            id="trends-scroll"
            className="trends-scroll-container"
            onMouseEnter={() => setIsTrendsPaused(true)}
            onMouseLeave={() => setIsTrendsPaused(false)}
            style={{
              display: 'flex',
              gap: 16,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              paddingLeft: 48,
              paddingRight: 48,
              paddingBottom: 12,
            }}
          >
            {[
              { src: '/cat-activewear.png', brand: 'TRENDS ATHLEISURE', offer: 'UNDER ₹399*', href: '/shop?category=clothing' },
              { src: '/cat-westernwear.png', brand: 'YOUSTA CASUALS', offer: 'UNDER ₹499*', href: '/shop?category=clothing' },
              { src: '/cat-kurta.png', brand: 'AVAASA KURTA SETS', offer: 'UNDER ₹599*', href: '/shop?category=clothing' },
              { src: '/luxe-sequin.png', brand: 'AZORTE PARTY WEAR', offer: 'MIN. 70% OFF*', href: '/shop?category=clothing' },
              { src: '/cat-saree.png', brand: 'FUSION SAREES', offer: 'UNDER ₹1,499*', href: '/shop?category=clothing' },
              { src: '/luxe-bridesmaid.png', brand: 'RIYAASAT LEHENGAS', offer: 'UNDER ₹2,999*', href: '/shop?category=clothing' },
              { src: '/luxe-resort.png', brand: 'OUTHOUSE DRESSES', offer: 'MIN. 50% OFF*', href: '/shop?category=clothing' },
              { src: '/cat-indianwear.png', brand: 'VAAMIKA ETHNIC', offer: 'UNDER ₹799*', href: '/shop?category=clothing' },
              { src: '/cat-winterwear.png', brand: 'DNMX SWEATERS', offer: 'UNDER ₹999*', href: '/shop?category=clothing' },
              { src: '/cat-bags.png', brand: 'SURMUK BAGS', offer: 'MIN. 40% OFF*', href: '/shop?category=jewelry' }
            ].map((item, idx) => (
              <Link
                key={idx}
                href={item.href}
                className="trend-card-wrap"
                style={{
                  flexShrink: 0,
                  width: 300,
                  position: 'relative',
                  display: 'block',
                  aspectRatio: '3/4',
                  borderRadius: 12,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
                  textDecoration: 'none',
                }}
              >
                {/* Image */}
                <Image
                  src={item.src}
                  alt={item.brand}
                  fill
                  className="trend-card-img"
                  style={{ objectFit: 'cover', objectPosition: 'top center' }}
                  unoptimized
                />

                {/* Dark Gradient Overlay for text readability */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 50%, transparent 100%)',
                  zIndex: 2,
                }} />

                {/* Text Overlays - Ajio style at bottom */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '24px 20px',
                  textAlign: 'center',
                  zIndex: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}>
                  <span style={{
                    color: 'rgba(255, 255, 255, 0.85)',
                    fontSize: 11,
                    fontWeight: 600,
                    fontFamily: 'Outfit, sans-serif',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}>
                    {item.brand}
                  </span>
                  <span style={{
                    color: '#fff',
                    fontSize: 22,
                    fontWeight: 800,
                    fontFamily: 'Outfit, sans-serif',
                    letterSpacing: '0.02em',
                  }}>
                    {item.offer}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6.9. THE BIG W DEALS (W for Woman style) ────────────────────────────────── */}
      <section className="bg-white py-16 border-b border-neutral-100">
        <div className="container-custom">
          {/* Header */}
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 48px', textAlign: 'center' }}>
            <h2 style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 26,
              fontWeight: 300,
              color: '#1A1816',
              margin: 0,
              letterSpacing: '0.18em',
              textTransform: 'uppercase'
            }}>
              THE BIG DEALS
            </h2>
          </div>

          {/* 4-column Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-6xl mx-auto">
            {[
              {
                title: "BREEZY",
                subtitle: "SUMMER SETS",
                image: "/deals1.png",
                link: "/shop?category=clothing"
              },
              {
                title: "SUMMER",
                subtitle: "ESSENTIAL TOPS",
                image: "/deals2.png",
                link: "/shop?category=clothing"
              },
              {
                title: "WORKDAY",
                subtitle: "FAVOURITES",
                image: "/deals3.png",
                link: "/shop?category=clothing"
              },
              {
                title: "EVERYDAY",
                subtitle: "BOTTOMWEAR",
                image: "/deals4.png",
                link: "/shop?category=clothing"
              }
            ].map((deal, idx) => (
              <Link 
                key={idx} 
                href={deal.link}
                className="reveal flex flex-col items-center group text-center"
                style={{ textDecoration: 'none' }}
              >
                {/* Headers */}
                <div className="mb-4 space-y-1">
                  <span className="block text-xs md:text-sm font-serif tracking-[0.18em] text-neutral-500 uppercase">
                    {deal.title}
                  </span>
                  <span className="block text-sm md:text-base font-extrabold tracking-[0.1em] text-neutral-800 uppercase">
                    {deal.subtitle}
                  </span>
                </div>

                {/* Image Wrapper (Polaroid + Model Layer) */}
                <div className="relative w-full aspect-[3/4.2] overflow-visible transition-all duration-500 group-hover:-translate-y-2">
                  
                  {/* Polaroid Frame Behind */}
                  <div className="absolute left-[8%] bottom-[12%] w-[68%] aspect-[1/1.15] bg-white p-2.5 shadow-md border border-neutral-100/80 -rotate-6 origin-bottom-left z-0 flex flex-col justify-between">
                    {/* Small rose/flower graphic on Polaroid top-left corner */}
                    <div className="absolute -top-3 -left-3 w-6.5 h-6.5 bg-white rounded-full shadow-sm border border-neutral-100 flex items-center justify-center z-10 select-none">
                      <span className="text-[11px] leading-none">🌹</span>
                    </div>

                    {/* Polaroid photo display */}
                    <div className="relative w-full aspect-square overflow-hidden bg-neutral-50 border border-neutral-100/50">
                      <Image
                        src={deal.image}
                        alt="Polaroid detail"
                        fill
                        className="object-cover object-top opacity-90 scale-105"
                        sizes="15vw"
                        unoptimized
                      />
                    </div>
                    {/* Polaroid bottom margin */}
                    <div className="h-4 w-full" />
                  </div>

                  {/* Main Model cutout sitting in front */}
                  <div className="absolute inset-0 z-10 pointer-events-none">
                    <Image
                      src={deal.image}
                      alt={deal.subtitle}
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 50vw, 25vw"
                      unoptimized
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. SPRING SUMMER 26 — ByShree style ─────────────────────────────── */}
      <section style={{ background: '#FAF7F4', padding: '48px 0 52px', borderBottom: '1px solid #f0ece6' }}>
        
        {/* Inject hover and custom styles for ByShree section */}
        <style dangerouslySetInnerHTML={{ __html: `
          .shree-arrow {
            transition: all 0.3s ease !important;
          }
          .shree-arrow:hover {
            background-color: #1A1816 !important;
            color: #fff !important;
            border-color: #1A1816 !important;
            transform: translateY(-50%) scale(1.1) !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
          }
          .shree-scroll-container::-webkit-scrollbar {
            display: none;
          }
          .shree-card {
            transition: transform 0.3s ease !important;
          }
          .shree-card:hover {
            transform: translateY(-4px) !important;
          }
        `}} />

        {/* Heading */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 28px', textAlign: 'center' }}>
          <h2 style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 26,
            fontWeight: 300,
            color: '#1A1816',
            margin: 0,
            letterSpacing: '0.18em',
            textTransform: 'uppercase'
          }}>
            SPRING SUMMER 26
          </h2>
        </div>

        {/* Carousel wrapper */}
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>

          {/* Left Arrow */}
          <button
            id="shree-prev"
            onClick={() => {
              const el = document.getElementById('shree-scroll');
              if (el) el.scrollBy({ left: -316, behavior: 'smooth' });
            }}
            className="shree-arrow"
            style={{
              position: 'absolute', left: 20, top: '40%', transform: 'translateY(-50%)',
              zIndex: 10, width: 44, height: 44, borderRadius: '50%',
              border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              color: '#333',
            }}
            aria-label="Previous Clothes"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Right Arrow */}
          <button
            id="shree-next"
            onClick={() => {
              const el = document.getElementById('shree-scroll');
              if (el) el.scrollBy({ left: 316, behavior: 'smooth' });
            }}
            className="shree-arrow"
            style={{
              position: 'absolute', right: 20, top: '40%', transform: 'translateY(-50%)',
              zIndex: 10, width: 44, height: 44, borderRadius: '50%',
              border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              color: '#333',
            }}
            aria-label="Next Clothes"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Scrollable product row */}
          <div
            id="shree-scroll"
            className="shree-scroll-container"
            style={{
              display: 'flex',
              gap: 16,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              paddingLeft: 48,
              paddingRight: 48,
              paddingBottom: 12,
            }}
          >
            {loading
              ? [...Array(6)].map((_, i) => (
                  <div key={i} style={{ flexShrink: 0, width: 280 }}>
                    <div style={{ width: '100%', aspectRatio: '3/4', background: '#f0ebe4', borderRadius: 0 }} />
                    <div style={{ height: 14, background: '#f0ebe4', margin: '14px 0 6px', width: '80%' }} />
                    <div style={{ height: 12, background: '#f0ebe4', width: '40%' }} />
                  </div>
                ))
              : products.filter(p => p.category === 'clothing').map((p) => {
                  const discount = p.old_price
                    ? Math.round(((p.old_price - p.price) / p.old_price) * 100)
                    : 0;

                  return (
                    <div
                      key={p.id}
                      className="shree-card"
                      style={{
                        flexShrink: 0,
                        width: 280,
                        position: 'relative',
                      }}
                    >
                      {/* Product Image Container */}
                      <div style={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: '3/4',
                        background: '#FAF7F4', // Warm cream background
                        overflow: 'hidden',
                      }}>
                        {/* Red Save Badge top-left */}
                        {discount > 0 && (
                          <div style={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            zIndex: 5,
                            background: '#C41030',
                            color: '#fff',
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            padding: '3px 8px',
                            letterSpacing: '0.05em',
                          }}>
                            SAVE {discount}%
                          </div>
                        )}

                        {/* Wishlist Heart Icon top-right */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toast.success(`Added ${p.name} to Wishlist!`);
                          }}
                          style={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            zIndex: 5,
                            background: 'rgba(255, 255, 255, 0.8)',
                            border: 'none',
                            borderRadius: '50%',
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#333',
                            fontSize: 16,
                            transition: 'background-color 0.2s',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fff')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.8)')}
                        >
                          ♡
                        </button>

                        <Link href={`/product/${p.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            style={{ objectFit: 'cover' }}
                            unoptimized
                          />
                        </Link>

                        {/* Add Plus button bottom-right */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const sizes = p.sizes ? (JSON.parse(p.sizes) as string[]) : [];
                            addItem(p, sizes[0] ?? 'Standard');
                            openCart();
                            toast.success(`${p.name} added to cart!`);
                          }}
                          style={{
                            position: 'absolute',
                            bottom: 12,
                            right: 12,
                            zIndex: 5,
                            background: '#fff',
                            border: 'none',
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#1A1816',
                            fontSize: 20,
                            fontWeight: 'light',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                          }}
                        >
                          +
                        </button>
                      </div>

                      {/* Info details */}
                      <Link href={`/product/${p.id}`} style={{ textDecoration: 'none', display: 'block', paddingTop: 12 }}>
                        <p style={{
                          fontSize: 13,
                          fontWeight: 400,
                          color: '#555',
                          margin: '0 0 4px',
                          fontFamily: 'Outfit, sans-serif',
                          lineHeight: 1.4,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {p.name}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: '#C41030', fontFamily: 'Outfit, sans-serif' }}>
                            Rs. {p.price.toLocaleString('en-IN')}.00
                          </span>
                          {p.old_price && (
                            <span style={{ fontSize: 12, color: '#999', textDecoration: 'line-through', fontFamily: 'Outfit, sans-serif' }}>
                              Rs. {p.old_price.toLocaleString('en-IN')}.00
                            </span>
                          )}
                        </div>
                      </Link>
                    </div>
                  );
                })}
          </div>
        </div>

        {/* View All Button */}
        <Link href="/shop" style={{ textDecoration: 'none' }}>
          <button style={{
            display: 'block',
            margin: '32px auto 0',
            background: '#1A1816',
            color: '#fff',
            border: 'none',
            padding: '12px 40px',
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C41030')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1A1816')}
          >
            View All
          </button>
        </Link>
      </section>

      {/* ── 8. CUSTOMER REVIEWS SLIDER ────────────────────────────────────────── */}
      <section className="bg-white border-t border-b border-neutral-100 overflow-hidden w-full" style={{ padding: '48px 0 52px' }}>
        <div className="w-full">
          
          {/* Header */}
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 48px', textAlign: 'center' }}>
            <h2 style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 26,
              fontWeight: 300,
              color: '#1A1816',
              margin: 0,
              letterSpacing: '0.18em',
              textTransform: 'uppercase'
            }}>
              CUSTOMER REVIEWS
            </h2>
          </div>

          {/* Slider Container */}
          <div 
            className="relative w-full overflow-visible"
            onMouseEnter={() => setIsReviewsPaused(true)}
            onMouseLeave={() => setIsReviewsPaused(false)}
          >
            {/* Track container with overflow-visible */}
            <div className="overflow-visible w-full">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(clamp(calc(100vw - ${reviewsTotalWidth + reviewsPadding}px), calc(50vw - ${reviewsCenterOffset}px), ${reviewsPadding}px))`,
                }}
              >
                {REVIEWS.map((review, idx) => (
                  <div
                    key={idx}
                    className="shrink-0"
                    style={{
                      width: reviewsCardWidth,
                      marginRight: reviewsGap,
                    }}
                  >
                    {/* Card container */}
                    <div 
                      className="relative rounded-2xl md:rounded-[24px] overflow-hidden group shadow-md bg-neutral-950"
                      style={{
                        height: reviewsCardHeight,
                      }}
                    >
                      {/* Background Image */}
                      <Image
                        src={review.image}
                        alt={review.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized
                      />
                      
                      {/* Dark overlay for text contrast */}
                      <div className="absolute inset-0 bg-black/40 transition-opacity duration-300 group-hover:bg-black/45" />

                      {/* Content block */}
                      <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between text-white z-10">
                        {/* Top details */}
                        <div className="flex justify-between items-start">
                          <span className="text-5xl font-serif leading-none select-none opacity-90 -mt-2">“</span>
                          <span className="text-amber-400 text-xs md:text-sm tracking-wider select-none" style={{ color: '#fbbf24' }}>★★★★★</span>
                        </div>

                        {/* Centered testimonial */}
                        <div className="my-auto text-center px-1">
                          <p className="text-sm md:text-base font-semibold leading-relaxed tracking-wide text-white drop-shadow-sm line-clamp-6">
                            {review.text}
                          </p>
                        </div>

                        {/* Bottom Profile details */}
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#C41030] flex items-center justify-center font-bold text-white text-sm shrink-0 shadow-md">
                            {review.avatar}
                          </div>
                          <div className="text-left">
                            <h4 className="text-xs md:text-sm font-bold tracking-wider leading-tight uppercase" style={{ color: '#ffffff' }}>{review.name}</h4>
                            <p className="text-[10px] mt-1 font-medium" style={{ color: '#d4d4d4' }}>{review.location}</p>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation buttons */}
            <button
              onClick={() => {
                setReviewsActiveIndex((prev) => {
                  const maxIndex = REVIEWS.length - reviewsVisibleCards;
                  return prev > 0 ? prev - 1 : maxIndex;
                });
              }}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-8 h-12 md:w-9 md:h-14 bg-white text-neutral-800 hover:text-[#C41030] border border-neutral-100 flex items-center justify-center shadow-lg transition-all rounded z-20 cursor-pointer"
              aria-label="Previous Review"
            >
              <svg className="w-5 h-5 text-neutral-700 hover:text-[#C41030]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <button
              onClick={() => {
                setReviewsActiveIndex((prev) => {
                  const maxIndex = REVIEWS.length - reviewsVisibleCards;
                  return prev < maxIndex ? prev + 1 : 0;
                });
              }}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-8 h-12 md:w-9 md:h-14 bg-white text-neutral-800 hover:text-[#C41030] border border-neutral-100 flex items-center justify-center shadow-lg transition-all rounded z-20 cursor-pointer"
              aria-label="Next Review"
            >
              <svg className="w-5 h-5 text-neutral-700 hover:text-[#C41030]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>

            {/* Dot Pagination indicators */}
            <div className="flex justify-center items-center gap-2 mt-8">
              {Array.from({ length: REVIEWS.length - reviewsVisibleCards + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setReviewsActiveIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    reviewsActiveIndex === idx ? 'bg-neutral-800 px-3' : 'bg-neutral-300'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
