'use client';

import Link from 'next/link';
import Image from 'next/image';

const BIG_DEALS = [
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
];

export default function BigDealsSection() {
  return (
    <section className="bg-white py-16 border-b border-neutral-100">
      <div className="container-custom mx-auto px-4">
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
          {BIG_DEALS.map((deal, idx) => (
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
  );
}
