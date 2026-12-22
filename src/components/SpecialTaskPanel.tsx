import { useState } from 'react';
import { RepairItemSpec, RepairSession } from '../game/types';
import { Check, RotateCw, Trash2, Zap } from 'lucide-react';

interface SpecialTaskPanelProps {
  spec: RepairItemSpec;
  session: RepairSession;
  hintActive: boolean;
  onConnectWire: (leftId: string, rightId: string) => void;
  onWireReplaceTap: (wireId: string) => void;
  onDialRotate: (dialId: string) => void;
}

export function SpecialTaskPanel({
  spec,
  session,
  hintActive,
  onConnectWire,
  onWireReplaceTap,
  onDialRotate,
}: SpecialTaskPanelProps) {
  const task = spec.specialTask;
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

  if (task.kind === 'wire-match') {
    const wires = task.wireMatches ?? [];
    // Shuffle visual order on right side deterministically so matching feels playful
    const rightOrder =
      wires.length === 3 ? [wires[2], wires[0], wires[1]] : [...wires].reverse();

    const leftIdxMap = new Map(wires.map((w, i) => [w.id, i]));
    const rightIdxMap = new Map(rightOrder.map((w, i) => [w.id, i]));

    const handleLeftClick = (id: string) => {
      if (session.specialState.matchedWireIds.includes(id)) return;
      setSelectedLeft((prev) => (prev === id ? null : id));
    };

    const handleRightClick = (rightId: string) => {
      if (!selectedLeft) return;
      onConnectWire(selectedLeft, rightId);
      setSelectedLeft(null);
    };

    const yPos = (idx: number) => 36 + idx * 64;

    return (
      <div
        role="region"
        aria-label={task.title}
        className="paper-panel animate-modal-in w-[min(92vw,460px)] rounded-2xl border-2 border-[#a88254] p-4 sm:p-5 shadow-[0_20px_48px_rgba(18,10,4,0.45)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#8c6438]">
              {task.badge}
            </p>
            <h3
              className="text-base sm:text-lg font-bold text-[#2b1d11]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {task.title}
            </h3>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#e8dcc6] text-[#4e3823]">
            {session.specialState.matchedWireIds.length}/{wires.length}
          </span>
        </div>

        <p className="text-xs text-[#69523c] mb-3">
          {selectedLeft
            ? 'Now tap the matching right terminal with the same color & letter.'
            : 'Tap a left terminal, then connect it to its matching right jack.'}
        </p>

        <div className="relative bg-[#2e241b] rounded-xl p-3 sm:p-4 overflow-hidden shadow-inner">
          {/* SVG curved wires connecting matched pins */}
          <svg
            viewBox="0 0 380 200"
            className="pointer-events-none absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
          >
            {wires.map((w) => {
              const matched = session.specialState.matchedWireIds.includes(w.id);
              if (!matched) return null;
              const y1 = yPos(leftIdxMap.get(w.id) ?? 0);
              const y2 = yPos(rightIdxMap.get(w.id) ?? 0);
              return (
                <g key={w.id}>
                  <path
                    d={`M 118 ${y1} C 185 ${y1}, 195 ${y2}, 262 ${y2}`}
                    fill="none"
                    stroke={w.color}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M 118 ${y1} C 185 ${y1}, 195 ${y2}, 262 ${y2}`}
                    fill="none"
                    stroke="#fff6e0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.45"
                  />
                </g>
              );
            })}
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-4">
            {/* Left Pins */}
            <div className="flex flex-col gap-4 w-[132px]">
              {wires.map((w) => {
                const matched = session.specialState.matchedWireIds.includes(w.id);
                const selected = selectedLeft === w.id;
                const suggest = hintActive && !matched && !selectedLeft;
                return (
                  <button
                    key={w.id}
                    type="button"
                    disabled={matched}
                    onClick={() => handleLeftClick(w.id)}
                    aria-label={`Left terminal ${w.label} (${w.symbol})`}
                    className={`h-11 px-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                      matched
                        ? 'bg-[#3e3429] text-[#d9c8ae] opacity-80 cursor-default'
                        : selected
                          ? 'bg-[#fff7e2] text-[#26190d] ring-2 ring-[#f3c861] scale-[1.03]'
                          : 'bg-[#463628] hover:bg-[#574434] text-[#f5ebd8]'
                    } ${suggest ? 'ring-2 ring-[#f3c861]' : ''}`}
                  >
                    <span className="text-[11px] font-semibold truncate">{w.label}</span>
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: w.color }}
                    >
                      {matched ? <Check className="w-3.5 h-3.5" /> : w.symbol}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Jacks */}
            <div className="flex flex-col gap-4 w-[132px]">
              {rightOrder.map((w) => {
                const matched = session.specialState.matchedWireIds.includes(w.id);
                const isHintTarget = selectedLeft === w.id && hintActive;
                return (
                  <button
                    key={w.id}
                    type="button"
                    disabled={matched}
                    onClick={() => handleRightClick(w.id)}
                    aria-label={`Right jack ${w.rightLabel} (${w.symbol})`}
                    className={`h-11 px-2.5 rounded-xl flex items-center justify-between gap-2 text-right transition cursor-pointer ${
                      matched
                        ? 'bg-[#3e3429] text-[#d9c8ae] opacity-80 cursor-default'
                        : selectedLeft
                          ? 'bg-[#54402f] hover:bg-[#69503b] text-[#f8efe0]'
                          : 'bg-[#423225] text-[#d9ccb8]'
                    } ${isHintTarget ? 'ring-2 ring-[#f3c861]' : ''}`}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: w.color }}
                    >
                      {matched ? <Check className="w-3.5 h-3.5" /> : w.symbol}
                    </span>
                    <span className="text-[11px] font-semibold truncate">{w.rightLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (task.kind === 'wire-replace') {
    const wires = task.wireReplaces ?? [];
    const doneCount = wires.filter((w) => session.specialState.wireStates[w.id] === 'new').length;

    return (
      <div
        role="region"
        aria-label={task.title}
        className="paper-panel animate-modal-in w-[min(92vw,450px)] rounded-2xl border-2 border-[#a88254] p-4 sm:p-5 shadow-[0_20px_48px_rgba(18,10,4,0.45)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#8c6438]">
              {task.badge}
            </p>
            <h3
              className="text-base sm:text-lg font-bold text-[#2b1d11]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {task.title}
            </h3>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#e8dcc6] text-[#4e3823]">
            {doneCount}/{wires.length}
          </span>
        </div>

        <p className="text-xs text-[#69523c] mb-3">
          Tap each damaged wire to pull it out, then tap the empty slot to install a fresh braided wire.
        </p>

        <div className="space-y-2.5">
          {wires.map((w) => {
            const state = session.specialState.wireStates[w.id] ?? 'old';
            return (
              <button
                key={w.id}
                type="button"
                disabled={state === 'new'}
                onClick={() => onWireReplaceTap(w.id)}
                aria-label={
                  state === 'old'
                    ? `Remove frayed ${w.label}`
                    : state === 'empty'
                      ? `Install fresh ${w.label}`
                      : `${w.label} replaced`
                }
                className={`w-full rounded-xl p-3 flex items-center justify-between gap-3 text-left transition border ${
                  state === 'new'
                    ? 'bg-[#eef6ee] border-[#7fb37a] cursor-default'
                    : state === 'empty'
                      ? 'bg-[#fff7e4] border-[#d9a43c] hover:bg-[#ffefc9] cursor-pointer'
                      : 'bg-[#fffaf2] border-[#d5c3a8] hover:bg-[#f6ebd7] cursor-pointer'
                } ${hintActive && state !== 'new' ? 'ring-2 ring-[#f3c861]' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: state === 'old' ? '#6d6257' : w.color }}
                  >
                    {state === 'new' ? (
                      <Check className="w-4 h-4" />
                    ) : state === 'old' ? (
                      <Trash2 className="w-3.5 h-3.5" />
                    ) : (
                      <Zap className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#2b1d11] leading-tight">
                      {w.label} ({w.symbol})
                    </p>
                    {/* Visual wire cable preview */}
                    <div className="mt-1.5 h-2.5 w-full max-w-[190px] rounded-full bg-[#30251c] flex items-center px-1 overflow-hidden">
                      {state === 'old' && (
                        <div className="w-full h-1.5 rounded-full bg-[repeating-linear-gradient(90deg,#706256_0,#706256_8px,#3d3025_8px,#3d3025_13px)]" />
                      )}
                      {state === 'empty' && (
                        <div className="w-full h-0.5 border-t border-dashed border-[#d9a43c]" />
                      )}
                      {state === 'new' && (
                        <div
                          className="w-full h-2 rounded-full shadow-inner"
                          style={{ backgroundColor: w.color }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 ${
                    state === 'new'
                      ? 'bg-[#d8ecd6] text-[#28542a]'
                      : state === 'empty'
                        ? 'bg-[#f5dba1] text-[#5e3f0e]'
                        : 'bg-[#e8dcc6] text-[#4c3724]'
                  }`}
                >
                  {state === 'new' ? 'Fresh Wire' : state === 'empty' ? 'Install Wire' : 'Remove Old'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Dial / Gear Alignment Puzzle
  const dials = task.puzzleDials ?? [];
  const alignedCount = dials.filter(
    (d) => ((session.specialState.dialAngles[d.id] ?? 0) % 360) === 0
  ).length;

  return (
    <div
      role="region"
      aria-label={task.title}
      className="paper-panel animate-modal-in w-[min(92vw,440px)] rounded-2xl border-2 border-[#a88254] p-4 sm:p-5 shadow-[0_20px_48px_rgba(18,10,4,0.45)]"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8c6438]">
            {task.badge}
          </p>
          <h3
            className="text-base sm:text-lg font-bold text-[#2b1d11]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {task.title}
          </h3>
        </div>
        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#e8dcc6] text-[#4e3823]">
          {alignedCount}/{dials.length}
        </span>
      </div>

      <p className="text-xs text-[#69523c] mb-4">
        Tap each brass dial to turn it clockwise until its bright marker lines up with the top arrow.
      </p>

      <div className="grid grid-cols-3 gap-3">
        {dials.map((d) => {
          const angle = (session.specialState.dialAngles[d.id] ?? 0) % 360;
          const aligned = angle === 0;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onDialRotate(d.id)}
              aria-label={`Rotate ${d.label} dial (${angle} degrees)`}
              className={`rounded-xl p-3 flex flex-col items-center gap-2 transition cursor-pointer border ${
                aligned
                  ? 'bg-[#eaf5ea] border-[#6fa86a]'
                  : 'bg-[#fffaf2] border-[#d6c4a9] hover:bg-[#f6ebd7]'
              } ${hintActive && !aligned ? 'ring-2 ring-[#f3c861]' : ''}`}
            >
              {/* Target top triangle arrow */}
              <span
                aria-hidden="true"
                className={`text-xs leading-none ${aligned ? 'text-[#2f7531]' : 'text-[#8f6c40]'}`}
              >
                ▼
              </span>

              {/* Rotating brass dial */}
              <span
                className="relative w-16 h-16 rounded-full border-[4px] flex items-center justify-center shadow-[0_6px_14px_rgba(24,14,6,0.28),inset_0_2px_4px_rgba(255,255,255,0.4)] transition-transform duration-200"
                style={{
                  backgroundColor: aligned ? '#4d8a55' : d.color,
                  borderColor: aligned ? '#2d5733' : '#4a321a',
                  transform: `rotate(${angle}deg)`,
                }}
              >
                <span className="absolute top-1 left-1/2 -translate-x-1/2 w-2.5 h-5 rounded-full bg-[#fff7dc] shadow-sm" />
                <span className="w-4 h-4 rounded-full bg-[#2c1f14]/80 border border-[#fff3cf]/50" />
              </span>

              <span className="text-[11px] font-bold text-[#2b1d11] leading-tight text-center">
                {d.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#6f573d]">
                {aligned ? (
                  <>
                    <Check className="w-3 h-3 text-[#2f7531]" /> Aligned
                  </>
                ) : (
                  <>
                    <RotateCw className="w-3 h-3" /> Tap
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
