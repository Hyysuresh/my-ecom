'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import type { Product, Shade } from '@/types';
import { useCartStore } from '@/store/cart';
import { useTryOnStore } from '@/store/tryon';
import { useQuickViewStore } from '@/store/quickview';

interface Props {
  product: Product & {
    brand?: string;
    subcategory?: string;
    gender?: string;
    rating?: number;
    reviewsCount?: number;
  };
}

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

function getRating(id: string) {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return {
    score: (4.1 + (sum % 9) * 0.1).toFixed(1),
    count: 35 + (sum % 165),
  };
}

function parseJsonArray<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

export default function ProductCard({ product }: Props) {
  const router = useRouter();
  const { addItem, openCart } = useCartStore();
  const { openTryOn } = useTryOnStore();
  const { openQuickView } = useQuickViewStore();
  const [activeImage, setActiveImage] = useState(product.image);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');

  const words = product.name.split(' ');
  const brandName = product.brand || words[0] || 'Surmuk';
  const productName = product.brand ? product.name : words.slice(1).join(' ') || product.name;
  const sizes = parseJsonArray<string>(product.sizes);
  const shades = parseJsonArray<Shade>(product.shades);
  const galleryImages = parseJsonArray<string>(product.gallery_images);
  const hoverImage = galleryImages[1] || product.alt_image;
  const effectiveSelected = selectedOption || sizes[0] || shades[0]?.name || 'Standard';
  const discount = product.old_price && product.old_price > product.price
    ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
    : 0;
  const fallbackRating = getRating(product.id);
  const ratingScore = product.rating?.toFixed(1) ?? fallbackRating.score;
  const ratingCount = product.reviewsCount ?? fallbackRating.count;

  useEffect(() => {
    setActiveImage(product.image);
    setSelectedOption('');
  }, [product]);

  const goToProduct = () => router.push(`/product/${product.id}`);

  const addToCart = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    addItem(product, effectiveSelected);
    openCart();
    toast.success(`${product.name} added to cart`);
  };

  return (
    <article
      className="product-card soft-card group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-md bg-white animate-fade-in-up"
      onClick={goToProduct}
    >
      <div
        className="relative aspect-[3/4] overflow-hidden bg-[#f5f5f6]"
        onMouseEnter={() => hoverImage && setActiveImage(hoverImage)}
        onMouseLeave={() => setActiveImage(product.image)}
      >
        <Image
          src={activeImage}
          alt={`${brandName} ${productName} ${product.category} product on Surmuk`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          unoptimized
        />

        <div className="absolute left-2 top-2 z-10 flex max-w-[72%] flex-col items-start gap-1">
          {product.badge && (
            <span className="rounded-sm bg-[#ff3f6c] px-2 py-1 text-[10px] font-black leading-none text-white shadow-sm">
              {product.badge}
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-sm bg-white/95 px-1.5 py-1 text-[10px] font-black leading-none text-[#03a685] shadow-sm">
            <span className="text-[11px]">★</span>
            Trending
          </span>
        </div>

        <div className="absolute right-2 top-2 z-20 grid gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setIsWishlisted((value) => !value);
            }}
            className="pressable grid h-8 w-8 place-items-center rounded-full bg-white/95 text-[#64748b] shadow-md hover:text-[#ff3f6c]"
            aria-label="Add to wishlist"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill={isWishlisted ? '#ff3f6c' : 'none'} stroke="currentColor" strokeWidth={2}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l7.78-8.84a5.5 5.5 0 0 0 1.06-7.78z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              openQuickView(product);
            }}
            className="pressable grid h-8 w-8 place-items-center rounded-full bg-white/95 text-[#64748b] shadow-md hover:text-[#ff3f6c]"
            aria-label="Quick view"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </div>

        <div className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded-sm bg-white/95 px-2 py-1 text-[10px] font-black text-[#1f2937] shadow-sm">
          <span className="text-[#008c5f]">★</span>
          <span>{ratingScore}</span>
          <span className="font-semibold text-[#cbd5e1]">|</span>
          <span className="font-semibold text-[#64748b]">
            {ratingCount >= 1000 ? `${(ratingCount / 1000).toFixed(1)}k` : ratingCount}
          </span>
        </div>

        <div className="absolute inset-x-2 bottom-2 z-20 hidden translate-y-2 gap-2 opacity-0 transition-all duration-300 group-hover:flex group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              openQuickView(product);
            }}
            className="pressable h-9 flex-1 rounded bg-white text-[11px] font-black text-[#1f2937] shadow-md hover:bg-[#ff3f6c] hover:text-white"
          >
            QUICK VIEW
          </button>
          {(product.category === 'clothing' || product.category === 'jewelry') && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openTryOn(product);
              }}
              className="pressable h-9 flex-1 rounded bg-[#1f2937] text-[11px] font-black text-white shadow-md hover:bg-black"
            >
              TRY ON
            </button>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-2.5 py-3 sm:px-3">
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-black leading-tight text-[#1f1a17] sm:text-sm">{brandName}</h3>
          <p className="mt-1 line-clamp-2 min-h-[34px] text-[12px] leading-[17px] text-[#6b7280]">{productName}</p>
        </div>

        {shades.length > 0 && (
          <div className="mt-2 flex gap-1.5" onClick={(event) => event.stopPropagation()}>
            {shades.slice(0, 5).map((shade) => (
              <button
                key={shade.name}
                type="button"
                title={shade.name}
                onClick={() => {
                  setSelectedOption(shade.name);
                  if (hoverImage) setActiveImage(hoverImage);
                }}
                className="h-4 w-4 rounded-full border border-black/10"
                style={{
                  background: shade.hex,
                  outline: effectiveSelected === shade.name ? '2px solid #ff3f6c' : 'none',
                  outlineOffset: 2,
                }}
              />
            ))}
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-[13px] font-black text-[#111827] sm:text-sm">{formatINR(product.price)}</span>
          {product.old_price && product.old_price > product.price && (
            <>
              <span className="text-[11px] font-semibold text-[#9ca3af] line-through">{formatINR(product.old_price)}</span>
              <span className="text-[11px] font-black text-[#ff905a]">({discount}% OFF)</span>
            </>
          )}
        </div>

        <p className="mt-1 text-[11px] font-bold text-[#03a685]">Free Delivery</p>

        <div
          className="mt-2 flex items-center justify-between gap-2 border-t border-[#f1ece6] pt-2"
          onClick={(event) => event.stopPropagation()}
        >
          {sizes.length > 0 ? (
            <select
              value={effectiveSelected}
              onChange={(event) => setSelectedOption(event.target.value)}
              className="h-8 min-w-0 flex-1 rounded border border-[#e5e7eb] bg-white px-2 text-[11px] font-bold text-[#374151] outline-none"
              aria-label="Select size"
            >
              {sizes.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          ) : (
            <span className="min-w-0 flex-1 truncate rounded border border-[#e5e7eb] bg-white px-2 py-2 text-[11px] font-bold text-[#374151]">
              {effectiveSelected}
            </span>
          )}

          <button
            type="button"
            onClick={addToCart}
            disabled={product.stock === 0}
            className="pressable h-8 shrink-0 rounded bg-[#ff3f6c] px-2.5 text-[10px] font-black text-white shadow-sm hover:bg-[#e03060] disabled:cursor-not-allowed disabled:bg-[#d1d5db] sm:px-3"
          >
            {product.stock === 0 ? 'SOLD' : 'ADD BAG'}
          </button>
        </div>
      </div>
    </article>
  );
}
