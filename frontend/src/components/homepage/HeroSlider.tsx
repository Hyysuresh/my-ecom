'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HERO_SLIDES } from './constants';

export default function HeroSlider() {
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="hero-section-container" style={{ position: 'relative', width: '100%', overflow: 'hidden', background: '#F5F0EA' }}>
      {/* Inject styles for Hero Slider chevrons and animations */}
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Monsieur+La+Doulaise&family=Great+Vibes&display=swap');
        .hero-section-container {
          height: 80vh;
          min-height: 500px;
        }
        @media (min-width: 768px) {
          .hero-section-container {
            height: 100vh;
            min-height: 700px;
          }
        }
        .hero-arrow {
          transition: all 0.3s ease !important;
        }
        .hero-arrow:hover {
          background-color: #1A1816 !important;
          color: #fff !important;
          border-color: #1A1816 !important;
          transform: translateY(-50%) scale(1.1) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
        }
        .hero-dot {
          transition: all 0.3s ease !important;
        }
        .hero-dot:hover {
          transform: scale(1.2) !important;
        }
      `}} />

      {/* Sliding track for horizontal sliding animation */}
      <div
        style={{
          display: 'flex',
          width: `${HERO_SLIDES.length * 100}%`,
          height: '100%',
          transform: `translateX(-${currentHeroSlide * (100 / HERO_SLIDES.length)}%)`,
          transition: 'transform 0.85s cubic-bezier(0.25, 1, 0.5, 1)',
        }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                width: `${100 / HERO_SLIDES.length}%`,
                height: '100%',
                flexShrink: 0,
              }}
            >
              {/* Background Main Image */}
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                style={{ objectFit: 'cover', objectPosition: 'center center' }}
                unoptimized
                priority={idx === 0}
              />

              {/* Gradient overlay for contrast */}
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.35) 100%)',
                zIndex: 2,
              }} />

              {/* Inset Runway Card top/left (like wforwoman) */}
              <div style={{
                position: 'absolute',
                left: '6%',
                top: '16%',
                bottom: '16%',
                width: '240px',
                border: '4px solid #fff',
                boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                overflow: 'hidden',
                zIndex: 5,
                borderRadius: 2,
                display: 'none', // Hide on small devices
              }} className="md:block">
                {/* label on the side */}
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 32,
                  background: '#C41030',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 900,
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  letterSpacing: '0.12em',
                }}>
                  RUNWAY EDIT
                </div>
                {/* inset image */}
                <div style={{ marginLeft: 32, height: '100%', position: 'relative' }}>
                  <Image
                    src={slide.insetSrc}
                    alt="Runway Edit Detail"
                    fill
                    style={{ objectFit: 'cover', objectPosition: 'top center' }}
                    unoptimized
                  />
                </div>
              </div>

              {/* Dynamic Text Overlay */}
              <div style={{
                position: 'absolute',
                left: '6%',
                right: '6%',
                top: '52%',
                transform: 'translateY(-50%)',
                zIndex: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: slide.align === 'left' ? 'flex-start' : slide.align === 'right' ? 'flex-end' : 'center',
                textAlign: slide.align === 'left' ? 'left' : slide.align === 'right' ? 'right' : 'center',
              }} className={slide.positionClass}>
                
                {/* Brand mini icon/logo (w style red square) */}
                {slide.showBrandTag && (
                  <div style={{
                    background: '#C41030',
                    color: '#fff',
                    width: 38,
                    height: 38,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 22,
                    fontFamily: 'Georgia, serif',
                    marginBottom: 16,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    borderRadius: 2
                  }}>
                    S
                  </div>
                )}

                {/* Main title */}
                <h1 style={{
                  fontFamily: slide.titleFont,
                  fontSize: slide.titleSize,
                  fontWeight: slide.titleWeight as any,
                  color: slide.titleColor,
                  letterSpacing: '0.04em',
                  margin: '0 0 10px 0',
                  lineHeight: 1.15,
                  textShadow: '0 2px 8px rgba(0,0,0,0.25)',
                }}>
                  {slide.title}
                </h1>

                {/* Subtitle */}
                <p style={{
                  color: slide.subtitleColor,
                  fontSize: 'clamp(0.85rem, 2vw, 1.1rem)',
                  fontFamily: slide.subtitleFont,
                  fontWeight: 500,
                  margin: '0 0 28px 0',
                  letterSpacing: '0.15em',
                  textTransform: slide.subtitleTransform as any,
                  textShadow: '0 1px 4px rgba(0,0,0,0.2)',
                }}>
                  {slide.subtitle}
                </p>

                {/* Shop button link */}
                <Link href={slide.link} style={{ textDecoration: 'none' }}>
                  <button style={{
                    background: slide.buttonBg,
                    color: '#fff',
                    border: 'none',
                    padding: '12px 36px',
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1A1816')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = slide.buttonBg)}
                  >
                    Explore Now
                  </button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Chevrons (slider arrows) */}
      {/* Left Chevron */}
      <button
        onClick={() => {
          setCurrentHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
        }}
        className="hero-arrow"
        style={{
          position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, width: 44, height: 44, borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#fff',
        }}
        aria-label="Previous Banner"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      {/* Right Chevron */}
      <button
        onClick={() => {
          setCurrentHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
        }}
        className="hero-arrow"
        style={{
          position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, width: 44, height: 44, borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#fff',
        }}
        aria-label="Next Banner"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Bottom Dot Nav Indicators */}
      <div style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: 10,
        zIndex: 10,
      }}>
        {HERO_SLIDES.map((_, idx) => {
          const isSelected = idx === currentHeroSlide;
          return (
            <button
              key={idx}
              onClick={() => setCurrentHeroSlide(idx)}
              className="hero-dot"
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                border: 'none',
                background: isSelected ? '#C41030' : 'rgba(255, 255, 255, 0.4)',
                boxShadow: isSelected ? '0 0 6px #C41030' : 'none',
                cursor: 'pointer',
                padding: 0,
              }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          );
        })}
      </div>
    </section>
  );
}
