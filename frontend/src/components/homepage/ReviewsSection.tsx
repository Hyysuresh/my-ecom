'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { REVIEWS } from './constants';

export default function ReviewsSection() {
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

  return (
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
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-8 h-12 md:w-9 md:h-14 bg-white text-neutral-800 hover:text-[#C41030] border border-neutral-100 flex items-center justify-center shadow-lg transition-all rounded z-20 cursor-pointer text-center"
            aria-label="Previous Review"
          >
            <svg className="w-5 h-5 text-neutral-700 hover:text-[#C41030] mx-auto" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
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
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-8 h-12 md:w-9 md:h-14 bg-white text-neutral-800 hover:text-[#C41030] border border-neutral-100 flex items-center justify-center shadow-lg transition-all rounded z-20 cursor-pointer text-center"
            aria-label="Next Review"
          >
            <svg className="w-5 h-5 text-neutral-700 hover:text-[#C41030] mx-auto" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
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
  );
}
