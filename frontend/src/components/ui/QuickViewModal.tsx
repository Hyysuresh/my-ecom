'use client';
// ============================================================
// components/ui/QuickViewModal.tsx  —  Surmuk Storefront
//
// Editorial Luxury Quick View Modal overlay.
// ============================================================

import { useState, useEffect } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useQuickViewStore } from '@/store/quickview';
import { useCartStore } from '@/store/cart';
import { useTryOnStore } from '@/store/tryon';
import type { Shade } from '@/types';

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function parseJsonArray<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

export default function QuickViewModal() {
  const { isOpen, product, closeQuickView } = useQuickViewStore();
  const { addItem, openCart } = useCartStore();
  const { openTryOn } = useTryOnStore();

  const [selectedOption, setSelectedOption] = useState<string>('');
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  // Set default options and image when product changes
  useEffect(() => {
    if (product) {
      const sizes = parseJsonArray<string>(product.sizes);
      const shades = parseJsonArray<Shade>(product.shades);
      
      const defaultOpt = sizes[0] ?? shades[0]?.name ?? 'Standard';
      setSelectedOption(defaultOpt);
      setActiveImage(product.image);
      setQuantity(1);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const sizes = parseJsonArray<string>(product.sizes);
  const shades = parseJsonArray<Shade>(product.shades);
  
  const discount = product.old_price
    ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
    : 0;

  const handleAddToCart = () => {
    addItem(product, selectedOption, quantity);
    closeQuickView();
    openCart();
    toast.success(`${product.name} added to cart!`);
  };

  const handleTryOn = () => {
    closeQuickView();
    openTryOn(product);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fade-in">
      {/* Modal Card */}
      <div className="relative w-full max-w-4xl bg-[#FAF9F6] border border-[#EAE4DC] shadow-2xl flex flex-col md:flex-row overflow-hidden animate-scale-in max-h-[90vh] md:max-h-none overflow-y-auto md:overflow-visible">
        
        {/* Close Button */}
        <button
          onClick={closeQuickView}
          className="absolute top-4 right-4 z-10 p-2 text-neutral-500 hover:text-neutral-900 transition-colors"
          aria-label="Close modal"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Left Side: Images */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col gap-4 border-r border-[#EAE4DC]">
          <div className="relative aspect-[4/5] bg-white border border-[#EAE4DC] overflow-hidden">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 400px"
              priority
              unoptimized
            />
            
            {product.badge && (
              <span className="absolute top-4 left-4 bg-[var(--burgundy)] text-white text-[0.62rem] tracking-widest uppercase font-bold px-3 py-1">
                {product.badge}
              </span>
            )}

            {discount > 0 && (
              <span className="absolute top-4 right-4 bg-[#FFF0F2] text-[var(--burgundy)] border border-[#E8C5C8] text-[0.62rem] tracking-widest uppercase font-bold px-2 py-0.5">
                −{discount}%
              </span>
            )}
          </div>

          {/* Alternative Image thumbnails */}
          {product.alt_image && (
            <div className="flex gap-2">
              <button
                onClick={() => setActiveImage(product.image)}
                className={`relative w-16 h-20 border transition-all ${
                  activeImage === product.image ? 'border-[var(--burgundy)]' : 'border-[#EAE4DC] hover:border-[#9A938B]'
                }`}
              >
                <Image src={product.image} alt={product.name} fill className="object-cover" unoptimized />
              </button>
              <button
                onClick={() => setActiveImage(product.alt_image)}
                className={`relative w-16 h-20 border transition-all ${
                  activeImage === product.alt_image ? 'border-[var(--burgundy)]' : 'border-[#EAE4DC] hover:border-[#9A938B]'
                }`}
              >
                <Image src={product.alt_image} alt={`${product.name} alternate`} fill className="object-cover" unoptimized />
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Product Details */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-center text-left">
          <span className="text-[0.62rem] tracking-[0.25em] font-bold text-[var(--gold-dark)] uppercase mb-2 block">
            {product.category}
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#1E1B18] mb-3 leading-snug">
            {product.name}
          </h2>

          {/* Price panel */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-xl font-semibold text-[#1E1B18]">
              {formatINR(product.price)}
            </span>
            {product.old_price && (
              <span className="text-sm line-through text-[#A59E96]">
                {formatINR(product.old_price)}
              </span>
            )}
          </div>

          <div className="border-t border-[#EAE4DC] pt-5 mt-2 space-y-5">
            <p className="text-xs text-[#706860] leading-relaxed">
              {product.description}
            </p>

            {/* Shades Option Grid */}
            {shades.length > 0 && (
              <div className="space-y-2">
                <span className="text-[0.62rem] tracking-wider uppercase font-semibold text-[#706860]">
                  Select Shade: <span className="text-[#1E1B18] font-bold">{selectedOption}</span>
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {shades.map((shade) => (
                    <button
                      key={shade.name}
                      title={shade.name}
                      onClick={() => setSelectedOption(shade.name)}
                      className="w-7 h-7 rounded-full border border-black/10 transition-all"
                      style={{
                        background: shade.hex,
                        outline: selectedOption === shade.name ? '1px solid var(--burgundy)' : '1px solid transparent',
                        outlineOffset: '2px',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes Option Pills */}
            {sizes.length > 0 && (
              <div className="space-y-2">
                <span className="text-[0.62rem] tracking-wider uppercase font-semibold text-[#706860]">
                  Select Size: <span className="text-[#1E1B18] font-bold">{selectedOption}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedOption(size)}
                      className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-all ${
                        selectedOption === size
                          ? 'bg-[var(--burgundy)] text-white border-[var(--burgundy)]'
                          : 'bg-white text-[#706860] border-[#EAE4DC] hover:border-black'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="space-y-2">
              <span className="text-[0.62rem] tracking-wider uppercase font-semibold text-[#706860] block">
                Quantity:
              </span>
              <div className="inline-flex items-center border border-[#EAE4DC] bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 hover:bg-[#F5F2EB] text-xs font-bold transition-all"
                >
                  −
                </button>
                <span className="px-4 text-xs font-bold text-neutral-800">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1.5 hover:bg-[#F5F2EB] text-xs font-bold transition-all"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTA Action Panel */}
            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="btn-burgundy w-full font-bold py-3 text-center flex items-center justify-center gap-2"
                style={product.stock === 0 ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Shopping Bag'}
              </button>

              {(product.category === 'clothing' || product.category === 'jewelry') && (
                <button
                  onClick={handleTryOn}
                  className="btn-outline-gold w-full sm:w-auto font-bold bg-white text-center flex items-center justify-center gap-1.5"
                >
                  📷 Virtual Try-On
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
