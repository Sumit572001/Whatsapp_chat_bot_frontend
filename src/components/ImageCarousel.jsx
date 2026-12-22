import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Single-image horizontal swipeable/scrollable carousel slider.
 * Renders 1 image full-width at a time; supports touch/trackpad scroll, arrow navigation, and dot indicators.
 */
export default function ImageCarousel({
  images = [],
  heightClass = 'h-44',
  wrapperClassName = '',
  altPrefix = 'Attachment',
  hideOnError = false
}) {
  const list = Array.isArray(images) ? images.filter(Boolean) : [];
  const trackRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  if (list.length === 0) return null;

  if (list.length === 1) {
    return (
      <div className={`w-full ${heightClass} bg-stone-100 overflow-hidden ${wrapperClassName}`}>
        <img
          src={list[0]}
          alt={altPrefix}
          className="w-full h-full object-cover"
          onError={hideOnError ? (e) => { e.target.style.display = 'none'; } : undefined}
        />
      </div>
    );
  }

  const clampedIdx = Math.min(activeIdx, list.length - 1);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    const bounded = Math.max(0, Math.min(list.length - 1, next));
    if (bounded !== activeIdx) {
      setActiveIdx(bounded);
    }
  };

  const scrollToSlide = (idx, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const el = trackRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(list.length - 1, idx));
    el.scrollTo({ left: target * el.clientWidth, behavior: 'smooth' });
    setActiveIdx(target);
  };

  return (
    <div className={`relative w-full ${heightClass} bg-stone-100 overflow-hidden group ${wrapperClassName}`}>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {list.map((url, idx) => (
          <div key={`${url}-${idx}`} className="w-full h-full shrink-0 snap-center">
            <img
              src={url}
              alt={`${altPrefix} ${idx + 1}`}
              className="w-full h-full object-cover select-none"
              draggable={false}
              onError={hideOnError ? (e) => { e.target.style.display = 'none'; } : undefined}
            />
          </div>
        ))}
      </div>

      {/* Top-right slide counter */}
      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-900/65 text-white text-[10px] font-semibold pointer-events-none">
        {clampedIdx + 1} / {list.length}
      </div>

      {/* Left / Right arrows */}
      {clampedIdx > 0 && (
        <button
          type="button"
          onClick={(e) => scrollToSlide(clampedIdx - 1, e)}
          aria-label="Previous image"
          className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-900/55 hover:bg-slate-900/80 text-white flex items-center justify-center shadow-sm transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}
      {clampedIdx < list.length - 1 && (
        <button
          type="button"
          onClick={(e) => scrollToSlide(clampedIdx + 1, e)}
          aria-label="Next image"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-900/55 hover:bg-slate-900/80 text-white flex items-center justify-center shadow-sm transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Bottom dot indicators */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-900/45">
        {list.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => scrollToSlide(idx, e)}
            aria-label={`View image ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === clampedIdx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
