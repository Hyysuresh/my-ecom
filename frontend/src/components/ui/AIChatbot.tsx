'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/store/cart';
import { fetchProducts } from '@/lib/api';
import type { Product, Shade } from '@/types';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  products?: Product[];
}

const PRESETS = [
  { label: 'New Arrivals', query: 'aaj naye product kya upload hue hain?' },
  { label: 'Kurta', query: 'new kurta dikhao' },
  { label: 'Under Rs. 1000', query: '1000 ke under products dikhao' },
  { label: 'COD/Return', query: 'cod aur return policy kya hai?' },
];

const HINGLISH_SYNONYMS: Record<string, string[]> = {
  clothing: ['kurta', 'kurti', 'dress', 'lehenga', 'saree', 'suit', 'top', 'shirt', 'tshirt', 't-shirt', 'jeans', 'cloth', 'clothes', 'kapde', 'outfit', 'wear', 'dupatta', 'anarkali'],
  jewelry: ['jewellery', 'jewelry', 'gold', 'earring', 'necklace', 'bangle', 'ring', 'bracelet', 'payal', 'anklet', 'jhumka', 'chain'],
  makeup: ['makeup', 'cosmetic', 'lipstick', 'lip', 'foundation', 'highlighter', 'shade', 'beauty', 'kajol', 'kajal', 'liner'],
  newness: ['new', 'latest', 'naya', 'nayi', 'aaj', 'today', 'upload', 'uploaded', 'arrival', 'arrivals', 'abhi'],
  shipping: ['shipping', 'delivery', 'deliver', 'kab', 'kitna time', 'pincode', 'pin code', 'free shipping', 'ship'],
  return: ['return', 'exchange', 'replace', 'refund', 'wapas', 'badal', 'damage', 'damaged'],
  cod: ['cod', 'cash on delivery', 'cash', 'pay on delivery'],
  size: ['size', 'fit', 'measurement', 'xl', 'xxl', 'small', 'medium', 'large', 's size', 'm size', 'l size'],
  price: ['price', 'rate', 'budget', 'under', 'below', 'kam', 'sasta', 'cheap', 'discount', 'offer', 'sale'],
  order: ['order', 'track', 'tracking', 'cancel', 'invoice', 'bill', 'status'],
  contact: ['contact', 'phone', 'mobile', 'email', 'mail', 'support', 'help', 'address'],
};

function parseJsonArray<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function includesAny(query: string, terms: string[]): boolean {
  return terms.some((term) => query.includes(term));
}

function extractBudget(query: string): number | null {
  const match = query.match(/(?:under|below|andar|niche|less than|upto|up to|rs\.?|₹)?\s*(\d{3,6})/i);
  return match ? Number(match[1]) : null;
}

function sortNewest(products: Product[]): Product[] {
  return [...products].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

function searchProducts(query: string, inventory: Product[]): Product[] {
  const budget = extractBudget(query);
  const wantsClothing = includesAny(query, HINGLISH_SYNONYMS.clothing);
  const wantsJewelry = includesAny(query, HINGLISH_SYNONYMS.jewelry);
  const wantsMakeup = includesAny(query, HINGLISH_SYNONYMS.makeup);
  const wantsNew = includesAny(query, HINGLISH_SYNONYMS.newness);
  const words = query.split(/\s+/).filter((word) => word.length > 2 && !['hai', 'hain', 'dikhao', 'show', 'mujhe', 'kya', 'ke', 'ka', 'ki', 'me', 'mein'].includes(word));

  let products = [...inventory];
  if (wantsClothing) products = products.filter((p) => p.category === 'clothing');
  if (wantsJewelry) products = products.filter((p) => p.category === 'jewelry');
  if (wantsMakeup) products = products.filter((p) => p.category === 'makeup');
  if (budget) products = products.filter((p) => p.price <= budget);

  const keywordMatches = products.filter((p) => {
    const haystack = `${p.name} ${p.description} ${p.badge ?? ''}`.toLowerCase();
    return words.some((word) => haystack.includes(word));
  });

  const result = keywordMatches.length > 0 ? keywordMatches : products;
  return wantsNew ? sortNewest(result) : result;
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Namaste. I can help you find jewellery, outfits, beauty shades, delivery info, or a quick gifting pick. What are you shopping for today?',
    },
  ]);
  const [typing, setTyping] = useState(false);
  const [inventory, setInventory] = useState<Product[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addItem, openCart } = useCartStore();

  useEffect(() => {
    fetchProducts({ limit: 100 })
      .then((res) => setInventory(res.data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSendMessage = (text: string) => {
    const cleanText = text.trim();
    if (!cleanText || typing) return;

    setMessages((prev) => [...prev, { id: String(Date.now()), sender: 'user', text: cleanText }]);
    setInput('');
    setTyping(true);

    window.setTimeout(() => {
      const query = cleanText.toLowerCase();
      let reply = '';
      let matchedItems: Product[] = [];

      if (includesAny(query, HINGLISH_SYNONYMS.cod)) {
        reply = 'COD availability pincode aur order value par depend karti hai. Checkout page par address/pincode add karne ke baad available payment options dikhenge. Online payment aur UPI generally fastest confirmation dete hain.';
      } else if (includesAny(query, HINGLISH_SYNONYMS.return)) {
        reply = 'Return/exchange ke liye product unused, tag/packaging ke saath hona chahiye. Damaged ya wrong item mile to delivery ke baad jaldi support ko photo ke saath contact karein. Beauty products hygiene reason se return restricted ho sakte hain.';
      } else if (includesAny(query, HINGLISH_SYNONYMS.shipping)) {
        reply = 'Delivery usually 5-7 business days mein hoti hai. Rs. 999 se upar free shipping milti hai. Exact delivery checkout par pincode enter karne ke baad confirm hogi.';
      } else if (includesAny(query, HINGLISH_SYNONYMS.order)) {
        reply = 'Order place hone ke baad status Profile > Orders mein dikhega. Cancel/track/invoice ke liye order ID ready rakhein. Agar payment cut ho gaya aur order show nahi ho raha, support ko transaction reference bhejein.';
      } else if (includesAny(query, HINGLISH_SYNONYMS.size)) {
        matchedItems = searchProducts(query, inventory);
        reply = 'Size ke liye product page par available options check karein. Agar doubt ho to usual size se compare karein; kurta/suit mein comfortable fit chahiye to one size up better hota hai.';
      } else if (includesAny(query, HINGLISH_SYNONYMS.contact)) {
        reply = 'Surmuk support\nPhone: +91 7665964295\nEmail: sureshghasal.devops@gmail.com\nAddress: P-33 Narayan Vihar, Gajsinghpura, Jaipur, Rajasthan';
      } else if (
        includesAny(query, HINGLISH_SYNONYMS.clothing) ||
        includesAny(query, HINGLISH_SYNONYMS.jewelry) ||
        includesAny(query, HINGLISH_SYNONYMS.makeup) ||
        includesAny(query, HINGLISH_SYNONYMS.newness) ||
        includesAny(query, HINGLISH_SYNONYMS.price)
      ) {
        matchedItems = searchProducts(query, inventory);
        const budget = extractBudget(query);
        if (matchedItems.length > 0) {
          if (includesAny(query, HINGLISH_SYNONYMS.newness)) {
            reply = `Haan, latest uploaded/catalog products yeh rahe. ${budget ? `${formatINR(budget)} ke under filter bhi laga diya.` : ''}`;
          } else if (budget) {
            reply = `${formatINR(budget)} ke under matching products yeh rahe.`;
          } else {
            reply = 'Aapke query ke hisaab se best matching products yeh rahe.';
          }
        } else {
          reply = 'Is filter mein exact product nahi mila. Budget/category thoda change karke dekhein, jaise "kurta under 1000" ya "latest jewellery".';
        }
      } else {
        matchedItems = searchProducts(query, inventory);
        reply = matchedItems.length
          ? `Maine "${cleanText}" ke liye matching items find kiye.`
          : 'Main help kar sakta hoon: "new kurta dikhao", "1000 ke under", "COD available hai?", "return policy", "delivery kab tak", "size kaise select karein", ya "order track".';
      }

      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: reply,
          products: matchedItems.length > 0 ? matchedItems.slice(0, 4) : undefined,
        },
      ]);
    }, 650);
  };

  const handleAddToCart = (product: Product) => {
    const sizes = parseJsonArray<string>(product.sizes);
    const shades = parseJsonArray<Shade>(product.shades);
    const option = sizes[0] ?? shades[0]?.name ?? 'Standard';
    addItem(product, option);
    openCart();
    toast.success(`${product.name} added to cart`);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen((value) => !value)}
        className="pressable fixed bottom-6 right-5 z-[90] grid h-14 w-14 place-items-center rounded-full bg-[#8f1230] text-white shadow-2xl ring-4 ring-white/70 hover:bg-[#a91f3f]"
        title="Open AI Concierge"
        id="ai-chatbot-toggle-btn"
        aria-label={isOpen ? 'Close AI Concierge' : 'Open AI Concierge'}
      >
        {isOpen ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
            <path d="M8 9h8M8 13h5" />
          </svg>
        )}
      </button>

      {isOpen && (
        <section
          className="fixed bottom-24 right-3 z-[90] flex h-[min(620px,calc(100vh-120px))] w-[calc(100vw-24px)] max-w-[400px] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[#eadfd4] bg-white shadow-2xl animate-scale-in sm:right-6"
          aria-label="Surmuk AI Concierge"
        >
          <header className="flex items-center gap-3 bg-[#8f1230] px-4 py-3 text-white">
            <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
              <img src="/logo.png" alt="Surmuk" className="h-full w-full object-contain p-1.5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-black leading-tight">Surmuk AI Concierge</h3>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">Stylist and shopping advisor</p>
            </div>
            <span className="rounded-full bg-white/12 px-2 py-1 text-[10px] font-bold">Online</span>
          </header>

          <div className="border-b border-[#eadfd4] bg-[#fbf8f4] px-3 py-2">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSendMessage(preset.query)}
                  className="pressable shrink-0 rounded-full border border-[#eadfd4] bg-white px-3 py-1.5 text-[11px] font-black text-[#5f554d] hover:border-[#8f1230] hover:text-[#8f1230]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <main className="flex-1 overflow-y-auto bg-[#fcfaf8] px-3 py-4">
            <div className="flex flex-col gap-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex max-w-[88%] flex-col gap-2 ${message.sender === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                >
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-5 shadow-sm ${
                      message.sender === 'user'
                        ? 'rounded-br-md bg-[#8f1230] text-white'
                        : 'rounded-bl-md border border-[#eadfd4] bg-white text-[#2f2a26]'
                    }`}
                    style={{ whiteSpace: 'pre-wrap' }}
                  >
                    {message.text}
                  </div>

                  {message.products && (
                    <div className="grid w-full gap-2">
                      {message.products.map((product) => (
                        <article key={product.id} className="rounded-xl border border-[#eadfd4] bg-white p-2 shadow-sm">
                          <div className="grid grid-cols-[56px_minmax(0,1fr)] gap-2.5">
                            <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#f5f0eb]">
                              <Image src={product.image} alt={product.name} fill className="object-cover" sizes="56px" unoptimized />
                            </div>
                            <div className="min-w-0">
                              <h4 className="line-clamp-2 text-xs font-black leading-snug text-[#1f1a17]">{product.name}</h4>
                              <p className="mt-1 text-xs font-black text-[#8f1230]">{formatINR(product.price)}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product)}
                                  className="pressable h-7 rounded bg-[#8f1230] px-3 text-[10px] font-black uppercase tracking-wide text-white hover:bg-[#a91f3f]"
                                >
                                  Add
                                </button>
                                <Link
                                  href={`/product/${product.id}`}
                                  className="pressable inline-flex h-7 items-center rounded border border-[#eadfd4] px-3 text-[10px] font-black uppercase tracking-wide text-[#3b332d] no-underline hover:border-[#8f1230] hover:text-[#8f1230]"
                                >
                                  View
                                </Link>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <div className="self-start rounded-2xl rounded-bl-md border border-[#eadfd4] bg-white px-3.5 py-3 shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8f1230]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8f1230]" style={{ animationDelay: '0.12s' }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8f1230]" style={{ animationDelay: '0.24s' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </main>

          <footer className="border-t border-[#eadfd4] bg-white p-3">
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                handleSendMessage(input);
              }}
            >
              <input
                type="text"
                placeholder="Ask for outfits, jewellery, makeup..."
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="h-11 min-w-0 flex-1 rounded-full border border-[#eadfd4] bg-[#fbf8f4] px-4 text-sm text-[#1f1a17] outline-none focus:border-[#8f1230] focus:bg-white"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="pressable h-11 rounded-full bg-[#8f1230] px-4 text-xs font-black uppercase tracking-[0.08em] text-white hover:bg-[#a91f3f] disabled:cursor-not-allowed disabled:bg-[#c9b9b0]"
              >
                Send
              </button>
            </form>
          </footer>
        </section>
      )}
    </>
  );
}
