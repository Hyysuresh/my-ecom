'use client';
// ============================================================
// components/products/ProductCard.tsx  —  Surmuk Storefront
//
// Myntra/Ajio-style product card: generous text spacing,
// clean brand+name hierarchy, savings callout, hover effects.
// ============================================================

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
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

export default function ProductCard({ product }: Props) {
  const [activeImage, setActiveImage] = useState<string>(product.image);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const { addItem, openCart } = useCartStore();
  const { openTryOn } = useTryOnStore();
  const { openQuickView } = useQuickViewStore();

  const nameWords = product.name.split(' ');
  const brandName = product.brand || nameWords[0] || 'Surmuk';
  const productSubName = product.brand
    ? product.name
    : nameWords.slice(1).join(' ') || product.name;

  const sizes = product.sizes ? (JSON.parse(product.sizes) as string[]) : [];
  const shades = product.shades ? (JSON.parse(product.shades) as Shade[]) : [];

  useEffect(() => {
    setActiveImage(product.image);
  }, [product]);

  const effectiveSelected =
    selectedOption || (sizes[0] ?? shades[0]?.name ?? 'Standard');

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, effectiveSelected);
    openCart();
    toast.success(`${product.name} added to cart!`);
  };

  const discount = product.old_price
    ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
    : 0;

  const fallbackRating = getRating(product.id);
  const ratingScore = product.rating?.toFixed(1) ?? fallbackRating.score;
  const ratingCount = product.reviewsCount ?? fallbackRating.count;

  return (
    <article
      className="product-card group relative flex flex-col bg-white cursor-pointer"
      onClick={() => openQuickView(product)}
    >
      {/* ── IMAGE BLOCK ──────────────────────────────────── */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f5f5f6]">

        {/* Wishlist heart — top right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsWishlisted((v) => !v);
          }}
          className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md transition-transform active:scale-90"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill={isWishlisted ? '#FF3F6C' : 'none'}
            stroke={isWishlisted ? '#FF3F6C' : '#94a3b8'}
            strokeWidth={2}
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {/* Badge — top left */}
        {product.badge && (
          <div className="absolute top-2.5 left-0 z-10">
            <span className="bg-[#FF3F6C] text-white text-[0.6rem] font-bold tracking-wide px-2.5 py-1 shadow-sm">
              {product.badge}
            </span>
          </div>
        )}

        {/* Product image */}
        <Image
          src={activeImage}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          unoptimized
          onMouseEnter={() => product.alt_image && setActiveImage(product.alt_image)}
          onMouseLeave={() => setActiveImage(product.image)}
        />

        {/* Rating pill — bottom left */}
        <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 rounded bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-800 shadow backdrop-blur-sm select-none">
          <span className="text-[#008c5f]">★</span>
          <span>{ratingScore}</span>
          <span className="text-neutral-300">|</span>
          <span className="font-normal text-neutral-500">
            {ratingCount >= 1000
              ? `${(ratingCount / 1000).toFixed(1)}k`
              : ratingCount}
          </span>
        </div>

        {/* Stock warning */}
        {product.stock > 0 && product.stock <= 5 && (
          <div className="absolute bottom-2.5 right-2.5 z-10 bg-[#ff905a] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow">
            Only {product.stock} left!
          </div>
        )}

        {/* Hover Action Panel */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full flex flex-col gap-1.5 bg-white/95 px-3 py-2.5 shadow-[0_-8px_20px_rgba(0,0,0,0.1)] backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openQuickView(product);
            }}
            className="w-full rounded border border-neutral-200 bg-white py-2 text-[11px] font-bold text-neutral-800 transition hover:bg-[#FF3F6C] hover:border-[#FF3F6C] hover:text-white"
          >
            QUICK VIEW
          </button>
          {(product.category === 'clothing' || product.category === 'jewelry') && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openTryOn(product);
              }}
              className="w-full rounded border border-neutral-200 bg-white py-2 text-[11px] font-bold text-neutral-800 transition hover:bg-neutral-900 hover:border-neutral-900 hover:text-white"
            >
              TRY ON MIRROR
            </button>
          )}
        </div>
      </div>

      {/* ── TEXT / DETAILS BLOCK ─────────────────────────── */}
      {/* Myntra-style: generous padding, clear hierarchy */}
      <div className="flex flex-col gap-0 px-0 pt-3 pb-1">

        {/* Brand — bold, dark */}
        <p className="truncate text-[13px] font-bold leading-snug text-neutral-900 tracking-tight">
          {brandName}
        </p>

        {/* Product name — lighter, secondary */}
        <p className="mt-0.5 truncate text-[12px] font-normal leading-relaxed text-neutral-500">
          {productSubName}
        </p>

        {/* Shade swatches for makeup */}
        {shades.length > 0 && (
          <div
            className="mt-2 flex flex-wrap gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {shades.slice(0, 5).map((shade) => (
              <button
                key={shade.name}
                title={shade.name}
                onClick={() => {
                  setSelectedOption(shade.name);
                  if (product.alt_image) setActiveImage(product.alt_image);
                }}
                className="h-4 w-4 rounded-full border border-black/10 transition-all"
                style={{
                  background: shade.hex,
                  outline:
                    effectiveSelected === shade.name
                      ? '2px solid #FF3F6C'
                      : 'none',
                  outlineOffset: '2px',
                }}
              />
            ))}
          </div>
        )}

        {/* Price row */}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[14px] font-extrabold text-neutral-950">
            {formatINR(product.price)}
          </span>
          {product.old_price && product.old_price > product.price && (
            <>
              <span className="text-[12px] font-normal text-neutral-400 line-through">
                {formatINR(product.old_price)}
              </span>
              <span className="text-[12px] font-bold text-[#FF905A]">
                ({discount}% OFF)
              </span>
            </>
          )}
        </div>

        {/* Size pills + Add button on hover */}
        <div className="mt-2 hidden group-hover:flex items-center justify-between gap-2 animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          {sizes.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {sizes.slice(0, 4).map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedOption(size)}
                  className={`rounded border px-2 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                    effectiveSelected === size
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-[10px] text-neutral-400 font-medium">One Size</span>
          )}

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="shrink-0 rounded bg-[#FF3F6C] px-3 py-1.5 text-[10px] font-extrabold text-white shadow transition hover:bg-[#e03060] disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {product.stock === 0 ? 'SOLD OUT' : 'ADD BAG'}
          </button>
        </div>

      </div>
    </article>
  );
}