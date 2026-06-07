// 'use client';
// // ============================================================
// // components/ui/TryOnMirror.tsx  —  Surmuk Storefront
// //
// // Interactive Dressing Mirror side drawer.
// // Features: Drag overlay, Scale slider, Rotate slider,
// // File upload, Model selection, Category listings.
// // Upgraded with: AI Stylist Scanner simulation, Opacity control,
// // and Blend Mode options for custom photos.
// // ============================================================

// import { useState, useEffect, useRef, MouseEvent, TouchEvent } from 'react';
// import Image from 'next/image';
// import { useTryOnStore } from '@/store/tryon';
// import { fetchProducts } from '@/lib/api';
// import type { Product } from '@/types';
// import toast from 'react-hot-toast';

// type BlendMode = 'normal' | 'multiply' | 'overlay' | 'screen' | 'darken' | 'color-burn';

// export default function TryOnMirror() {
//   const { isOpen, selectedProduct, closeTryOn, openTryOn } = useTryOnStore();
//   const [catalog, setCatalog] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [activeCategory, setActiveCategory] = useState<'clothing' | 'jewelry'>('clothing');
  
//   // Try-on target image (User photo or Model photo)
//   const [bgImage, setBgImage] = useState<string>('/assets/tryon_model_1780328177099.png');
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   // Overlay positioning state
//   const [position, setPosition] = useState({ x: 50, y: 55 });
//   const [scale, setScale] = useState<number>(0.85);
//   const [rotation, setRotation] = useState<number>(0);
//   const [opacity, setOpacity] = useState<number>(0.9);
//   const [blendMode, setBlendMode] = useState<BlendMode>('multiply');

//   // AI Dressing Simulation state
//   const [isAiProcessing, setIsAiProcessing] = useState(false);
//   const [aiStep, setAiStep] = useState(0);

//   const [isDragging, setIsDragging] = useState(false);
//   const dragStart = useRef({ x: 0, y: 0 });
//   const containerRef = useRef<HTMLDivElement>(null);

//   // Load clothing/jewelry catalog
//   useEffect(() => {
//     if (!isOpen) return;
//     async function load() {
//       setLoading(true);
//       try {
//         const res = await fetchProducts({ limit: 100 });
//         const filtered = res.data.filter(p => p.category === 'clothing' || p.category === 'jewelry');
//         setCatalog(filtered);
//       } catch {
//         toast.error('Failed to load try-on items.');
//       } finally {
//         setLoading(false);
//       }
//     }
//     load();
//   }, [isOpen]);

//   // Handle selected product coordinate auto-calibration & AI simulation
//   useEffect(() => {
//     if (selectedProduct) {
//       if (selectedProduct.category === 'jewelry') {
//         setActiveCategory('jewelry');
//       } else {
//         setActiveCategory('clothing');
//       }

//       // Auto-fit default values depending on Standard Model vs Custom image
//       const isStandardModel = bgImage.includes('tryon_model_1780328177099');
      
//       if (isStandardModel) {
//         if (selectedProduct.category === 'jewelry') {
//           // Align earrings/necklace to model neck area
//           setPosition({ x: 50.5, y: 32 });
//           setScale(0.18);
//           setBlendMode('multiply');
//         } else {
//           // Fit dress exactly to standard model body
//           setPosition({ x: 50.5, y: 55 });
//           setScale(0.82);
//           setBlendMode('multiply');
//         }
//       } else {
//         // Custom upload - place in center for adjustments
//         setPosition({ x: 50, y: 50 });
//         setScale(0.9);
//         setBlendMode('normal'); // Default to normal for user photos
//       }
//       setRotation(0);
//       setOpacity(0.9);

//       // Trigger AI Blending Simulation
//       setIsAiProcessing(true);
//       setAiStep(0);

//       const t1 = setTimeout(() => setAiStep(1), 400);
//       const t2 = setTimeout(() => setAiStep(2), 800);
//       const t3 = setTimeout(() => setAiStep(3), 1200);
//       const t4 = setTimeout(() => {
//         setIsAiProcessing(false);
//         toast.success(`AI Stylist: Fitted ${selectedProduct.name} successfully!`);
//       }, 1600);

//       return () => {
//         clearTimeout(t1);
//         clearTimeout(t2);
//         clearTimeout(t3);
//         clearTimeout(t4);
//       };
//     }
//   }, [selectedProduct, bgImage]);

//   if (!isOpen) return null;

//   // Handle local photo upload
//   const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       const url = URL.createObjectURL(file);
//       setBgImage(url);
//       toast.success('Your photo is uploaded! Choose a product below to fit it.');
//     }
//   };

//   // Dragging event handlers
//   const handleStartDrag = (clientX: number, clientY: number) => {
//     setIsDragging(true);
//     dragStart.current = { x: clientX, y: clientY };
//   };

//   const handleDrag = (clientX: number, clientY: number) => {
//     if (!isDragging || !containerRef.current) return;

//     const rect = containerRef.current.getBoundingClientRect();
//     const deltaX = clientX - dragStart.current.x;
//     const deltaY = clientY - dragStart.current.y;

//     const pctDeltaX = (deltaX / rect.width) * 100;
//     const pctDeltaY = (deltaY / rect.height) * 100;

//     setPosition(prev => ({
//       x: Math.max(0, Math.min(100, prev.x + pctDeltaX)),
//       y: Math.max(0, Math.min(100, prev.y + pctDeltaY))
//     }));

//     dragStart.current = { x: clientX, y: clientY };
//   };

//   const handleStopDrag = () => {
//     setIsDragging(false);
//   };

//   const onMouseDown = (e: MouseEvent) => {
//     e.preventDefault();
//     handleStartDrag(e.clientX, e.clientY);
//   };

//   const onMouseMove = (e: MouseEvent) => {
//     if (!isDragging) return;
//     handleDrag(e.clientX, e.clientY);
//   };

//   const onMouseUpOrLeave = () => {
//     handleStopDrag();
//   };

//   const onTouchStart = (e: TouchEvent) => {
//     const touch = e.touches[0];
//     handleStartDrag(touch.clientX, touch.clientY);
//   };

//   const onTouchMove = (e: TouchEvent) => {
//     if (!isDragging) return;
//     const touch = e.touches[0];
//     handleDrag(touch.clientX, touch.clientY);
//   };

//   const onTouchEnd = () => {
//     handleStopDrag();
//   };

//   const currentItems = catalog.filter(p => p.category === activeCategory);

//   return (
//     <div className="fixed inset-0 z-[100] flex justify-end">
//       {/* Dynamic scanline keyframe stylesheet injected inline */}
//       <style>{`
//         @keyframes scanline {
//           0% { top: 0%; opacity: 0; }
//           10% { opacity: 1; }
//           90% { opacity: 1; }
//           100% { top: 100%; opacity: 0; }
//         }
//         .scanline-glow {
//           position: absolute;
//           left: 0;
//           right: 0;
//           height: 4px;
//           background: linear-gradient(90deg, transparent, var(--rose-gold), transparent);
//           box-shadow: 0 0 12px var(--rose-gold), 0 0 6px var(--rose-gold);
//           animation: scanline 1.6s ease-in-out infinite;
//           z-index: 30;
//           pointer-events: none;
//         }
//       `}</style>

//       {/* Backdrop */}
//       <div 
//         className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
//         onClick={closeTryOn}
//       />

//       {/* Drawer Container */}
//       <div className="relative z-10 w-full sm:w-[500px] h-full bg-[#FAF9F6] shadow-2xl flex flex-col border-l border-[#EAE4DC] animate-scale-in">
        
//         {/* Header */}
//         <div className="p-4 border-b border-[#EAE4DC] flex justify-between items-center bg-white">
//           <div>
//             <h2 className="font-serif text-lg font-bold tracking-wide">AI Virtual Dresser</h2>
//             <p className="text-[0.62rem] tracking-widest uppercase text-[#706860]">Drape &amp; Overlay Studio</p>
//           </div>
//           <button 
//             onClick={closeTryOn}
//             className="w-8 h-8 rounded-full border border-[#EAE4DC] flex items-center justify-center text-[#1E1B18] hover:bg-[#F5F2EB] transition-colors font-bold text-sm"
//           >
//             ×
//           </button>
//         </div>

//         {/* ── 1. MIRROR CANVAS SCREEN ────────────────────────────────────────── */}
//         <div 
//           ref={containerRef}
//           className="relative w-full aspect-[4/5] bg-[#EBE7E0] overflow-hidden select-none border-b border-[#EAE4DC]"
//         >
//           {/* Background Subject Photo */}
//           <img 
//             src={bgImage} 
//             alt="Dressing Background Profile" 
//             className="w-full h-full object-cover pointer-events-none" 
//           />

//           {/* AI Scanline Overlay & Loading Box */}
//           {isAiProcessing && (
//             <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center p-6 text-center text-white">
//               <div className="scanline-glow" />
              
//               <div className="bg-[#1A1816]/95 border border-[var(--rose-gold)] p-5 max-w-[280px] space-y-4 shadow-xl">
//                 <div className="w-6 h-6 rounded-full border-2 border-transparent border-t-[var(--rose-gold)] animate-spin mx-auto" />
//                 <div className="space-y-1">
//                   <p className="text-[0.55rem] tracking-[0.25em] text-[var(--gold-light)] uppercase font-bold">AI Stylist Engine</p>
//                   <p className="text-xs font-semibold text-neutral-100 min-h-[1.5rem]">
//                     {aiStep === 0 && "Analyzing subject contour..."}
//                     {aiStep === 1 && "Mapping neck & shoulder coordinates..."}
//                     {aiStep === 2 && `Blending ${selectedProduct?.name}...`}
//                     {aiStep === 3 && "Finalizing shading layers..."}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Draggable Product Dressing Overlay */}
//           {selectedProduct ? (
//             <div
//               onMouseDown={onMouseDown}
//               onMouseMove={onMouseMove}
//               onMouseUp={onMouseUpOrLeave}
//               onMouseLeave={onMouseUpOrLeave}
//               onTouchStart={onTouchStart}
//               onTouchMove={onTouchMove}
//               onTouchEnd={onTouchEnd}
//               style={{
//                 position: 'absolute',
//                 left: `${position.x}%`,
//                 top: `${position.y}%`,
//                 width: activeCategory === 'jewelry' ? '180px' : '360px',
//                 aspectRatio: '1',
//                 transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotation}deg)`,
//                 cursor: isDragging ? 'grabbing' : 'grab',
//                 touchAction: 'none',
//                 userSelect: 'none',
//                 opacity: opacity,
//                 mixBlendMode: blendMode,
//               }}
//               className="flex items-center justify-center transition-shadow"
//             >
//               <img
//                 src={selectedProduct.image}
//                 alt={selectedProduct.name}
//                 className="w-full h-full object-contain pointer-events-none"
//               />
//             </div>
//           ) : (
//             <div className="absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
//               <div className="bg-white border border-[#EAE4DC] p-6 text-center max-w-[280px] shadow-lg">
//                 <p className="text-xs font-bold uppercase tracking-wider mb-2">Select a Look Below</p>
//                 <p className="text-[0.68rem] text-[#706860] leading-relaxed">Choose an apparel or jewelry design from the catalog below to overlay it.</p>
//               </div>
//             </div>
//           )}

//           {/* Action Overlay: Camera & Model swap */}
//           <div className="absolute bottom-4 right-4 flex gap-2">
//             <button 
//               onClick={() => fileInputRef.current?.click()}
//               className="px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-wider bg-white text-[#1E1B18] shadow-md border border-[#EAE4DC] hover:bg-[#FAF9F5] transition-all"
//             >
//               📷 Upload Photo
//             </button>
//             <button 
//               onClick={() => setBgImage('/assets/tryon_model_1780328177099.png')}
//               className="px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-wider bg-[#1E1B18] text-white shadow-md hover:bg-black transition-all"
//             >
//               Jaipur Model
//             </button>
//             <input 
//               ref={fileInputRef}
//               type="file" 
//               accept="image/*" 
//               className="hidden" 
//               onChange={handlePhotoUpload} 
//             />
//           </div>
//         </div>

//         {/* ── 2. DYNAMIC FITTING CONTROLLERS ─────────────────────────────────── */}
//         {selectedProduct && (
//           <div className="p-4 bg-white border-b border-[#EAE4DC] space-y-4">
            
//             {/* Row 1: Scale & Rotation sliders */}
//             <div className="grid grid-cols-2 gap-4">
//               <div className="flex flex-col gap-1">
//                 <label className="text-[0.58rem] tracking-wider uppercase font-semibold text-[#706860] flex justify-between">
//                   <span>Scale Factor</span>
//                   <span className="font-bold text-neutral-900">{Math.round(scale * 100)}%</span>
//                 </label>
//                 <input 
//                   type="range" 
//                   min="0.1" 
//                   max="2.5" 
//                   step="0.05"
//                   value={scale} 
//                   onChange={e => setScale(parseFloat(e.target.value))}
//                   className="w-full accent-[var(--burgundy)] cursor-pointer h-1 bg-neutral-200"
//                 />
//               </div>
              
//               <div className="flex flex-col gap-1">
//                 <label className="text-[0.58rem] tracking-wider uppercase font-semibold text-[#706860] flex justify-between">
//                   <span>Rotation Angle</span>
//                   <span className="font-bold text-neutral-900">{rotation}°</span>
//                 </label>
//                 <input 
//                   type="range" 
//                   min="-180" 
//                   max="180" 
//                   value={rotation} 
//                   onChange={e => setRotation(parseInt(e.target.value))}
//                   className="w-full accent-[var(--burgundy)] cursor-pointer h-1 bg-neutral-200"
//                 />
//               </div>
//             </div>

//             {/* Row 2: Opacity & Blend Mode (Essential for custom photo blending!) */}
//             <div className="grid grid-cols-2 gap-4 pt-1 border-t border-neutral-100">
//               <div className="flex flex-col gap-1">
//                 <label className="text-[0.58rem] tracking-wider uppercase font-semibold text-[#706860] flex justify-between">
//                   <span>Blend Opacity</span>
//                   <span className="font-bold text-neutral-900">{Math.round(opacity * 100)}%</span>
//                 </label>
//                 <input 
//                   type="range" 
//                   min="0.2" 
//                   max="1.0" 
//                   step="0.05"
//                   value={opacity} 
//                   onChange={e => setOpacity(parseFloat(e.target.value))}
//                   className="w-full accent-[var(--burgundy)] cursor-pointer h-1 bg-neutral-200"
//                 />
//               </div>

//               <div className="flex flex-col gap-1">
//                 <label className="text-[0.58rem] tracking-wider uppercase font-semibold text-[#706860] block mb-0.5">
//                   AI Blend Mode
//                 </label>
//                 <select
//                   value={blendMode}
//                   onChange={e => setBlendMode(e.target.value as BlendMode)}
//                   className="text-xs border border-[#EAE4DC] p-1 cursor-pointer outline-none bg-white text-neutral-800"
//                 >
//                   <option value="normal">Normal (Solid Color)</option>
//                   <option value="multiply">Multiply (Shadow Integration)</option>
//                   <option value="overlay">Overlay (Textured Fit)</option>
//                   <option value="screen">Screen (Light Fabrics)</option>
//                   <option value="color-burn">Color Burn (Deep Contrast)</option>
//                 </select>
//               </div>
//             </div>

//             {/* Explanatory blended tryon warning/tip */}
//             <div className="text-[0.6rem] text-center text-[#A59E96] leading-relaxed pt-1.5 border-t border-neutral-100">
//               💡 <b>AI Blend Tip:</b> Drag items directly on the canvas to center them. <br />
//               Use <b>Blend Opacity</b> and <b>AI Blend Mode</b> to integrate textures naturally onto your skin and background lighting.
//             </div>
//           </div>
//         )}

//         {/* ── 3. PRODUCT CATALOG SEARCH SELECTION ───────────────────────────── */}
//         <div className="flex-1 flex flex-col min-h-0 bg-[#FAF9F6]">
//           {/* Category Tabs */}
//           <div className="flex border-b border-[#EAE4DC] bg-white">
//             <button
//               onClick={() => setActiveCategory('clothing')}
//               className={`flex-1 py-3 text-[0.62rem] uppercase tracking-[0.2em] font-bold text-center border-b-2 transition-all ${
//                 activeCategory === 'clothing' 
//                   ? 'border-[var(--burgundy)] text-[var(--burgundy)]' 
//                   : 'border-transparent text-[#706860] hover:text-[#1E1B18]'
//               }`}
//             >
//               👗 Apparel
//             </button>
//             <button
//               onClick={() => setActiveCategory('jewelry')}
//               className={`flex-1 py-3 text-[0.62rem] uppercase tracking-[0.2em] font-bold text-center border-b-2 transition-all ${
//                 activeCategory === 'jewelry' 
//                   ? 'border-[var(--burgundy)] text-[var(--burgundy)]' 
//                   : 'border-transparent text-[#706860] hover:text-[#1E1B18]'
//               }`}
//             >
//               💎 Jewellery
//             </button>
//           </div>

//           {/* Product Grid */}
//           <div className="flex-1 overflow-y-auto p-4">
//             {loading ? (
//               <div className="grid grid-cols-3 gap-3">
//                 {[...Array(6)].map((_, i) => (
//                   <div key={i} className="flex flex-col gap-2">
//                     <div className="skeleton aspect-square" />
//                     <div className="skeleton h-3 w-3/4 rounded" />
//                   </div>
//                 ))}
//               </div>
//             ) : currentItems.length === 0 ? (
//               <p className="text-center text-xs text-[#A59E96] py-12">No try-on items in this category.</p>
//             ) : (
//               <div className="grid grid-cols-3 gap-3">
//                 {currentItems.map(product => (
//                   <button
//                     key={product.id}
//                     onClick={() => openTryOn(product)}
//                     className={`flex flex-col gap-1 text-left p-1 border hover:border-[var(--burgundy)] transition-all bg-white ${
//                       selectedProduct?.id === product.id 
//                         ? 'border-[var(--burgundy)] ring-1 ring-[var(--burgundy)]' 
//                         : 'border-[#EAE4DC]'
//                     }`}
//                   >
//                     <div className="relative aspect-square w-full bg-[#FAF9F5] overflow-hidden">
//                       <Image 
//                         src={product.image} 
//                         alt={product.name} 
//                         fill
//                         className="object-cover"
//                         sizes="120px"
//                         unoptimized
//                       />
//                     </div>
//                     <p className="text-[0.58rem] font-bold line-clamp-1 leading-tight mt-1 text-[#1E1B18]">{product.name}</p>
//                     <p className="text-[0.6rem] font-semibold text-[var(--burgundy)]">₹{product.price.toLocaleString('en-IN')}</p>
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// }


'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useTryOnStore } from '@/store/tryon';

const HF_TOKEN = process.env.NEXT_PUBLIC_HF_TOKEN;

export default function TryOnModal() {
  const { isOpen, selectedProduct, closeTryOn } = useTryOnStore();
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUserPhoto(reader.result as string);
    reader.readAsDataURL(file);
    setResultImage(null);
    setError(null);
  };

  const handleTryOn = async () => {
    if (!userPhoto || !selectedProduct) return;
    setLoading(true);
    setError(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(
        `${API_URL}/api/products/tryon`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userPhoto,
            garmentImage: selectedProduct.image,
            garmentName: selectedProduct.name,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Try-On failed. Please try again.');
      }

      const data = await response.json() as { success: boolean; imageUrl?: string; error?: string };
      if (data.success && data.imageUrl) {
        setResultImage(data.imageUrl);
      } else {
        throw new Error(data.error || 'No result received.');
      }

    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-content-center"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) closeTryOn(); }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eaeaec]">
          <div>
            <h2 className="text-[16px] font-extrabold text-[#282c3f]">AI Virtual Try-On</h2>
            <p className="text-[12px] text-[#7e818c] mt-0.5">Upload your photo and see how this looks on you</p>
          </div>
          <button onClick={closeTryOn} className="text-[#282c3f] hover:text-black text-2xl font-light cursor-pointer">✕</button>
        </div>

        <div className="p-6 grid grid-cols-3 gap-6">

          {/* Step 1 — Your Photo */}
          <div className="flex flex-col gap-3">
            <p className="text-[12px] font-extrabold text-[#282c3f] uppercase tracking-wider">1. Your Photo</p>
            <div
              onClick={() => fileRef.current?.click()}
              className="aspect-[3/4] border-2 border-dashed border-[#eaeaec] rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#ff3f6c] transition-all bg-[#fafafa] overflow-hidden relative"
            >
              {userPhoto ? (
                <img src={userPhoto} alt="You" className="w-full h-full object-cover" />
              ) : (
                <>
                  <span className="text-3xl mb-2">📸</span>
                  <p className="text-[12px] text-[#7e818c] text-center px-3">Click to upload your full-body photo</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            {userPhoto && (
              <button
                onClick={() => { setUserPhoto(null); setResultImage(null); }}
                className="text-[11px] text-[#ff3f6c] font-bold hover:underline cursor-pointer"
              >
                Remove Photo
              </button>
            )}
          </div>

          {/* Step 2 — Garment */}
          <div className="flex flex-col gap-3">
            <p className="text-[12px] font-extrabold text-[#282c3f] uppercase tracking-wider">2. Garment</p>
            <div className="aspect-[3/4] rounded-lg bg-[#f5f5f6] overflow-hidden relative border border-[#eaeaec]">
              {selectedProduct?.image ? (
                <Image src={selectedProduct.image} alt={selectedProduct.name} fill className="object-cover" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl">👗</div>
              )}
            </div>
            {selectedProduct && (
              <p className="text-[11px] text-[#282c3f] font-semibold truncate">{selectedProduct.name}</p>
            )}
          </div>

          {/* Step 3 — Result */}
          <div className="flex flex-col gap-3">
            <p className="text-[12px] font-extrabold text-[#282c3f] uppercase tracking-wider">3. Result</p>
            <div className="aspect-[3/4] rounded-lg bg-[#f5f5f6] overflow-hidden relative border border-[#eaeaec] flex items-center justify-center">
              {loading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-[#ff3f6c] border-t-transparent rounded-full animate-spin" />
                  <p className="text-[11px] text-[#7e818c]">AI is working...</p>
                </div>
              ) : resultImage ? (
                <img src={resultImage} alt="Try-On Result" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 text-center">
                  <span className="text-3xl">✨</span>
                  <p className="text-[11px] text-[#7e818c]">Your result will appear here</p>
                </div>
              )}
            </div>
            {resultImage && (
              <a
                href={resultImage}
                download="surmuk-tryon.jpg"
                className="text-[11px] text-[#ff3f6c] font-bold hover:underline cursor-pointer text-center"
              >
                Download Image
              </a>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-6 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-[12px] text-red-600">
            {error}
          </div>
        )}

        {/* CTA */}
        <div className="px-6 pb-6">
          <button
            onClick={handleTryOn}
            disabled={!userPhoto || !selectedProduct || loading}
            className="w-full py-4 bg-[#ff3f6c] text-white font-extrabold text-[14px] rounded-lg disabled:bg-[#d5d6d9] disabled:cursor-not-allowed cursor-pointer transition-all hover:bg-[#e8354f] tracking-wide"
          >
            {loading ? 'AI Processing... Please wait' : '✨ TRY ON NOW'}
          </button>
          <p className="text-[11px] text-[#7e818c] text-center mt-2">
            Powered by IDM-VTON AI • Best results with full-body photos
          </p>
        </div>

      </div>
    </div>
  );
}