import { useState } from 'react';
import { CUSTOMERS, ITEM_STORIES } from '../game/catalog';
import { RepairItemSpec, RepairSession } from '../game/types';
import { ItemArt } from './ItemArt';

interface CompletionModalProps {
  spec: RepairItemSpec;
  session: RepairSession;
  reward: { base: number; tip: number; total: number };
  onShelf: () => void;
  onNextItem: () => void;
  onReplay: () => void;
}

export function CompletionModal({
  spec,
  session,
  reward,
  onShelf,
  onNextItem,
  onReplay,
}: CompletionModalProps) {
  const [viewMode, setViewMode] = useState<'after' | 'before'>('after');
  const story = ITEM_STORIES[spec.id];
  const customer = CUSTOMERS[story.customer];
  const elapsedSec = Math.max(
    1,
    Math.round(((session.completedAt ?? Date.now()) - session.startedAt) / 1000)
  );
  const quickTip = Math.ceil(reward.tip * 0.55);
  const careTip = reward.tip - quickTip;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#1c2630]/62"
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-title"
    >
      {/* Crisp white camera flash just like the Cozy Repair completion moment */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-white animate-camera-flash z-50"
      />

      <div className="animate-modal-in w-full max-w-4xl grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr] gap-5 items-stretch">
        {/* Left: Before / After Polaroid Showcase + Happy Customer Quote */}
        <div className="paper-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#7b5d40] mb-0.5">
                {spec.year} · Photo saved to album
              </p>
              <h2
                id="completion-title"
                className="text-2xl font-semibold text-[#2c1f14]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {spec.name}
              </h2>
            </div>

            <div
              className="flex items-center p-1 rounded-lg bg-[#e5d9c3]"
              role="group"
              aria-label="Before and after comparison"
            >
              <button
                type="button"
                onClick={() => setViewMode('before')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  viewMode === 'before'
                    ? 'bg-[#fffaf0] text-[#2c1f14] shadow-sm'
                    : 'text-[#6c5540] hover:text-[#2c1f14]'
                }`}
              >
                Before
              </button>
              <button
                type="button"
                onClick={() => setViewMode('after')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  viewMode === 'after'
                    ? 'bg-[#fffaf0] text-[#2c1f14] shadow-sm'
                    : 'text-[#6c5540] hover:text-[#2c1f14]'
                }`}
              >
                After
              </button>
            </div>
          </div>

          <div
            className={`relative w-full h-52 sm:h-60 rounded-xl flex items-center justify-center p-3 transition-colors ${
              viewMode === 'after' ? 'bg-[#364d61]' : 'bg-[#5c5145]'
            }`}
          >
            <div className="w-full h-full max-w-[330px]">
              <ItemArt spec={spec} session={session} mode={viewMode} />
            </div>
            <span className="absolute bottom-2.5 left-3.5 text-xs font-medium text-[#f5ebda]/90">
              {viewMode === 'after' ? spec.testEffectLabel : 'Dusty, worn & unpowered'}
            </span>
          </div>

          {/* Customer Reaction Strip */}
          <div className="flex items-center gap-3.5 pt-1">
            <img
              src={customer.avatar}
              alt={customer.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover object-top border-2 border-[#b5946e] shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#5a3c1f]">{customer.name}</p>
              <p className="text-sm text-[#3c2b1c] leading-snug">{story.pickupLine}</p>
            </div>
          </div>
        </div>

        {/* Right: Scalloped Thermal Paper Receipt with PAID stamp */}
        <div className="flex flex-col justify-between">
          <div className="relative receipt-paper rounded-t-xl px-6 pt-5 pb-4">
            <div className="text-center border-b border-dashed border-[#c8bca4] pb-3 mb-3">
              <p className="font-mono text-base font-bold tracking-[0.14em] text-[#2c2117]">
                FIX-IT CORNER
              </p>
              <p className="font-mono text-[11px] text-[#7a664f] mt-0.5 tabular-nums">
                {spec.name} · {elapsedSec}s
              </p>
            </div>

            <div className="space-y-2 text-xs font-mono text-[#463626] mb-3">
              <p className="text-[10px] tracking-widest text-[#8f7a62] uppercase">Services</p>
              <div className="flex justify-between">
                <span>Teardown, clean & solder</span>
                <span className="tabular-nums font-semibold">${reward.base}.00</span>
              </div>

              <p className="text-[10px] tracking-widest text-[#8f7a62] uppercase pt-2">Tips</p>
              <div className="flex justify-between">
                <span>Quick service</span>
                <span className="tabular-nums">${quickTip}.00</span>
              </div>
              <div className="flex justify-between">
                <span>Careful work</span>
                <span className="tabular-nums">${careTip}.00</span>
              </div>
            </div>

            <div className="border-t border-dashed border-[#b6a78b] pt-2.5 flex items-baseline justify-between font-mono">
              <span className="text-sm font-bold tracking-wider">TOTAL</span>
              <span className="text-2xl font-bold tabular-nums text-[#264b2c]">
                ${reward.total}.00
              </span>
            </div>

            {/* Decorative barcode */}
            <div
              aria-hidden="true"
              className="mt-4 h-8 w-full opacity-75"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #332619 0 2px, transparent 2px 5px, #332619 5px 8px, transparent 8px 10px, #332619 10px 11px, transparent 11px 15px)',
              }}
            />
            <p className="text-center font-mono text-[11px] tracking-widest text-[#7a664f] mt-2">
              THANK YOU!
            </p>

            {/* Crimson rubber PAID stamp */}
            <div
              aria-label="Paid"
              className="animate-stamp-pop pointer-events-none absolute right-5 bottom-[92px] px-3 py-1 rounded border-[3px] border-[#b84135] text-[#b84135] font-mono text-sm font-bold tracking-[0.2em] opacity-90 bg-[#fdf9ee]/85"
            >
              PAID
            </div>
          </div>
          <div className="receipt-scallop" aria-hidden="true" />

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 mt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onShelf}
                className="px-4 py-2.5 rounded-xl bg-[#f6efe2] hover:bg-white text-[#352417] text-xs sm:text-sm font-semibold shadow-md transition cursor-pointer whitespace-nowrap"
              >
                View Shelf
              </button>
              <button
                type="button"
                onClick={onReplay}
                className="px-3.5 py-2.5 rounded-xl bg-[#3c2b1e]/80 hover:bg-[#3c2b1e] text-[#f7ebd8] text-xs sm:text-sm font-medium transition cursor-pointer whitespace-nowrap"
              >
                Redo
              </button>
            </div>
            <button
              type="button"
              data-start="true"
              onClick={onNextItem}
              className="px-6 py-2.5 rounded-xl bg-[#3c2718] hover:bg-[#523520] text-[#f9f1e2] text-sm font-semibold shadow-lg transition cursor-pointer whitespace-nowrap"
            >
              Next Customer ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
