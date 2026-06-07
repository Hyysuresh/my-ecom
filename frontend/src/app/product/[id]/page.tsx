'use client';
// ============================================================
// app/product/[id]/page.tsx  —  Surmuk Storefront
//
// Myntra-exact Product Detail Page (PDP).
// Pixel-perfect spacing, fonts, colors matching Myntra.
// ============================================================

import { useState, useEffect, useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { fetchProductById, fetchProducts } from '@/lib/api';
import type { Product, Shade } from '@/types';
import { useCartStore } from '@/store/cart';
import { useTryOnStore } from '@/store/tryon';
import { SITE_URL } from '@/lib/siteContent';

type ProductWithMeta = Product & { brand?: string; subcategory?: string; gender?: string };

/* ── Helpers ──────────────────────────────────────────────── */

function formatINR(n: number): string {
  return 'Rs. ' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

function parseJsonArray<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

function getRating(id: string) {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return {
    score: parseFloat((3.5 + (sum % 15) * 0.1).toFixed(1)),
    count: 35 + (sum % 165),
  };
}

function getRatingDistribution(id: string, total: number) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed += id.charCodeAt(i);
  const r5 = Math.round(total * (0.35 + (seed % 20) * 0.01));
  const r4 = Math.round(total * (0.15 + ((seed * 3) % 10) * 0.01));
  const r3 = Math.round(total * (0.08 + ((seed * 7) % 8) * 0.01));
  const r2 = Math.round(total * (0.03 + ((seed * 11) % 5) * 0.01));
  const r1 = Math.max(0, total - r5 - r4 - r3 - r2);
  return [
    { stars: 5, count: r5, color: '#14958f' },
    { stars: 4, count: r4, color: '#14958f' },
    { stars: 3, count: r3, color: '#14958f' },
    { stars: 2, count: r2, color: '#f2c94c' },
    { stars: 1, count: r1, color: '#ee5f73' },
  ];
}

function extractBrand(product: ProductWithMeta): string {
  if (product.brand) return product.brand;
  return product.name.split(' ')[0] || 'Surmuk';
}

function getSubName(product: ProductWithMeta): string {
  if (product.brand) return product.name;
  return product.name.split(' ').slice(1).join(' ') || product.name;
}

function getSpecifications(product: Product) {
  if (product.category === 'clothing') {
    return [
      ['Fabric', 'Cotton Blend'], ['Fit', 'Regular Fit'],
      ['Wash Care', 'Machine Wash'], ['Pattern', 'Solid'],
      ['Closure', 'Elastic'], ['Country of Origin', 'India'],
    ];
  }
  if (product.category === 'jewelry') {
    return [
      ['Material', 'Alloy'], ['Plating', 'Gold-Plated'],
      ['Stone Type', 'Cubic Zirconia'], ['Closure', 'Push Back'],
      ['Country of Origin', 'India'],
    ];
  }
  return [
    ['Type', 'Cosmetics'], ['Finish', 'Matte'],
    ['Skin Type', 'All Skin Types'], ['Shelf Life', '36 Months'],
    ['Country of Origin', 'India'],
  ];
}

const MOCK_REVIEWS = [
  { name: 'Neha Chawla', date: '12 Apr 2026', rating: 5, text: 'Too stretchable.. very comfortable', likes: 3 },
  { name: 'Priya Sharma', date: '8 Mar 2026', rating: 4, text: 'Good quality fabric, fits perfectly. Value for money!', likes: 7 },
  { name: 'Anita Kumari', date: '22 Feb 2026', rating: 4, text: 'Loved the color and material. Slightly longer than shown in image.', likes: 2 },
  { name: 'Ritu Mehta', date: '15 Jan 2026', rating: 3, text: 'Decent product. Washed color is slightly different from the image.', likes: 1 },
];

const OFFERS = [
  { title: '10% Instant Discount on HDFC Bank Credit Card', detail: 'Min Spend ₹3,500 Max Discount ₹800' },
  { title: '10% Instant Discount on HDFC Bank Credit Card EMI', detail: 'Min Spend ₹3,500 Max Discount ₹1,250' },
  { title: 'Flat 7.5% Cashback + 2.5% Instant Discount on Flipkart Axis Bank & SBI Credit Cards.', detail: 'Flat 7.5% Cashback on Flipkart Axis Bank & SBI Credit Cards on a min spend of ₹100 + Extra 2.5% Instant Discount on MOV of ₹2,500 ; Max Discount ₹250' },
];

/* ── MOCK PRODUCTS ────────────────────────────────────────── */
const MOCK_PRODUCTS: ProductWithMeta[] = [
  { id: 'm-brief-1', name: 'Pack of 3 Basic Briefs', description: 'Cotton stretch mid-rise briefs', price: 346, old_price: 1049, category: 'clothing', brand: 'DressBerry', subcategory: 'Briefs', gender: 'Women', image: '/deals1.png', alt_image: '/deals2.png', badge: '15% OFF', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), shades: null, stock: 25, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-brief-2', name: 'Women Pack of 2 Bikini Briefs', description: 'Soft cotton bikini briefs with elastic waistband', price: 234, old_price: 469, category: 'clothing', brand: 'Van Heusen', subcategory: 'Briefs', gender: 'Women', image: '/deals2.png', alt_image: '/deals1.png', badge: '50% OFF', sizes: JSON.stringify(['S', 'M', 'L', 'XL']), shades: null, stock: 12, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-brief-3', name: 'Women Antibacterial Boyshorts', description: 'Antibacterial microfiber boyshorts for daily comfort', price: 228, old_price: 269, category: 'clothing', brand: 'Van Heusen', subcategory: 'Briefs', gender: 'Women', image: '/deals3.png', alt_image: '/deals4.png', badge: '15% OFF', sizes: JSON.stringify(['S', 'M', 'L']), shades: null, stock: 45, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-brief-4', name: 'Women Solid Boy Shorts Briefs', description: 'Cotton rich solid boy shorts with stay-in-place legs', price: 249, old_price: 249, category: 'clothing', brand: 'Jockey', subcategory: 'Briefs', gender: 'Women', image: '/deals4.png', alt_image: '/deals3.png', badge: null, sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']), shades: null, stock: 50, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-bra-1', name: 'T-Shirt Everyday Bra', description: 'Lightly padded seamless everyday bra', price: 499, old_price: 599, category: 'clothing', brand: 'Jockey', subcategory: 'Bra', gender: 'Women', image: '/cat-lingerie.png', alt_image: '/cat-innerwear.png', badge: '15% OFF', sizes: JSON.stringify(['32B', '34B', '36B', '38B']), shades: null, stock: 22, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-bra-2', name: 'Lace Padded Bralette', description: 'Beautiful wire-free lace bralette for occasion wear', price: 399, old_price: 799, category: 'clothing', brand: 'DressBerry', subcategory: 'Bra', gender: 'Women', image: '/luxe-bridesmaid.png', alt_image: '/luxe-resort.png', badge: '50% OFF', sizes: JSON.stringify(['S', 'M', 'L', 'XL']), shades: null, stock: 14, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-leg-1', name: 'Solid Cotton Ankle Leggings', description: 'Premium super stretch ankle leggings', price: 599, old_price: 999, category: 'clothing', brand: 'Surmuk', subcategory: 'Leggings', gender: 'Women', image: '/cat-innerwear.png', alt_image: '/cat-winterwear.png', badge: '40% OFF', sizes: JSON.stringify(['Free Size', 'L', 'XL', 'XXL']), shades: null, stock: 45, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-saree-1', name: 'Banarasi Silk Saree', description: 'Elegant golden zari border silk saree with unstitched blouse', price: 4500, old_price: 6000, category: 'clothing', brand: 'Surmuk', subcategory: 'Sarees', gender: 'Women', image: '/cat-saree.png', alt_image: '/luxe-bridesmaid.png', badge: 'Trending', sizes: JSON.stringify(['Standard']), shades: null, stock: 10, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-tshirt-1', name: 'Unisex Graphic Printed T-Shirt', description: '100% combed cotton graphic print loose t-shirt', price: 272, old_price: 499, category: 'clothing', brand: 'FiveFlag', subcategory: 'TShirts', gender: 'Boys', image: '/cat-westernwear.png', alt_image: '/cat-activewear.png', badge: '45% OFF', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), shades: null, stock: 120, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'm-kazo-1', name: 'Printed Tie-Up Shrug', description: 'Long printed overlay shrug with front tie-up', price: 693, old_price: 1990, category: 'clothing', brand: 'Kazo', subcategory: 'Tops', gender: 'Women', image: '/luxe-resort.png', alt_image: '/luxe-sequin.png', badge: '65% OFF', sizes: JSON.stringify(['S', 'M', 'L', 'XL']), shades: null, stock: 4, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

/* ══════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════ */

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [product, setProduct] = useState<ProductWithMeta | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [alsoLikedProducts, setAlsoLikedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedShade, setSelectedShade] = useState('');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeChecked, setPincodeChecked] = useState(false);
  const [showAllOffers, setShowAllOffers] = useState(false);

  const { addItem, openCart } = useCartStore();
  const { openTryOn } = useTryOnStore();

  // Fetch product
  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    const mockProduct = MOCK_PRODUCTS.find((p) => p.id === id);
    if (mockProduct) {
      setProduct(mockProduct);
      setSimilarProducts(MOCK_PRODUCTS.filter((p) => p.id !== id && p.category === mockProduct.category).slice(0, 12));
      setAlsoLikedProducts(MOCK_PRODUCTS.filter((p) => p.id !== id).slice(3, 15));
      setLoading(false);
      return;
    }
    fetchProductById(id)
      .then((data) => {
        setProduct(data);
        return Promise.all([
          fetchProducts({ category: data.category, limit: 12 }),
          fetchProducts({ limit: 15 }),
          Promise.resolve(data)
        ]);
      })
      .then(([similarRes, alsoLikedRes, data]) => {
        const similar = similarRes.data.filter((p) => p.id !== id).slice(0, 12);
        if (similar.length < 6) {
          setSimilarProducts([...similar, ...MOCK_PRODUCTS.filter((p) => p.id !== id && p.category === data.category).slice(0, 12 - similar.length)]);
        } else {
          setSimilarProducts(similar);
        }

        const alsoLiked = alsoLikedRes.data.filter((p) => p.id !== id).slice(0, 15);
        if (alsoLiked.length < 6) {
          setAlsoLikedProducts([...alsoLiked, ...MOCK_PRODUCTS.filter((p) => p.id !== id).slice(0, 12 - alsoLiked.length)]);
        } else {
          setAlsoLikedProducts(alsoLiked);
        }
      })
      .catch(() => { toast.error('Product not found'); router.push('/shop'); })
      .finally(() => setLoading(false));
  }, [id, router]);

  // Derived
  const sizes = useMemo(() => parseJsonArray<string>(product?.sizes), [product]);
  const shades = useMemo(() => parseJsonArray<Shade>(product?.shades), [product]);
  const brand = product ? extractBrand(product) : '';
  const subName = product ? getSubName(product) : '';
  const discount = product?.old_price ? Math.round(((product.old_price - product.price) / product.old_price) * 100) : 0;
  const rating = product ? getRating(product.id) : { score: 4.0, count: 100 };
  const ratingDist = product ? getRatingDistribution(product.id, rating.count) : [];
  const specs = product ? getSpecifications(product) : [];
  const bestPrice = product ? Math.round(product.price * 0.6) : 0;

  const images = useMemo(() => {
    if (!product) return [];
    const gallery = parseJsonArray<string>(product.gallery_images);
    const imgs = [...gallery, product.image, product.alt_image].filter(Boolean);
    return Array.from(new Set(imgs));
  }, [product]);

  const productJsonLd = product ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${brand} ${subName}`.trim(),
    description: product.description,
    image: images.map((img) => (img.startsWith('http') ? img : `${SITE_URL}${img}`)),
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: brand,
    },
    category: product.category,
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.id}`,
      priceCurrency: 'INR',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: rating.score,
      reviewCount: rating.count,
    },
  } : null;

  const handleAddToBag = () => {
    if (!product) return;
    const opt = selectedSize || selectedShade || sizes[0] || shades[0]?.name || 'Standard';
    if (sizes.length > 0 && !selectedSize) { toast.error('Please select a size'); return; }
    addItem(product, opt);
    openCart();
    toast.success(`${product.name} added to bag!`);
  };

  const handlePincode = () => {
    if (pincode.length === 6) setPincodeChecked(true);
    else toast.error('Please enter a valid 6-digit pincode');
  };

  /* ── Loading ──────────────────────────────────────────────── */
  if (loading || !product) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-6 animate-pulse">
          <div className="h-3 w-72 bg-[#f5f5f6] rounded mb-5" />
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 grid grid-cols-2 gap-8">
              {[1, 2, 3, 4].map(i => <div key={i} className="aspect-[3/4] bg-[#f5f5f6]" />)}
            </div>
            <div className="w-full lg:w-[400px] space-y-5">
              <div className="h-6 w-32 bg-[#f5f5f6] rounded" />
              <div className="h-4 w-56 bg-[#f5f5f6] rounded" />
              <div className="h-4 w-24 bg-[#f5f5f6] rounded" />
              <div className="h-7 w-40 bg-[#f5f5f6] rounded" />
              <div className="h-14 w-full bg-[#f5f5f6] rounded mt-10" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white page-enter" style={{ fontFamily: "'Assistant', 'Arial', sans-serif" }}>
      {productJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">

        {/* ═══ BREADCRUMBS ════════════════════════════════════ */}
        <div className="h-6" />
        {/* <nav className="py-[14px]  text-[15px] text-[#94969f] border-b border-[#eaeaec]"> */}
        {/* <nav className="py-[14px] text-[15px] text-[#94969f] border-b border-[#eaeaec] pl-[4px]">
          <Link href="/" className="hover:text-[#282c3f]">Home</Link>
          <span className="mx-[6px]">/</span>
          <Link href="/shop" className="hover:text-[#282c3f]">
            {product.category === 'clothing' ? 'Clothing' : product.category === 'jewelry' ? 'Jewellery' : 'Beauty'}
          </Link>
          <span className="mx-[6px]">/</span>
          <span className="text-[#282c3f] font-semibold">{brand} {subName}</span>
          <span className="text-[#ff3f6c] ml-[6px] cursor-pointer hover:underline font-medium">&gt; More By {brand}</span>
        </nav> */}
        {/* ═══ MAIN: IMAGES + DETAILS ═════════════════════════ */}
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          <div className="h-3" />
          <div className="flex-1 lg:max-w-[68%] py-5 pr-0 lg:pr-12">

            <nav className="py-[14px]  text-[15px] text-[#94969f] mb-4">
              <Link href="/" className="hover:text-[#282c3f]">Home</Link>
              <span className="mx-[6px]"> / </span>
              <Link href="/shop" className="hover:text-[#282c3f]">
                {product.category === 'clothing' ? 'Clothing' : product.category === 'jewelry' ? 'Jewellery' : 'Beauty'}
              </Link>
              <span className="mx-[6px]"> / </span>
              <span className="text-[#282c3f] font-semibold">{brand} {subName}</span>
              <span className="text-[#ff3f6c] ml-[6px] cursor-pointer hover:underline font-medium"> &gt; More By {brand} </span>
            </nav>
            <div className="h-5" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[4px] sticky top-[70px]">
              {images.map((img, i) => (
                <div key={img} className="relative aspect-[3/4] bg-[#f5f5f6] overflow-hidden soft-card">
                  <Image
                    src={img}
                    alt={`${brand} ${subName} ${product.category} product image ${i + 1} on Surmuk`}
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 50vw, 28vw"
                    unoptimized
                    priority={i < 2}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* ─── RIGHT: Product Info ───────────────────────── */}
          <div className="w-full lg:w-[32%] lg:pl-[40px] pt-1 ">
            <div className="h-[40px] hidden lg:block" />

            {/* Brand name */}
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#282c3f', lineHeight: 1.2, margin: 0 }}>
              {brand}
            </h1>

            {/* Product sub-name */}
            <h2 style={{ fontSize: '20px', fontWeight: 400, color: '#535766', lineHeight: 1.3, margin: '4px 0 0 0' }}>
              {subName}
            </h2>

            {/* Rating badge */}
            <div style={{ marginTop: '12px' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                border: '1px solid #d4d5d9', borderRadius: '2px',
                padding: '4px 8px', fontSize: '14px', color: '#282c3f', fontWeight: 700
              }}>
                {rating.score}
                <svg viewBox="0 0 16 16" style={{ width: 14, height: 14 }} fill="#14958f">
                  <path d="M8 1.5l2 4 4.5.6-3.3 3.1.8 4.5L8 11.5 3.9 13.7l.8-4.5L1.5 6.1 6 5.5z" />
                </svg>
                <span style={{ color: '#d4d5d9', margin: '0 2px', fontWeight: 400 }}>|</span>
                <span style={{ fontWeight: 400, color: '#535766' }}>{rating.count} Ratings</span>
              </span>
            </div>

            {/* ─── PRICE ───────────────────────────────────── */}
            <div style={{ marginTop: '16px', paddingBottom: '14px', borderBottom: '1px solid #eaeaec' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '24px', fontWeight: 700, color: '#282c3f' }}>
                  {formatINR(product.price)}
                </span>
                {product.old_price && product.old_price > product.price && (
                  <>
                    <span style={{ fontSize: '14px', color: '#7e818c', fontWeight: 400 }}>
                      MRP <span style={{ textDecoration: 'line-through' }}>{formatINR(product.old_price)}</span>
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#ff905a' }}>
                      ({discount}% OFF)
                    </span>
                  </>
                )}
              </div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#03a685', marginTop: '4px' }}>
                inclusive of all taxes
              </p>
            </div>

            {/* Product photos */}
            {images.length > 1 && (
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', marginBottom: '10px' }}>PRODUCT PHOTOS</p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {images.map((img, index) => (
                    <div key={img} style={{
                      position: 'relative', width: 48, height: 64, borderRadius: 4,
                      border: index === 0 ? '2px solid #ff3f6c' : '1px solid #d4d5d9', overflow: 'hidden', cursor: 'pointer'
                    }}>
                      <Image src={img} alt={`${brand} ${subName} thumbnail ${index + 1}`} fill className="object-cover" unoptimized />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ─── SELECT SIZE ─────────────────────────────── */}
            {sizes.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: '#282c3f', margin: 0 }}>SELECT SIZE</p>
                  <button style={{
                    fontSize: '14px', fontWeight: 700, color: '#ff3f6c', background: 'none',
                    border: 'none', cursor: 'pointer', padding: 0,
                  }}>
                    SIZE CHART &gt;
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '14px' }}>
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      style={{
                        width: 50, height: 50, borderRadius: '50%',
                        border: selectedSize === size ? '2px solid #ff3f6c' : '1px solid #bfc0c6',
                        background: selectedSize === size ? '#fff0f4' : '#fff',
                        color: selectedSize === size ? '#ff3f6c' : '#282c3f',
                        fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shade selector for makeup */}
            {shades.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#282c3f', marginBottom: '12px' }}>SELECT SHADE</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {shades.map((shade) => (
                    <button
                      key={shade.name}
                      onClick={() => setSelectedShade(shade.name)}
                      title={shade.name}
                      style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: shade.hex,
                        border: selectedShade === shade.name ? '2px solid #ff3f6c' : '1px solid #d4d5d9',
                        outline: selectedShade === shade.name ? '2px solid #ff3f6c' : 'none',
                        outlineOffset: 2, cursor: 'pointer', transition: 'all 0.15s',
                      }}
                    />
                  ))}
                </div>
                {selectedShade && <p style={{ fontSize: '12px', color: '#535766', marginTop: '8px' }}>Selected: {selectedShade}</p>}
              </div>
            )}

            {/* ─── ADD TO BAG + WISHLIST ────────────────────── */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button
                onClick={handleAddToBag}
                disabled={product.stock === 0}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  background: product.stock === 0 ? '#d5d6d9' : '#ff3f6c',
                  color: '#fff', fontSize: '16px', fontWeight: 700,
                  padding: '16px 20px', border: 'none', borderRadius: '4px',
                  cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.5px',
                }}
              >
                <svg viewBox="0 0 24 24" style={{ width: 18, height: 18 }} fill="currentColor">
                  <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
                </svg>
                {product.stock === 0 ? 'OUT OF STOCK' : 'ADD TO BAG'}
              </button>
              <button
                onClick={() => { setIsWishlisted(!isWishlisted); toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'); }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  padding: '16px 28px', borderRadius: '4px',
                  border: isWishlisted ? '1px solid #ff3f6c' : '1px solid #d4d5d9',
                  background: isWishlisted ? '#fff0f4' : '#fff',
                  color: isWishlisted ? '#ff3f6c' : '#282c3f',
                  fontSize: '16px', fontWeight: 700, cursor: 'pointer',
                  letterSpacing: '0.3px',
                }}
              >
                <svg viewBox="0 0 24 24" style={{ width: 18, height: 18 }} fill={isWishlisted ? '#ff3f6c' : 'none'} stroke={isWishlisted ? '#ff3f6c' : 'currentColor'} strokeWidth={2}>
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                WISHLIST
              </button>
            </div>

            {/* Try On Mirror button */}
            {(product.category === 'clothing' || product.category === 'jewelry') && (
              <div style={{ marginTop: '12px' }}>
                <button
                  onClick={() => openTryOn(product)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    background: '#1a1a1a', color: '#fff', fontSize: '16px', fontWeight: 700,
                    padding: '16px 20px', border: 'none', borderRadius: '4px',
                    cursor: 'pointer', letterSpacing: '0.5px',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#333333'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#1a1a1a'; }}
                >
                  <svg viewBox="0 0 24 24" style={{ width: 18, height: 18 }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="9" r="6" />
                    <path d="M12 15v6" />
                    <path d="M9 21h6" />
                    <path d="M16 5l1.5-1.5M19 8l-1.5-1.5" />
                  </svg>
                  TRY ON MIRROR
                </button>
              </div>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid #eaeaec', margin: '24px 0 0 0' }} />

            {/* ─── DELIVERY OPTIONS ────────────────────────── */}
            <div style={{ paddingTop: '20px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                DELIVERY OPTIONS
                <svg viewBox="0 0 24 24" style={{ width: 16, height: 16 }} fill="none" stroke="#282c3f" strokeWidth={1.5}>
                  <rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <input
                  type="text" placeholder="Enter pincode" value={pincode}
                  onChange={(e) => { setPincode(e.target.value.replace(/\D/g, '').slice(0, 6)); setPincodeChecked(false); }}
                  style={{
                    width: 200, border: '1px solid #d4d5d9', borderRadius: 2,
                    padding: '10px 12px', fontSize: '14px', color: '#282c3f', outline: 'none',
                  }}
                  maxLength={6}
                />
                <button onClick={handlePincode} style={{
                  background: 'none', border: 'none', color: '#ff3f6c',
                  fontSize: '14px', fontWeight: 700, cursor: 'pointer', padding: '10px 4px',
                }}>
                  Check
                </button>
              </div>
              <p style={{ fontSize: '12px', color: '#94969f', margin: '0 0 16px 0' }}>
                Please enter PIN code to check delivery time & Pay on Delivery Availability
              </p>

              {/* Guarantees */}
              {['100% Original Products', 'Pay on delivery might be available', 'Easy 7 days returns and exchanges'].map((txt) => (
                <p key={txt} style={{ fontSize: '14px', color: '#282c3f', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, flexShrink: 0 }} fill="none" stroke="#282c3f" strokeWidth={2}>
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  {txt}
                </p>
              ))}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eaeaec', margin: '14px 0 0 0' }} />

            {/* ─── BEST OFFERS ──────────────────────────────── */}
            <div style={{ paddingTop: '20px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                BEST OFFERS
                <svg viewBox="0 0 24 24" style={{ width: 15, height: 15 }} fill="none" stroke="#282c3f" strokeWidth={1.5}>
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </p>

              <p style={{ fontSize: '14px', color: '#282c3f', margin: '0 0 4px 0' }}>
                <span style={{ fontWeight: 500 }}>Best Price: </span>
                <span style={{ color: '#ff3f6c', fontWeight: 700 }}>Rs. {bestPrice}</span>
              </p>
              <ul style={{ margin: '0 0 4px 0', padding: '0 0 0 14px', fontSize: '13px', color: '#535766', listStyle: 'disc' }}>
                <li style={{ marginBottom: 2 }}>Coupon code: <b style={{ color: '#282c3f' }}>FWDSAVE</b></li>
                <li style={{ marginBottom: 2 }}>Coupon Discount: 40% off upto Rs. 200 (check cart for final savings)</li>
                <li style={{ marginBottom: 2 }}>Applicable on: Orders above Rs. 349 (only on first purchase)</li>
              </ul>
              <button style={{ fontSize: '13px', fontWeight: 700, color: '#ff3f6c', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 0', marginBottom: '16px', display: 'block' }}>
                View Eligible Products
              </button>

              {(showAllOffers ? OFFERS : OFFERS.slice(0, 2)).map((offer, i) => (
                <div key={i} style={{ marginBottom: '14px' }}>
                  <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', margin: '0 0 3px 0' }}>{offer.title}</p>
                  <p style={{ fontSize: '13px', color: '#535766', margin: '0 0 3px 0' }}>• {offer.detail}</p>
                  <button style={{ fontSize: '13px', fontWeight: 700, color: '#ff3f6c', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                    Terms & Condition
                  </button>
                </div>
              ))}

              {OFFERS.length > 2 && (
                <button onClick={() => setShowAllOffers(!showAllOffers)} style={{
                  fontSize: '13px', fontWeight: 700, color: '#ff3f6c', background: 'none', border: 'none', cursor: 'pointer', padding: 0
                }}>
                  {showAllOffers ? 'Show Less' : 'See More'}
                </button>
              )}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eaeaec', margin: '20px 0 0 0' }} />

            {/* ─── PRODUCT DETAILS ──────────────────────────── */}
            <div style={{ paddingTop: '20px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                PRODUCT DETAILS
                <svg viewBox="0 0 24 24" style={{ width: 15, height: 15 }} fill="none" stroke="#535766" strokeWidth={1.5}>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                </svg>
              </p>
              <p style={{ fontSize: '14px', color: '#535766', lineHeight: 1.7, margin: '0 0 16px 0' }}>
                {product.description}
              </p>

              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', margin: '0 0 6px 0' }}>Size & Fit</p>
              <p style={{ fontSize: '14px', color: '#535766', margin: '0 0 2px 0' }}>Regular Fit</p>
              <p style={{ fontSize: '14px', color: '#535766', margin: '0 0 16px 0' }}>
                The model (height 5&apos;8) is wearing a size {sizes[1] || sizes[0] || 'M'}
              </p>

              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', margin: '0 0 6px 0' }}>Material & Care</p>
              <p style={{ fontSize: '14px', color: '#535766', margin: '0 0 20px 0' }}>
                {product.category === 'clothing' ? 'Gentle Machine Wash' : product.category === 'jewelry' ? 'Wipe with soft cloth' : 'Store in cool dry place'}
              </p>

              {/* Specifications */}
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', margin: '0 0 14px 0' }}>Specifications</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: '16px', columnGap: '24px', paddingBottom: '4px' }}>
                {specs.map(([label, value]) => (
                  <div key={label}>
                    <p style={{ fontSize: '12px', color: '#94969f', margin: '0 0 4px 0' }}>{label}</p>
                    <p style={{ fontSize: '14px', color: '#282c3f', fontWeight: 500, margin: 0 }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eaeaec', margin: '24px 0 0 0' }} />

            {/* ─── RATINGS ──────────────────────────────────── */}
            <div style={{ paddingTop: '20px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: 6 }}>
                RATINGS
                <svg viewBox="0 0 24 24" style={{ width: 15, height: 15 }} fill="none" stroke="#282c3f" strokeWidth={1.5}>
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </p>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '32px' }}>
                {/* Big number */}
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: '48px', fontWeight: 700, color: '#282c3f', lineHeight: 1 }}>{rating.score}</span>
                    <svg viewBox="0 0 16 16" style={{ width: 22, height: 22 }} fill="#14958f"><path d="M8 1.5l2 4 4.5.6-3.3 3.1.8 4.5L8 11.5 3.9 13.7l.8-4.5L1.5 6.1 6 5.5z" /></svg>
                  </div>
                  <p style={{ fontSize: '13px', color: '#7e818c', marginTop: '4px' }}>{rating.count} Verified Buyers</p>
                </div>

                {/* Bars */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {ratingDist.map((d) => (
                    <div key={d.stars} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: '#7e818c', width: 10, textAlign: 'right' }}>{d.stars}</span>
                      <svg viewBox="0 0 10 10" style={{ width: 8, height: 8 }} fill={d.color}><path d="M5 .5l1.2 2.6 2.8.4-2 2 .5 2.8L5 7l-2.5 1.3.5-2.8-2-2 2.8-.4z" /></svg>
                      <div style={{ flex: 1, height: 5, background: '#f5f5f6', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: 3, background: d.color, width: `${(d.count / rating.count) * 100}%`, transition: 'width 0.4s' }} />
                      </div>
                      <span style={{ fontSize: '12px', color: '#7e818c', width: 24, textAlign: 'right' }}>{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eaeaec', margin: '24px 0 0 0' }} />

            {/* ─── CUSTOMER REVIEWS ─────────────────────────── */}
            <div style={{ paddingTop: '20px', paddingBottom: '24px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#282c3f', marginBottom: '16px' }}>
                Customer Reviews ({MOCK_REVIEWS.length})
              </p>
              {MOCK_REVIEWS.map((r, i) => (
                <div key={i} style={{ paddingBottom: '16px', marginBottom: '16px', borderBottom: i < MOCK_REVIEWS.length - 1 ? '1px solid #f5f5f6' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 2,
                      padding: '2px 6px', borderRadius: 2, fontSize: '11px', fontWeight: 700, color: '#fff',
                      background: r.rating >= 4 ? '#14958f' : r.rating >= 3 ? '#f2c94c' : '#ee5f73',
                    }}>
                      {r.rating} ★
                    </span>
                    <span style={{ fontSize: '14px', color: '#282c3f' }}>{r.text}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: '#94969f' }}>{r.name} | {r.date}</span>
                    <span style={{ fontSize: '12px', color: '#94969f', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg viewBox="0 0 24 24" style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
                        <path d="M1 22h4V9H1v13z" />
                      </svg>
                      {r.likes}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* ═══ SIMILAR PRODUCTS ════════════════════════════════ */}
        {/* {similarProducts.length > 0 && (
          <div style={{ borderTop: '1px solid #eaeaec', paddingTop: '28px', paddingBottom: '40px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#282c3f', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '20px' }}>
              SIMILAR PRODUCTS
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '20px',
            }}> */}
        {/* {similarProducts.map((sp) => {
                const b = extractBrand(sp);
                const sn = sp.name.split(' ').slice(1).join(' ') || sp.name;
                const d2 = sp.old_price ? Math.round(((sp.old_price - sp.price) / sp.old_price) * 100) : 0;
                const sr = getRating(sp.id);
                return (
                  <Link key={sp.id} href={`/product/${sp.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ position: 'relative', aspectRatio: '3/4', background: '#f5f5f6', overflow: 'hidden', borderRadius: 2 }}>
                      <Image src={sp.image} alt={sp.name} fill className="object-cover" sizes="250px" unoptimized />
                      <div style={{
                        position: 'absolute', bottom: 6, left: 6, display: 'flex', alignItems: 'center', gap: 3,
                        background: 'rgba(255,255,255,0.95)', borderRadius: 2, padding: '2px 5px', fontSize: '10px', fontWeight: 700,
                      }}>
                        <span style={{ color: '#14958f' }}>{sr.score}</span>
                        <svg viewBox="0 0 10 10" style={{ width: 8, height: 8 }} fill="#14958f"><path d="M5 .5l1.2 2.6 2.8.4-2 2 .5 2.8L5 7l-2.5 1.3.5-2.8-2-2 2.8-.4z" /></svg>
                      </div>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#282c3f', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{b}</p>
                      <p style={{ fontSize: '12px', color: '#7e818c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '2px 0 0 0' }}>{sn}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#282c3f' }}>Rs. {sp.price}</span>
                        {sp.old_price && sp.old_price > sp.price && (
                          <>
                            <span style={{ fontSize: '11px', color: '#7e818c', textDecoration: 'line-through' }}>Rs. {sp.old_price}</span>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: '#ff905a' }}>({d2}% OFF)</span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )} */}
        {similarProducts.length > 0 && (
          <div className="pdp-rail">
            <div className="pdp-rail-inner">
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#282c3f', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '20px' }}>
              SIMILAR PRODUCTS
            </h2>
            <div className="pdp-rail-grid">
              {similarProducts.slice(0, 10).map((sp) => {
                const b = extractBrand(sp);
                const sn = sp.name.split(' ').slice(1).join(' ') || sp.name;
                const d2 = sp.old_price ? Math.round(((sp.old_price - sp.price) / sp.old_price) * 100) : 0;
                const sr = getRating(sp.id);
                return (
                  <Link key={sp.id} href={`/product/${sp.id}`} className="group block transform transition-all duration-300 hover:-translate-y-1.5" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="relative aspect-[3/4] bg-[#f5f5f6] overflow-hidden rounded-sm transition-shadow duration-300 group-hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)]">
                      <Image src={sp.image} alt={`${sp.name} similar product on Surmuk`} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="20vw" unoptimized />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toast.success('Added to wishlist');
                        }}
                        style={{
                          position: 'absolute', top: 10, left: 10, zIndex: 10,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: 28, height: 28, borderRadius: '50%',
                          background: 'rgba(255,255,255,0.9)', border: 'none',
                          cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                          color: '#7e818c',
                          transition: 'color 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#ff3f6c'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#7e818c'; }}
                      >
                        <svg viewBox="0 0 24 24" style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" strokeWidth={2}>
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                      <div style={{
                        position: 'absolute', bottom: 6, left: 6, display: 'flex', alignItems: 'center', gap: 3,
                        background: 'rgba(255,255,255,0.95)', borderRadius: 2, padding: '2px 5px', fontSize: '10px', fontWeight: 700,
                      }}>
                        <span style={{ color: '#14958f' }}>{sr.score}</span>
                        <svg viewBox="0 0 10 10" style={{ width: 8, height: 8 }} fill="#14958f"><path d="M5 .5l1.2 2.6 2.8.4-2 2 .5 2.8L5 7l-2.5 1.3.5-2.8-2-2 2.8-.4z" /></svg>
                      </div>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#282c3f', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{b}</p>
                      <p style={{ fontSize: '12px', color: '#7e818c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '2px 0 0 0' }}>{sn}</p>
                      <div className="pdp-rail-price">
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#282c3f' }}>Rs. {sp.price}</span>
                        {sp.old_price && sp.old_price > sp.price && (
                          <>
                            <span style={{ fontSize: '11px', color: '#7e818c', textDecoration: 'line-through' }}>Rs. {sp.old_price}</span>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: '#ff905a' }}>({d2}% OFF)</span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            </div>
          </div>
        )}

        {alsoLikedProducts.length > 0 && (
          <div className="pdp-rail">
            <div className="pdp-rail-inner">
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#282c3f', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '20px' }}>
              CUSTOMERS ALSO LIKED
            </h2>
            <div className="pdp-rail-grid">
              {alsoLikedProducts.slice(0, 10).map((sp) => {
                const b = extractBrand(sp);
                const sn = sp.name.split(' ').slice(1).join(' ') || sp.name;
                const d2 = sp.old_price ? Math.round(((sp.old_price - sp.price) / sp.old_price) * 100) : 0;
                const sr = getRating(sp.id);
                return (
                  <Link key={sp.id} href={`/product/${sp.id}`} className="group block transform transition-all duration-300 hover:-translate-y-1.5" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="relative aspect-[3/4] bg-[#f5f5f6] overflow-hidden rounded-sm transition-shadow duration-300 group-hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)]">
                      <Image src={sp.image} alt={`${sp.name} customer liked product on Surmuk`} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="20vw" unoptimized />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toast.success('Added to wishlist');
                        }}
                        style={{
                          position: 'absolute', top: 10, left: 10, zIndex: 10,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: 28, height: 28, borderRadius: '50%',
                          background: 'rgba(255,255,255,0.9)', border: 'none',
                          cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                          color: '#7e818c',
                          transition: 'color 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#ff3f6c'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#7e818c'; }}
                      >
                        <svg viewBox="0 0 24 24" style={{ width: 14, height: 14 }} fill="none" stroke="currentColor" strokeWidth={2}>
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                      <div style={{
                        position: 'absolute', bottom: 6, left: 6, display: 'flex', alignItems: 'center', gap: 3,
                        background: 'rgba(255,255,255,0.95)', borderRadius: 2, padding: '2px 5px', fontSize: '10px', fontWeight: 700,
                      }}>
                        <span style={{ color: '#14958f' }}>{sr.score}</span>
                        <svg viewBox="0 0 10 10" style={{ width: 8, height: 8 }} fill="#14958f"><path d="M5 .5l1.2 2.6 2.8.4-2 2 .5 2.8L5 7l-2.5 1.3.5-2.8-2-2 2.8-.4z" /></svg>
                      </div>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#282c3f', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{b}</p>
                      <p style={{ fontSize: '12px', color: '#7e818c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '2px 0 0 0' }}>{sn}</p>
                      <div className="pdp-rail-price">
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#282c3f' }}>Rs. {sp.price}</span>
                        {sp.old_price && sp.old_price > sp.price && (
                          <>
                            <span style={{ fontSize: '11px', color: '#7e818c', textDecoration: 'line-through' }}>Rs. {sp.old_price}</span>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: '#ff905a' }}>({d2}% OFF)</span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
      
