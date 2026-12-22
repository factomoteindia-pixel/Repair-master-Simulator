import {
  Hand,
  Keyboard,
  MousePointerClick,
  Store,
  Wrench,
} from 'lucide-react';
import { CoinSvg } from './ToolIcons';

interface TitleScreenProps {
  coins: number;
  totalRepairs: number;
  onStart: () => void;
  onOpenShelf: () => void;
  onOpenShop: () => void;
}

export function TitleScreen({
  coins,
  totalRepairs,
  onStart,
  onOpenShelf,
  onOpenShop,
}: TitleScreenProps) {
  return (
    <main className="relative w-full h-full overflow-hidden bg-[#1d150e] select-none">
      {/* Sunlit vintage repair workshop key art backdrop */}
      <img
        src="./src/assets/images/title_key_art_1797932229743.jpg"
        alt="Sunlit vintage repair workshop with a warm glowing brass table lamp and watchmaker tools"
        referrerPolicy="no-referrer"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Warm dark espresso vignette on left so gold typography & glass buttons pop cleanly */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#1c130c]/95 via-[#261a10]/82 via-[46%] to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#160f0a]/90 via-[#1b120b]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#17100a]/65 to-transparent"
      />

      {/* Top-Left Status Badges: Coins & Restored Count */}
      <div className="absolute top-5 left-5 sm:top-6 sm:left-8 z-20 flex items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#362819]/90 border border-[#c79d4e]/55 shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
          <CoinSvg className="w-4 h-4 shrink-0" />
          <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-[#f8e1a6]">
            {coins}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#362819]/90 border border-[#c79d4e]/55 shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
          <Wrench className="w-3.5 h-3.5 text-[#ecc676] shrink-0" />
          <span className="text-[11px] sm:text-xs font-bold tracking-wider uppercase tabular-nums text-[#f8e1a6]">
            {totalRepairs} Restored
          </span>
        </div>
      </div>

      {/* Left-Aligned Hero Lockup */}
      <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-14 lg:px-16 pb-14 max-w-3xl">
        {/* Decorative golden divider & gear emblem */}
        <div aria-hidden="true" className="flex items-center gap-3 mb-2 w-full max-w-[360px]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c79b52]/75 to-[#f1cc7a]" />
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <path
              d="M18 4l2.3 3.4 4.1-.5 1 4 3.9 1.4-.5 4.1L32 18l-3.2 2.6.5 4.1-3.9 1.4-1 4-4.1-.5L18 32l-2.3-3.4-4.1.5-1-4-3.9-1.4.5-4.1L4 18l3.2-2.6-.5-4.1 3.9-1.4 1-4 4.1.5L18 4z"
              fill="#e4b963"
              stroke="#5c3b15"
              strokeWidth="1.5"
            />
            <circle cx="18" cy="18" r="7.5" fill="#2c1d10" />
            <path d="M18 13.5v9M13.5 18h9" stroke="#f6d88c" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c79b52]/75 to-[#f1cc7a]" />
        </div>

        {/* Gold Metallic Display Title */}
        <div className="mb-5">
          <h1
            className="text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-[0.03em] leading-[1.03] uppercase"
            style={{
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(180deg, #fff4cb 0%, #ecc575 46%, #b27e31 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              textShadow: 'none',
            }}
          >
            Repair Master
          </h1>

          <div className="flex items-center gap-4 mt-1.5 max-w-[520px]">
            <span
              className="text-xl sm:text-3xl font-medium uppercase tracking-[0.26em] text-[#f3e4c3] shrink-0"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}
            >
              Simulator
            </span>
          </div>
        </div>

        <p
          className="text-sm sm:text-[17px] text-[#efe3cf]/92 leading-relaxed max-w-lg mb-8"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}
        >
          Unscrew, brush, solder, and breathe warm life back into beloved vintage lamps, radios, cameras, and toys.
        </p>

        {/* Action Buttons Row: Continue Repair / Display Shelf / Workshop */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl bg-gradient-to-b from-[#f8d78e] via-[#e2a94d] to-[#bb7e2d] hover:brightness-105 active:scale-[0.98] border border-[#ffe9b3]/80 text-[#261708] font-bold text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_24px_rgba(235,176,78,0.45),0_10px_22px_rgba(16,10,4,0.42)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span>{totalRepairs > 0 ? 'Continue Repair' : 'Start Repair'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenShelf}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#43372f]/88 hover:bg-[#57483e]/95 border border-[#d6c2a8]/35 text-[#f7f0e4] font-semibold text-xs sm:text-[13px] tracking-wider uppercase shadow-[0_8px_20px_rgba(10,6,3,0.34)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="w-4 h-4 text-[#e7dccb] shrink-0"
            >
              {/* Outer cabinet frame */}
              <rect
                x="4"
                y="3.5"
                width="16"
                height="15"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              {/* Middle shelf divider */}
              <line
                x1="4"
                y1="11"
                x2="20"
                y2="11"
                stroke="currentColor"
                strokeWidth="2"
              />
              {/* Top shelf items (two small round pieces) */}
              <circle cx="9.2" cy="7.4" r="1.45" fill="currentColor" />
              <circle cx="13.8" cy="7.4" r="1.45" fill="currentColor" />
              {/* Bottom shelf items (wider display item + small piece) */}
              <rect x="7.2" y="13.2" width="5.4" height="3.2" rx="0.7" fill="currentColor" />
              <rect x="14.1" y="13.6" width="2.5" height="2.8" rx="0.6" fill="currentColor" />
              {/* Cabinet legs */}
              <path
                d="M6.8 18.5V20.6M17.2 18.5V20.6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Display Shelf</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#43372f]/88 hover:bg-[#57483e]/95 border border-[#d6c2a8]/35 text-[#f7f0e4] font-semibold text-xs sm:text-[13px] tracking-wider uppercase shadow-[0_8px_20px_rgba(10,6,3,0.34)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Store className="w-4 h-4 text-[#e7dccb] shrink-0" />
            <span>Workshop</span>
          </button>
        </div>
      </div>

      {/* Bottom Controls Legend Bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 sm:bottom-5 z-20 px-4 flex justify-center sm:justify-start sm:px-14 lg:px-16">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 py-2 rounded-xl bg-[#1d1611]/90 border border-[#dfd0b8]/22 text-[11px] sm:text-xs text-[#e9dcc6] shadow-[0_8px_22px_rgba(0,0,0,0.4)]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Hand className="w-3.5 h-3.5 text-[#ecc676]" />
            Tap screws
          </span>
          <span aria-hidden="true" className="text-[#c9b497]/45">·</span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <MousePointerClick className="w-3.5 h-3.5 text-[#ecc676]" />
            Drag to wipe
          </span>
          <span aria-hidden="true" className="text-[#c9b497]/45">·</span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Wrench className="w-3.5 h-3.5 text-[#ecc676]" />
            Hold to solder
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#c9b497]/45">·</span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Keyboard className="w-3.5 h-3.5 text-[#ecc676]" />
            Keys 1–5 tools
          </span>
          <span aria-hidden="true" className="text-[#c9b497]/45">·</span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <kbd className="px-1.5 py-0.5 rounded bg-[#3b2b18]/85 border border-[#e2a94d]/75 font-mono text-[10px] font-bold leading-none text-[#f6cf76] shadow-[0_0_8px_rgba(236,198,118,0.22)]">
              H
            </kbd>
            hint
          </span>
        </div>
      </div>
    </main>
  );
}
