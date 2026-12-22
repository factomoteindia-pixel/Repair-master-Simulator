import { useState } from 'react';
import { CUSTOMERS, ITEM_BY_ID, ITEM_STORIES } from '../game/catalog';
import { ItemId } from '../game/types';

interface ShopCounterScreenProps {
  itemId: ItemId;
  day: number;
  onAccept: () => void;
  onOpenShelf: () => void;
  onBackTitle: () => void;
}

export function ShopCounterScreen({
  itemId,
  day,
  onAccept,
  onOpenShelf,
  onBackTitle,
}: ShopCounterScreenProps) {
  const story = ITEM_STORIES[itemId];
  const customer = CUSTOMERS[story.customer];
  const spec = ITEM_BY_ID[itemId];
  const [lineIndex, setLineIndex] = useState(0);
  const isLastLine = lineIndex >= story.dropLines.length - 1;

  const handleAdvance = () => {
    if (isLastLine) {
      onAccept();
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#3a2719] select-none">
      {/* Sunlit panoramic shop window backdrop */}
      <img
        src="./src/assets/images/shop_counter_bg_1797937666599.jpg"
        alt="Warm wooden repair shop window looking out onto a sunny pastel street"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#24160b]/75 via-[#2c1c0f]/30 to-transparent pointer-events-none"
      />

      {/* Top HUD Bar: Day Calendar (left) + Clock & Skip (right) */}
      <div className="fixed top-4 inset-x-5 sm:top-5 sm:inset-x-7 z-20 flex items-start justify-between gap-4">
        {/* Flip-style Day Calendar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackTitle}
            aria-label="Back to title screen"
            className="paper-panel rounded-xl overflow-hidden w-16 sm:w-[70px] border-2 border-[#754c24] shadow-[0_8px_20px_rgba(22,12,5,0.35)] cursor-pointer hover:brightness-105 transition"
          >
            <div className="h-3.5 bg-[#8f5e36] flex items-center justify-around px-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e8dcc8]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#e8dcc8]" />
            </div>
            <div className="py-1 text-center bg-[#f8f1e2]">
              <p className="text-[9px] font-semibold tracking-wider text-[#8c6438] leading-none">DAY</p>
              <p className="text-xl font-bold tabular-nums text-[#2c1e12] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                {day}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenShelf}
            className="paper-panel px-3.5 py-2 rounded-xl text-xs font-semibold text-[#3c2718] border border-[#b5946e] hover:bg-[#fffaf0] transition cursor-pointer whitespace-nowrap"
          >
            Shelf & Catalog
          </button>
        </div>

        {/* Warm Digital Clock + Skip */}
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl px-3.5 py-2 bg-[#2d2118] border-2 border-[#6b4d32] shadow-[0_8px_18px_rgba(20,12,6,0.35)]">
            <span className="font-mono text-base sm:text-lg font-semibold tracking-widest text-[#f5b461] tabular-nums">
              {story.timeSlot}
            </span>
          </div>
          <button
            type="button"
            onClick={onAccept}
            className="px-3.5 py-2 rounded-xl bg-[#f6eee0]/90 hover:bg-[#fff9ef] text-[#352417] text-xs font-semibold border border-[#a58662] shadow-md transition cursor-pointer whitespace-nowrap"
          >
            Skip ›
          </button>
        </div>
      </div>

      {/* Centered Customer Portrait inside the Shop Window + Parcel Box */}
      <div className="absolute inset-x-0 bottom-[21%] sm:bottom-[23%] top-[12%] flex items-end justify-center pointer-events-none z-10 px-6">
        <div className="relative flex items-end justify-center gap-5 sm:gap-8">
          {/* Framed character bust seamlessly resting on the window counter */}
          <div className="animate-float-slow w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full overflow-hidden border-[5px] border-[#f6ede0] shadow-[0_18px_42px_rgba(22,12,4,0.38)] bg-[#f6efe2]">
            <img
              src={customer.avatar}
              alt={`${customer.name}, ${customer.role}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          {/* Cute Cozy Repair Parcel Box resting on the wooden counter */}
          <div className="hidden sm:flex flex-col items-center justify-center w-36 h-24 rounded-md bg-[#c9955d] border-[3px] border-[#6e4621] shadow-[0_12px_26px_rgba(22,12,4,0.42)] mb-3 rotate-[-2deg]">
            <div className="w-full h-3.5 bg-[#b37e47] border-b-2 border-[#6e4621]" />
            <div className="flex-1 flex flex-col items-center justify-center px-2">
              <span className="text-[10px] font-bold tracking-wider text-[#4e3015] uppercase">
                {spec.partShort}
              </span>
              <span className="text-[11px] font-semibold text-[#331f0d] truncate max-w-[116px]">
                {spec.name}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Landscape Rounded Dialogue Bubble */}
      <div className="fixed inset-x-0 bottom-5 sm:bottom-7 z-20 px-4 sm:px-10 flex justify-center">
        <div className="relative w-full max-w-3xl">
          {/* Speaker Name Tab */}
          <div
            className="inline-flex items-center px-4 py-1.5 rounded-t-xl text-sm font-semibold text-[#fff9ee] border-[2.5px] border-b-0 border-[#4d2f18] ml-5 relative z-10 -mb-[2px]"
            style={{ backgroundColor: customer.accent }}
          >
            {customer.name}
          </div>

          {/* Cream Story Box */}
          <div className="dialogue-box rounded-2xl rounded-tl-md px-5 py-4 sm:px-7 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] sm:text-lg font-medium text-[#352314] leading-relaxed">
                {story.dropLines[lineIndex]}
              </p>
              <p className="text-xs text-[#7f6041] mt-1.5 tabular-nums">
                {customer.role} · Bringing {spec.name} ({lineIndex + 1}/{story.dropLines.length})
              </p>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={handleAdvance}
              className="px-6 py-3 rounded-xl bg-[#3c2718] hover:bg-[#523520] active:scale-[0.98] text-[#f9f1e2] text-sm font-semibold shadow-[0_8px_20px_rgba(32,19,9,0.28)] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              {isLastLine ? 'Accept Repair' : 'Next ›'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
