import { useState } from 'react';
import { RepairItemSpec } from '../game/types';

interface UnboxingStageProps {
  spec: RepairItemSpec;
  onOpen: () => void;
}

export function UnboxingStage({ spec, onOpen }: UnboxingStageProps) {
  const [opening, setOpening] = useState(false);

  const handleTap = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 460);
  };

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col items-center justify-center select-none">
      {/* Crisp Blue Drafting Cutting Mat backdrop */}
      <img
        src="./src/assets/images/blueprint_desk_bg_1797937668629.jpg"
        alt="Top-down sky blue drafting mat workbench with desk lamp and pencil cup"
        referrerPolicy="no-referrer"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#1a2b38]/12 pointer-events-none"
      />

      {/* Crisp Floating Prompt */}
      <p
        className="relative z-10 mb-6 text-xl sm:text-2xl font-semibold text-white"
        style={{ textShadow: '0 2px 8px rgba(14,32,52,0.55)' }}
      >
        {opening ? `Opening ${spec.name}…` : 'Open the box'}
      </p>

      {/* Interactive Corrugated Parcel Box */}
      <button
        type="button"
        data-start="true"
        onClick={handleTap}
        aria-label={`Open parcel box containing ${spec.name}`}
        className={`relative z-10 w-[290px] sm:w-[360px] h-[196px] sm:h-[234px] rounded-xl bg-[#c9965d] border-[4px] border-[#6e4520] shadow-[0_18px_36px_rgba(16,28,42,0.42)] transition-[transform,opacity] duration-500 cursor-pointer flex items-center justify-center ${
          opening ? 'scale-110 opacity-0' : 'hover:scale-[1.03] active:scale-[0.98]'
        }`}
      >
        {/* Packing tape seam */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-9 bg-[#e6d1a8]/90 border-y-2 border-[#b2915c] flex items-center justify-center px-5">
          <span className="text-[11px] font-bold tracking-[0.14em] text-[#6d451e] whitespace-nowrap">
            HANDLE WITH CARE
          </span>
        </div>

        {/* Shipping sticker corner */}
        <div className="absolute top-4 left-4 px-2.5 py-1.5 rounded bg-[#f7efe0] border border-[#b99b73] shadow-sm text-left">
          <p className="text-[9px] font-mono text-[#7c5c39] leading-none">REPAIR TICKET</p>
          <p className="text-xs font-semibold text-[#2d1e12] mt-0.5">{spec.name}</p>
        </div>

        {/* Fragile stamp corner */}
        <div className="absolute bottom-4 right-4 px-2.5 py-1 rounded border-2 border-[#a84432] text-[#a84432] text-[10px] font-bold tracking-widest rotate-[-6deg] bg-[#fdf5e6]/80">
          FRAGILE
        </div>

        {/* Top/Bottom flap crease lines */}
        <div
          className={`absolute inset-x-3 top-2 h-[42%] rounded-t bg-[#d29f66]/45 border-b border-[#7a4e26]/30 transition-transform duration-300 origin-top ${
            opening ? '-scale-y-50 opacity-50' : ''
          }`}
        />
        <div
          className={`absolute inset-x-3 bottom-2 h-[42%] rounded-b bg-[#bd884f]/35 border-t border-[#7a4e26]/30 transition-transform duration-300 origin-bottom ${
            opening ? '-scale-y-50 opacity-50' : ''
          }`}
        />
      </button>

      <p
        className="relative z-10 mt-6 text-xs sm:text-sm text-[#eef7ff]"
        style={{ textShadow: '0 1px 4px rgba(12,26,42,0.65)' }}
      >
        Tap the parcel to unwrap your next repair
      </p>
    </div>
  );
}
