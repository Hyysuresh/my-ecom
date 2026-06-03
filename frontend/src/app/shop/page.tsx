'use client';
// ============================================================
// app/shop/page.tsx  —  Surmuk Storefront Catalog Shop
//
// Catalog shop page redesigned to match Myntra-style listing.
// Supports: left sidebar filters (Gender, Categories, Brands, Price),
// Breadcrumbs, product counts, URL-based state sync, search, sorting,
// and automatic mock integration for briefs/lingerie catalog seeding.
// ============================================================

import { useState, useEffect, useCallback, Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import ProductCard from '@/components/products/ProductCard';
import { fetchProducts } from '@/lib/api';
import type { Product } from '@/types';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { key: '', label: 'All Products' },
  { key: 'jewelry', label: 'Jewellery' },
  { key: 'clothing', label: 'Clothing & Lingerie' },
  { key: 'makeup', label: 'Cosmetics' },
] as const;

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Customer Rating' },
] as const;

type CatalogProduct = Product & {
  brand: string;
  subcategory: string;
  gender: string;
  rating?: number;
  reviewsCount?: number;
};

// High quality mock lingerie & clothing products to seed Myntra experience
const MOCK_PRODUCTS: CatalogProduct[] = [
  {
    id: 'm-brief-1',
    name: 'Pack of 3 Basic Briefs',
    description: 'Cotton stretch mid-rise briefs',
    price: 346,
    old_price: 1049,
    category: 'clothing' as const,
    brand: 'DressBerry',
    subcategory: 'Briefs',
    gender: 'Women',
    image: '/deals1.png',
    alt_image: '/deals2.png',
    badge: '15% OFF',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
    shades: null,
    stock: 25,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-brief-2',
    name: 'Women Pack of 2 Bikini Briefs',
    description: 'Soft cotton bikini briefs with elastic waistband',
    price: 234,
    old_price: 469,
    category: 'clothing' as const,
    brand: 'Van Heusen',
    subcategory: 'Briefs',
    gender: 'Women',
    image: '/deals2.png',
    alt_image: '/deals1.png',
    badge: '50% OFF',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    shades: null,
    stock: 12,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-brief-3',
    name: 'Women Antibacterial Boyshorts',
    description: 'Antibacterial microfiber boyshorts for daily comfort',
    price: 228,
    old_price: 269,
    category: 'clothing' as const,
    brand: 'Van Heusen',
    subcategory: 'Briefs',
    gender: 'Women',
    image: '/deals3.png',
    alt_image: '/deals4.png',
    badge: '15% OFF',
    sizes: JSON.stringify(['S', 'M', 'L']),
    shades: null,
    stock: 45,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-brief-4',
    name: 'Women Solid Boy Shorts Briefs',
    description: 'Cotton rich solid boy shorts with stay-in-place legs',
    price: 249,
    old_price: 249,
    category: 'clothing' as const,
    brand: 'Jockey',
    subcategory: 'Briefs',
    gender: 'Women',
    image: '/deals4.png',
    alt_image: '/deals3.png',
    badge: null,
    sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
    shades: null,
    stock: 50,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-brief-5',
    name: 'Women Bikini Briefs',
    description: 'Pack of 2 cotton bikini briefs with lace detailing',
    price: 219,
    old_price: 219,
    category: 'clothing' as const,
    brand: 'Jockey',
    subcategory: 'Briefs',
    gender: 'Women',
    image: '/deals1.png',
    alt_image: '/deals2.png',
    badge: 'New Launch',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L']),
    shades: null,
    stock: 8,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Bras
  {
    id: 'm-bra-1',
    name: 'T-Shirt Everyday Bra',
    description: 'Lightly padded seamless everyday bra',
    price: 499,
    old_price: 599,
    category: 'clothing' as const,
    brand: 'Jockey',
    subcategory: 'Bra',
    gender: 'Women',
    image: '/cat-lingerie.png',
    alt_image: '/cat-innerwear.png',
    badge: '15% OFF',
    sizes: JSON.stringify(['32B', '34B', '36B', '38B']),
    shades: null,
    stock: 22,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-bra-2',
    name: 'Lace Padded Bralette',
    description: 'Beautiful wire-free lace bralette for occasion wear',
    price: 399,
    old_price: 799,
    category: 'clothing' as const,
    brand: 'DressBerry',
    subcategory: 'Bra',
    gender: 'Women',
    image: '/luxe-bridesmaid.png',
    alt_image: '/luxe-resort.png',
    badge: '50% OFF',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    shades: null,
    stock: 14,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-bra-3',
    name: 'Sports Impact Workout Bra',
    description: 'High-impact support sports bra with racerback',
    price: 649,
    old_price: 999,
    category: 'clothing' as const,
    brand: 'FiveFlag',
    subcategory: 'Bra',
    gender: 'Women',
    image: '/cat-activewear.png',
    alt_image: '/cat-footwear.png',
    badge: 'Best Seller',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    shades: null,
    stock: 18,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Leggings
  {
    id: 'm-leg-1',
    name: 'Solid Cotton Ankle Leggings',
    description: 'Premium super stretch ankle leggings',
    price: 599,
    old_price: 999,
    category: 'clothing' as const,
    brand: 'Surmuk',
    subcategory: 'Leggings',
    gender: 'Women',
    image: '/cat-innerwear.png',
    alt_image: '/cat-winterwear.png',
    badge: '40% OFF',
    sizes: JSON.stringify(['Free Size', 'L', 'XL', 'XXL']),
    shades: null,
    stock: 45,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Sarees
  {
    id: 'm-saree-1',
    name: 'Banarasi Silk Saree',
    description: 'Elegant golden zari border silk saree with unstitched blouse',
    price: 4500,
    old_price: 6000,
    category: 'clothing' as const,
    brand: 'Surmuk',
    subcategory: 'Sarees',
    gender: 'Women',
    image: '/cat-saree.png',
    alt_image: '/luxe-bridesmaid.png',
    badge: 'Trending',
    sizes: JSON.stringify(['Standard']),
    shades: null,
    stock: 10,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // T-Shirts
  {
    id: 'm-tshirt-1',
    name: 'Unisex Graphic Printed T-Shirt',
    description: '100% combed cotton graphic print loose t-shirt',
    price: 272,
    old_price: 499,
    category: 'clothing' as const,
    brand: 'FiveFlag',
    subcategory: 'TShirts',
    gender: 'Boys',
    image: '/cat-westernwear.png',
    alt_image: '/cat-activewear.png',
    badge: '45% OFF',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
    shades: null,
    stock: 120,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'm-tshirt-2',
    name: 'Girls Printed Cotton Top',
    description: 'Casual printed strawberry cotton top for girls',
    price: 593,
    old_price: 799,
    category: 'clothing' as const,
    brand: 'Surmuk',
    subcategory: 'TShirts',
    gender: 'Girls',
    image: '/deals2.png',
    alt_image: '/deals1.png',
    badge: '26% OFF',
    sizes: JSON.stringify(['XS', 'S', 'M']),
    shades: null,
    stock: 15,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Underneat Brand Nipple Covers (seen in screenshot 2)
  {
    id: 'm-underneat-1',
    name: 'Reusable Lift Nipple Cover',
    description: 'Self-adhesive reusable silicone nipple covers',
    price: 649,
    old_price: 649,
    category: 'clothing' as const,
    brand: 'Underneat',
    subcategory: 'Lingerie Set',
    gender: 'Women',
    image: '/cat-innerwear.png',
    alt_image: '/cat-lingerie.png',
    badge: 'Best Seller',
    sizes: JSON.stringify(['Standard']),
    shades: null,
    stock: 35,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Kazo brand Printed Tie-Up Shrug (seen in screenshot 2)
  {
    id: 'm-kazo-1',
    name: 'Printed Tie-Up Shrug',
    description: 'Long printed overlay shrug with front tie-up',
    price: 693,
    old_price: 1990,
    category: 'clothing' as const,
    brand: 'Kazo',
    subcategory: 'Tops',
    gender: 'Women',
    image: '/luxe-resort.png',
    alt_image: '/luxe-sequin.png',
    badge: '65% OFF',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    shades: null,
    stock: 4,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  // Globus Brand Jumpsuit (seen in screenshot 2)
  {
    id: 'm-globus-1',
    name: 'Women Printed Basic Jumpsuit',
    description: 'Printed cotton full-length jumpsuit with pockets',
    price: 1079,
    old_price: 1999,
    category: 'clothing' as const,
    brand: 'Globus',
    subcategory: 'Dresses',
    gender: 'Women',
    image: '/luxe-sequin.png',
    alt_image: '/luxe-under20k.png',
    badge: '46% OFF',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    shades: null,
    stock: 3,
    is_active: 1 as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#ece7df] bg-white shadow-sm animate-pulse">
      <div className="aspect-[3/4] w-full bg-[#ede7df]" />
      <div className="space-y-2.5 p-3">
        <div className="h-3.5 w-24 rounded-full bg-neutral-200" />
        <div className="h-3 w-full rounded-full bg-neutral-200" />
        <div className="h-3 w-20 rounded-full bg-neutral-200" />
      </div>
    </div>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="col-span-full flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd6cb] bg-white px-6 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#fff0f4] text-xl">?</div>
      <h3 className="text-xl font-bold text-neutral-900">No matching styles</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
        Try removing a filter or searching a broader category. The good stuff is usually one click away.
      </p>
      <button className="mt-5 rounded-full bg-[#1f1a17] px-6 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#8b1430]" onClick={onClear}>
        Clear All Filters
      </button>
    </div>
  );
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');

  // Search input and Category URL parameter
  const category = (searchParams.get('category') ?? '') as '' | 'jewelry' | 'clothing' | 'makeup';
  const urlSearch = searchParams.get('search') ?? '';
  const urlSort = searchParams.get('sort') ?? 'recommended';

  // Read multi-select filters from URL search params
  const urlGenders = searchParams.get('gender') ?? 'All';
  const urlSubcategories = searchParams.get('subcategories') ?? '';
  const urlBrands = searchParams.get('brands') ?? '';
  const urlPrices = searchParams.get('prices') ?? '';

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  // Fetch db products
  useEffect(() => {
    setLoading(true);
    fetchProducts({ limit: 40, page: 1, category: category || undefined })
      .then((res) => {
        setDbProducts(res.data);
      })
      .catch(() => {
        toast.error('Failed to sync catalog inventory.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [category]);

  // Setup URL updates for state preservation
  const syncFiltersToURL = useCallback(
    (updates: {
      gender?: string;
      subcategories?: string;
      brands?: string;
      prices?: string;
      sort?: string;
      search?: string;
    }) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) {
          if (value) {
            params.set(key, value);
          } else {
            params.delete(key);
          }
        }
      });
      router.push(`/shop?${params.toString()}`, { scroll: false });
    },
    [searchParams, router]
  );

  // Clear all filters
  const clearAll = () => {
    setSearchInput('');
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    router.push(`/shop?${params.toString()}`, { scroll: false });
  };

  // Helper mappings for database items to subcategories for dynamic sidebar filters
  const getDbSubcategory = (name: string): string => {
    const n = name.toLowerCase();
    if (n.includes('earring') || n.includes('hoop')) return 'Earrings';
    if (n.includes('necklace') || n.includes('pearl')) return 'Necklaces';
    if (n.includes('bangle')) return 'Bangles';
    if (n.includes('ring')) return 'Rings';
    if (n.includes('kurta')) return 'Kurtas';
    if (n.includes('dress') || n.includes('slip')) return 'Dresses';
    if (n.includes('co-ord') || n.includes('blazer')) return 'Tops';
    if (n.includes('lipstick') || n.includes('liquid')) return 'Lipstick';
    if (n.includes('highlighter')) return 'Highlighter';
    if (n.includes('foundation')) return 'Foundation';
    return 'Other';
  };

  // Process and merge db products with mock products
  const mergedProducts = useMemo(() => {
    const formattedDb: CatalogProduct[] = dbProducts.map((p) => {
      const nameWords = p.name.split(' ');
      const brand = nameWords[0] || 'Surmuk';
      const subcategory = getDbSubcategory(p.name);
      return {
        ...p,
        brand,
        subcategory,
        gender: 'Women',
        rating: 4.1 + (p.id.charCodeAt(0) % 9) * 0.1,
        reviewsCount: 35 + (p.id.charCodeAt(0) % 165),
      };
    });

    return [...formattedDb, ...MOCK_PRODUCTS] satisfies CatalogProduct[];
  }, [dbProducts]);

  // Parse filters into arrays for comparison
  const selectedSubcategories = useMemo(() => (urlSubcategories ? urlSubcategories.split(',') : []), [urlSubcategories]);
  const selectedBrands = useMemo(() => (urlBrands ? urlBrands.split(',') : []), [urlBrands]);
  const selectedPrices = useMemo(() => (urlPrices ? urlPrices.split(',') : []), [urlPrices]);

  // Filtering Logic
  const filteredProducts = useMemo(() => {
    return mergedProducts
      .filter((p) => {
        // 1. Main Category filter
        if (category && p.category !== category) return false;

        // 2. Gender filter
        if (urlGenders !== 'All' && p.gender !== urlGenders) return false;

        // 3. Search query filter
        if (urlSearch) {
          const s = urlSearch.toLowerCase();
          const matchesSearch =
            p.name.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s) ||
            (p.brand && p.brand.toLowerCase().includes(s));
          if (!matchesSearch) return false;
        }

        // 4. Subcategory filter
        if (selectedSubcategories.length > 0 && (!p.subcategory || !selectedSubcategories.includes(p.subcategory))) {
          return false;
        }

        // 5. Brand filter
        if (selectedBrands.length > 0 && (!p.brand || !selectedBrands.includes(p.brand))) {
          return false;
        }

        // 6. Price Range filter
        if (selectedPrices.length > 0) {
          const matchesPrice = selectedPrices.some((range) => {
            if (range === '0-400') return p.price <= 400;
            if (range === '400-800') return p.price > 400 && p.price <= 800;
            if (range === '800-plus') return p.price > 800;
            return false;
          });
          if (!matchesPrice) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Sorting Logic
        if (urlSort === 'price_asc') return a.price - b.price;
        if (urlSort === 'price_desc') return b.price - a.price;
        if (urlSort === 'rating_desc') return (b.rating || 0) - (a.rating || 0);
        return 0; // Default: 'recommended'
      });
  }, [mergedProducts, category, urlGenders, urlSearch, selectedSubcategories, selectedBrands, selectedPrices, urlSort]);

  // Dynamic values for Categories, Brands list depending on main category
  const dynamicSubcategories = useMemo(() => {
    const list = new Set<string>();
    mergedProducts
      .filter((p) => !category || p.category === category)
      .forEach((p) => p.subcategory && list.add(p.subcategory));
    return Array.from(list).sort();
  }, [mergedProducts, category]);

  const dynamicBrands = useMemo(() => {
    const list = new Set<string>();
    mergedProducts
      .filter((p) => !category || p.category === category)
      .forEach((p) => p.brand && list.add(p.brand));
    return Array.from(list).sort();
  }, [mergedProducts, category]);

  // Handle updates for Sidebar filters
  const toggleSubcategory = (sub: string) => {
    const next = selectedSubcategories.includes(sub)
      ? selectedSubcategories.filter((x) => x !== sub)
      : [...selectedSubcategories, sub];
    syncFiltersToURL({ subcategories: next.join(',') });
  };

  const toggleBrand = (brand: string) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((x) => x !== brand)
      : [...selectedBrands, brand];
    syncFiltersToURL({ brands: next.join(',') });
  };

  const togglePrice = (range: string) => {
    const next = selectedPrices.includes(range)
      ? selectedPrices.filter((x) => x !== range)
      : [...selectedPrices, range];
    syncFiltersToURL({ prices: next.join(',') });
  };

  const handleSearchSubmit = () => {
    syncFiltersToURL({ search: searchInput });
  };

  // Format category titles for Myntra style heading
  const getCategoryTitle = () => {
    if (category === 'clothing') {
      if (selectedSubcategories.includes('Briefs') || selectedSubcategories.includes('Bra')) {
        return 'Lingerie And Loungewear';
      }
      return 'Clothing & Apparels';
    }
    if (category === 'jewelry') return 'Jewellery Collection';
    if (category === 'makeup') return 'Cosmetics & Beauty';
    return 'All Boutique Catalog';
  };

  const activeFilterCount =
    selectedSubcategories.length +
    selectedBrands.length +
    selectedPrices.length +
    (urlSearch ? 1 : 0) +
    (urlGenders !== 'All' ? 1 : 0);

  const priceRanges = [
    { label: 'Under Rs. 400', key: '0-400' },
    { label: 'Rs. 400 to Rs. 800', key: '400-800' },
    { label: 'Rs. 800 and above', key: '800-plus' },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans" style={{ paddingTop: '82px' }}>
      <main className="mx-auto max-w-[1500px] px-4 pb-14 md:px-8">
        <section className="border-b border-neutral-200 bg-white py-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-neutral-500">
              <Link href="/" className="hover:text-neutral-900">Home</Link>
              <span>/</span>
              <span className="capitalize text-neutral-700">{category || 'All Categories'}</span>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-[22px] font-extrabold uppercase tracking-wide text-neutral-950 md:text-[26px]">
                  {getCategoryTitle()}
                </h1>
                <p className="mt-1 text-sm text-neutral-500">
                  {filteredProducts.length} items across women&apos;s fashion, jewellery, beauty, and lingerie.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  ['Curated', `${filteredProducts.length} styles`],
                  ['Dispatch', '24-48 hrs'],
                  ['Returns', '30 days'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border border-neutral-200 bg-[#fbf7f4] px-3 py-2">
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-400">{label}</p>
                    <p className="mt-0.5 font-extrabold text-neutral-900">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="border-b border-neutral-200 bg-white py-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (c.key) {
                    params.set('category', c.key);
                  } else {
                    params.delete('category');
                  }
                  params.delete('subcategories');
                  params.delete('brands');
                  params.delete('prices');
                  router.push(`/shop?${params.toString()}`, { scroll: false });
                }}
                className={`rounded-md border px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer ${
                  category === c.key
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-500'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

      <div className="sticky top-[70px] z-30 flex items-center justify-between border-b border-neutral-200 bg-white px-0 py-3">
        
        {/* FILTERS Sidebar header */}
        <div className="hidden w-56 md:flex justify-between items-center pr-5">
          <span className="text-[12px] font-extrabold text-neutral-900 tracking-widest">FILTERS</span>
          {(urlSearch || urlSubcategories || urlBrands || urlPrices || urlGenders !== 'All') && (
            <button onClick={clearAll} className="text-[10px] font-extrabold text-[#e40046] hover:underline cursor-pointer transition-all">
              CLEAR {activeFilterCount}
            </button>
          )}
        </div>

        {/* Middle Quick Dropdowns (Myntra layout) and Right Sort Selector */}
        <div className="flex-1 flex flex-wrap md:flex-nowrap justify-between items-center gap-3 w-full pl-0 md:pl-5 border-l-0 md:border-l border-neutral-200">
          
          {/* Quick Mock Filter Dropdowns */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-neutral-500 font-medium select-none">
            {['Country of Origin', 'Bundles', 'Fabrics', 'Features', 'Multipack Set'].map((drop) => (
              <div key={drop} className="flex items-center gap-1.5 cursor-pointer hover:text-black py-1.5 px-2 transition-all">
                <span>{drop}</span>
                <span className="text-[7px]">▼</span>
              </div>
            ))}
          </div>

          {/* Search box and Sort dropdown */}
          <div className="flex items-center gap-3 w-full md:w-auto ml-auto justify-end">
            
            {/* Search Input Box */}
            <div className="relative flex items-center w-full sm:w-72">
              <input
                type="text"
                placeholder="Search products…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                className="w-full rounded-md border border-neutral-200 bg-white py-2 pl-3 pr-9 text-xs outline-none transition focus:border-neutral-700"
              />
              <button
                onClick={handleSearchSubmit}
                className="absolute right-2.5 text-xs text-neutral-400 hover:text-neutral-700 p-1.5 cursor-pointer"
              >
                🔍
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="relative shrink-0">
              <select
                value={urlSort}
                onChange={(e) => syncFiltersToURL({ sort: e.target.value })}
                className="cursor-pointer appearance-none rounded-md border border-neutral-200 bg-white py-2 px-3 pr-8 text-xs font-semibold outline-none transition hover:border-neutral-700"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort by: {opt.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[7px] text-neutral-500">
                ▼
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* 4. Active Pills Row */}
      {(urlSearch || selectedSubcategories.length > 0 || selectedBrands.length > 0 || selectedPrices.length > 0 || urlGenders !== 'All') && (
        <div className="my-3 flex flex-wrap gap-2 items-center text-xs text-neutral-600">
          <span className="font-bold uppercase tracking-wider text-[10px] text-neutral-400">Active filters</span>
          
          {/* Gender pill */}
          {urlGenders !== 'All' && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-neutral-50 border border-neutral-200 rounded-full font-medium text-neutral-800">
              {urlGenders}
              <button onClick={() => syncFiltersToURL({ gender: 'All' })} className="text-[14px] text-neutral-400 hover:text-neutral-700 leading-none pl-1 cursor-pointer">x</button>
            </span>
          )}

          {/* Subcategories pills */}
          {selectedSubcategories.map((sub) => (
            <span key={sub} className="inline-flex items-center gap-1 px-3 py-1 bg-neutral-50 border border-neutral-200 rounded-full font-medium text-neutral-800">
              {sub}
              <button onClick={() => toggleSubcategory(sub)} className="text-[14px] text-neutral-400 hover:text-neutral-700 leading-none pl-1 cursor-pointer">x</button>
            </span>
          ))}

          {/* Brands pills */}
          {selectedBrands.map((brand) => (
            <span key={brand} className="inline-flex items-center gap-1 px-3 py-1 bg-neutral-50 border border-neutral-200 rounded-full font-medium text-neutral-800">
              {brand}
              <button onClick={() => toggleBrand(brand)} className="text-[14px] text-neutral-400 hover:text-neutral-700 leading-none pl-1 cursor-pointer">x</button>
            </span>
          ))}

          {/* Price range pills */}
          {selectedPrices.map((range) => {
            const label = range === '0-400' ? 'Under Rs. 400' : range === '400-800' ? 'Rs. 400 to Rs. 800' : 'Rs. 800 and above';
            return (
              <span key={range} className="inline-flex items-center gap-1 px-3 py-1 bg-neutral-50 border border-neutral-200 rounded-full font-medium text-neutral-800">
                {label}
                <button onClick={() => togglePrice(range)} className="text-[14px] text-neutral-400 hover:text-neutral-700 leading-none pl-1 cursor-pointer">x</button>
              </span>
            );
          })}

          {/* Search query pill */}
          {urlSearch && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-neutral-50 border border-neutral-200 rounded-full font-medium text-neutral-800">
              &quot;{urlSearch}&quot;
              <button onClick={() => syncFiltersToURL({ search: '' })} className="text-[14px] text-neutral-400 hover:text-neutral-700 leading-none pl-1 cursor-pointer">x</button>
            </span>
          )}

          {/* Reset Filters button */}
          <button onClick={clearAll} className="text-[11px] text-[#8b1430] font-extrabold hover:underline ml-2 cursor-pointer">
            Reset Filters
          </button>
        </div>
      )}

      {/* 5. Main Split Grid (Sidebar + Product list) */}
      <div className="flex items-start gap-5 pt-4">
        
        {/* Left Filters Sidebar */}
        <aside className="sticky top-[126px] hidden max-h-[calc(100vh-140px)] w-56 shrink-0 select-none overflow-y-auto border-r border-neutral-200 bg-white pr-4 md:block">
          
          {/* Gender Filter Segment */}
          <div className="pb-4 border-b border-neutral-200">
            <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-widest pb-2">Gender</h3>
            <div className="space-y-1.5">
              {['All', 'Men', 'Women', 'Boys', 'Girls'].map((g) => (
                <label key={g} className="flex items-center gap-2.5 px-1 py-0.5 text-sm text-neutral-600 cursor-pointer font-medium hover:text-black transition-all">
                  <input
                    type="radio"
                    name="gender"
                    checked={urlGenders === g}
                    onChange={() => syncFiltersToURL({ gender: g })}
                    className="w-4 h-4 accent-[#e40046]"
                  />
                  <span>{g}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Categories Filter Segment */}
          {dynamicSubcategories.length > 0 && (
            <div className="py-4 border-b border-neutral-200">
              <div className="flex justify-between items-center pb-2">
                <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-widest">Categories</h3>
                <span className="text-[10px] text-neutral-400 font-semibold">Search</span>
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto scrollbar-thin">
                {dynamicSubcategories.map((sub) => (
                  <label key={sub} className="flex items-center gap-2.5 px-1 py-0.5 text-sm text-neutral-600 cursor-pointer font-medium hover:text-black transition-all">
                    <input
                      type="checkbox"
                      checked={selectedSubcategories.includes(sub)}
                      onChange={() => toggleSubcategory(sub)}
                      className="w-4 h-4 accent-[#e40046]"
                    />
                    <span>{sub}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Brands Filter Segment */}
          {dynamicBrands.length > 0 && (
            <div className="py-4 border-b border-neutral-200">
              <div className="flex justify-between items-center pb-2">
                <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-widest">Brands</h3>
                <span className="text-[10px] text-neutral-400 font-semibold">Search</span>
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto scrollbar-thin">
                {dynamicBrands.map((brand) => (
                  <label key={brand} className="flex items-center gap-2.5 px-1 py-0.5 text-sm text-neutral-600 cursor-pointer font-medium hover:text-black transition-all">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="w-4 h-4 accent-[#e40046]"
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price Range Filter Segment */}
          <div className="py-4">
            <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-widest pb-2">Price</h3>
            <div className="space-y-1.5">
              {priceRanges.map((range) => (
                <label key={range.key} className="flex items-center gap-2.5 px-1 py-0.5 text-sm text-neutral-600 cursor-pointer font-medium hover:text-black transition-all">
                  <input
                    type="checkbox"
                    checked={selectedPrices.includes(range.key)}
                    onChange={() => togglePrice(range.key)}
                    className="w-4 h-4 accent-[#e40046]"
                  />
                  <span>{range.label}</span>
                </label>
              ))}
            </div>
          </div>

        </aside>

        {/* Right Main Product Panel Grid */}
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex items-center justify-between border-b border-neutral-200 bg-white pb-2 text-xs text-neutral-500">
            <span><b className="text-neutral-900">{filteredProducts.length}</b> styles found</span>
            <span className="hidden sm:inline">Premium images, verified stock, quick add</span>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
            ) : filteredProducts.length === 0 ? (
              <EmptyState onClear={clearAll} />
            ) : (
              filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>

        </div>

      </div>

      </main>
    </div>
  );
}

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-white">
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 bg-white">
            <div className="w-8 h-8 rounded-full border-2 border-transparent border-t-[#FF3F6C] animate-spin" />
            <p className="text-xs text-neutral-500 font-bold tracking-widest uppercase">Syncing Boutique Catalog…</p>
          </div>
        }
      >
        <ShopContent />
      </Suspense>
    </div>
  );
}
