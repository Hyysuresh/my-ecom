'use client';
// ============================================================
// components/ui/AIChatbot.tsx  —  Surmuk Storefront
//
// Floating AI Stylist & Concierge Chatbot.
// Features: Real-time inventory matching, typing simulations,
// clickable suggestions, inline add-to-cart product cards.
// ============================================================

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useCartStore } from '@/store/cart';
import { fetchProducts } from '@/lib/api';
import type { Product } from '@/types';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  products?: Product[];
}

const PRESETS = [
  { label: '✨ Recommend Jewellery', query: 'Show me premium gold jewelry' },
  { label: '👗 Discover Outfits', query: 'Help me find designer dresses' },
  { label: '💄 Luxury Makeup', query: 'Show me foundation & lipstick shades' },
  { label: '📦 Shipping & Contact', query: 'What is your contact and delivery policy?' },
];

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Namaste! Welcome to Surmuk. ✦ I am your Personal AI Stylist. I can recommend fine jewellery, luxury outfits, or help you find lipstick shades. What are we shopping for today?',
    },
  ]);
  const [typing, setTyping] = useState(false);
  const [inventory, setInventory] = useState<Product[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addItem, openCart } = useCartStore();

  // Load backend catalog for search matching
  useEffect(() => {
    async function load() {
      try {
        const res = await fetchProducts({ limit: 100 });
        setInventory(res.data);
      } catch {
        // fail silently
      }
    }
    load();
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // 1. Add user message
    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'user',
      text,
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    // 2. Simulate typing and process query
    setTimeout(() => {
      setTyping(false);
      const query = text.toLowerCase();
      let reply = '';
      let matchedItems: Product[] = [];

      // Keyword queries matching
      if (query.includes('jewel') || query.includes('gold') || query.includes('hoop') || query.includes('earring') || query.includes('necklace') || query.includes('bangle')) {
        matchedItems = inventory.filter(p => p.category === 'jewelry');
        reply = "I've pulled up our fine jewellery collection below. Handcrafted with 18k and 22k gold finishes right here in Jaipur. Which one catches your eye?";
      } else if (query.includes('dress') || query.includes('cloth') || query.includes('satin') || query.includes('linen') || query.includes('wear') || query.includes('kurta')) {
        matchedItems = inventory.filter(p => p.category === 'clothing');
        reply = "Here are our premium ethnic and contemporary outfits. These feature high-grade Japanese satin, Belgian linen, and soft rayon fabrics. Take a look:";
      } else if (query.includes('makeup') || query.includes('cosmetic') || query.includes('lipstick') || query.includes('lip') || query.includes('highlighter') || query.includes('foundation') || query.includes('shade')) {
        matchedItems = inventory.filter(p => p.category === 'makeup');
        reply = "Here are our premium makeup essentials. Our lipsticks and foundations feature multi-shade selectors and long-lasting dermatological formulas. See details:";
      } else if (query.includes('shipping') || query.includes('delivery') || query.includes('contact') || query.includes('phone') || query.includes('mail') || query.includes('address') || query.includes('help') || query.includes('support')) {
        reply = "✦ **Surmuk Brand Details** ✦\n\n• **Phone:** +91 7665964295\n• **Email:** sureshghasal.devops@gmail.com\n• **Address:** P-33 Narayan Vihar, Gajsinghpura, Jaipur, Rajasthan, India\n\n**Shipping Policy:** Free express shipping across India on orders above ₹999. Estimated delivery is 5-7 business days.";
      } else {
        // General query search in product names/description
        matchedItems = inventory.filter(p => 
          p.name.toLowerCase().includes(query) || 
          p.description.toLowerCase().includes(query)
        );

        if (matchedItems.length > 0) {
          reply = `Here are the matching items I found for "${text}":`;
        } else {
          reply = "I couldn't find a direct match. Try asking about 'dresses', 'gold hoop earrings', 'highlighters', or write 'shipping details'.";
        }
      }

      setMessages(prev => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'bot',
          text: reply,
          products: matchedItems.length > 0 ? matchedItems : undefined,
        },
      ]);
    }, 900);
  };

  const handleAddToCart = (product: Product) => {
    // Determine default select option
    let opt = 'Standard';
    if (product.sizes) {
      try {
        const sizes = JSON.parse(product.sizes) as string[];
        opt = sizes[0] ?? 'Standard';
      } catch {
        // fail silently
      }
    } else if (product.shades) {
      try {
        const shades = JSON.parse(product.shades) as any[];
        opt = shades[0]?.name ?? 'Standard';
      } catch {
        // fail silently
      }
    }

    addItem(product, opt);
    openCart();
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <>
      {/* Chat bubble button - elegant pill style */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[90] h-12 px-5 bg-[#7D1226] hover:bg-[#9C1F36] text-white flex items-center gap-2 shadow-2xl hover:scale-103 active:scale-97 transition-all duration-300 border border-white/10"
        title="Open AI Concierge"
        id="ai-chatbot-toggle-btn"
      >
        <span className="text-xs font-semibold tracking-widest uppercase font-sans">
          {isOpen ? 'Close' : 'Stylist Chat ✦'}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          {isOpen ? (
            <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          )}
        </svg>
      </button>

      {/* Chat box */}
      {isOpen && (
        <div 
          className="fixed bottom-24 right-6 z-[90] w-[90vw] sm:w-[380px] h-[520px] bg-white border border-[#EAE4DC] shadow-2xl rounded-2xl flex flex-col overflow-hidden animate-scale-in"
          style={{ transformOrigin: 'bottom right' }}
        >
          {/* Header */}
          <div className="p-4 border-b border-[#EAE4DC] bg-[#7D1226] text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FAF9F5] flex items-center justify-center text-base text-[#7D1226] font-bold">
              👑
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm tracking-wide leading-tight">Surmuk AI Concierge</h3>
              <p className="text-[0.62rem] text-[#FAF9F5]/70 uppercase tracking-widest">Personal Stylist &amp; Advisor</p>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[#FCFBF9]">
            {messages.map(msg => (
              <div 
                key={msg.id} 
                className={`flex flex-col max-w-[85%] ${
                  msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <div 
                  className={`p-3 rounded-lg text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#EAE4DC] text-[#1E1B18] rounded-br-none'
                      : 'bg-white text-[#1E1B18] border border-[#EAE4DC] rounded-bl-none shadow-sm'
                  }`}
                  style={{ whiteSpace: 'pre-wrap' }}
                >
                  {msg.text}
                </div>

                {/* Inline Product Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="w-full mt-3 flex flex-col gap-2">
                    {msg.products.slice(0, 3).map(p => (
                      <div 
                        key={p.id}
                        className="flex gap-2.5 p-2 bg-white border border-[#EAE4DC] rounded shadow-sm hover:border-[#7D1226] transition-all text-left"
                      >
                        <div className="relative w-12 h-14 bg-[#FAF9F5] rounded overflow-hidden flex-shrink-0">
                          <Image 
                            src={p.image} 
                            alt={p.name} 
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h4 className="text-[0.72rem] font-semibold text-[#1E1B18] line-clamp-1 leading-tight">{p.name}</h4>
                            <p className="text-[0.68rem] font-bold text-[#7D1226] mt-0.5">₹{p.price.toLocaleString('en-IN')}</p>
                          </div>
                          <button
                            onClick={() => handleAddToCart(p)}
                            className="text-[0.65rem] tracking-wider uppercase bg-[#7D1226] text-white py-1 px-2.5 rounded self-start font-medium hover:bg-[#9C1F36] active:scale-95 transition-all leading-none mt-1"
                          >
                            + Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Simulated typing */}
            {typing && (
              <div className="self-start flex items-center gap-1.5 p-2.5 bg-white border border-[#EAE4DC] rounded-lg rounded-bl-none">
                <span className="w-1.5 h-1.5 bg-[#7D1226] rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                <span className="w-1.5 h-1.5 bg-[#7D1226] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                <span className="w-1.5 h-1.5 bg-[#7D1226] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick presets pills */}
          <div className="p-2 border-t border-[#EAE4DC] bg-white flex gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap">
            {PRESETS.map(preset => (
              <button
                key={preset.label}
                onClick={() => handleSendMessage(preset.query)}
                className="px-2.5 py-1 text-[0.65rem] font-medium border border-[#EAE4DC] rounded-full bg-[#FAF9F5] text-[#706860] hover:border-[#7D1226] hover:text-[#7D1226] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Input field footer */}
          <div className="p-3 border-t border-[#EAE4DC] bg-white flex gap-2">
            <input
              type="text"
              placeholder="Ask the AI Stylist..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage(input)}
              className="flex-1 bg-[#FAF9F5] border border-[#EAE4DC] text-xs px-3 py-2.5 outline-none focus:border-[#7D1226]"
            />
            <button
              onClick={() => handleSendMessage(input)}
              className="bg-[#7D1226] text-white px-4 py-2 hover:bg-[#9C1F36] active:scale-95 transition-all text-xs font-semibold uppercase tracking-wider"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
