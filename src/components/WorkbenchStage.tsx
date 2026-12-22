import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPhaseInstruction, getRepairPhase } from '../game/engine';
import { getGraphicsConfig } from '../game/graphics';
import { GraphicsTier, MatId, RepairItemSpec, RepairSession, ToolId } from '../game/types';
import { ItemArt } from './ItemArt';
import { SpecialTaskPanel } from './SpecialTaskPanel';

export interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
  dur: number;
}

interface WorkbenchStageProps {
  spec: RepairItemSpec;
  session: RepairSession;
  activeTool: ToolId;
  activeMat: MatId;
  graphicsTier: GraphicsTier;
  hintActive: boolean;
  screenShake: boolean;
  shakeTick: number;
  oneHandTap: boolean;
  colorblindSafe: boolean;
  toastMessage: string;
  onScrewTap: (screwId: string, x: number, y: number) => void;
  onPanelTap: (x: number, y: number) => void;
  onDirtInteract: (dirtId: string, x: number, y: number, isClick: boolean) => void;
  onPartTap: (x: number, y: number) => void;
  onConnectWire: (leftId: string, rightId: string, x: number, y: number) => void;
  onWireReplaceTap: (wireId: string, x: number, y: number) => void;
  onDialRotate: (dialId: string, x: number, y: number) => void;
  onSolderTick: (padId: string, dtSec: number, x: number, y: number) => void;
  onPowerTap: (x: number, y: number) => void;
  onSelectTool: (tool: ToolId) => void;
}

export function WorkbenchStage({
  spec,
  session,
  activeTool,
  activeMat,
  graphicsTier,
  hintActive,
  screenShake,
  shakeTick,
  oneHandTap,
  colorblindSafe,
  toastMessage,
  onScrewTap,
  onPanelTap,
  onDirtInteract,
  onPartTap,
  onConnectWire,
  onWireReplaceTap,
  onDialRotate,
  onSolderTick,
  onPowerTap,
  onSelectTool,
}: WorkbenchStageProps) {
  const phase = getRepairPhase(session);
  const instruction = getPhaseInstruction(phase, spec);
  const gfx = useMemo(() => getGraphicsConfig(graphicsTier), [graphicsTier]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const solderRef = useRef<{ padId: string; x: number; y: number } | null>(null);
  const solderIntervalRef = useRef<number | null>(null);
  const particleTimerRef = useRef<number | null>(null);
  const lastBrushRef = useRef(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextPid = useRef(1);
  const [shaking, setShaking] = useState(false);

  // Refs so memoized ItemArt callbacks remain stable across unrelated renders
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const oneHandTapRef = useRef(oneHandTap);
  oneHandTapRef.current = oneHandTap;
  const panelOpenRef = useRef(session.panelOpen);
  panelOpenRef.current = session.panelOpen;
  const onScrewTapRef = useRef(onScrewTap);
  onScrewTapRef.current = onScrewTap;
  const onPanelTapRef = useRef(onPanelTap);
  onPanelTapRef.current = onPanelTap;
  const onDirtInteractRef = useRef(onDirtInteract);
  onDirtInteractRef.current = onDirtInteract;
  const onPartTapRef = useRef(onPartTap);
  onPartTapRef.current = onPartTap;
  const onSolderTickRef = useRef(onSolderTick);
  onSolderTickRef.current = onSolderTick;
  const onPowerTapRef = useRef(onPowerTap);
  onPowerTapRef.current = onPowerTap;

  const dustMotes = useMemo(() => {
    if (!gfx.ambientMotes || gfx.moteCount <= 0) return [];
    return Array.from({ length: gfx.moteCount }).map((_, i) => ({
      id: i,
      left: `${10 + ((i * 37) % 82)}%`,
      top: `${16 + ((i * 53) % 68)}%`,
      size: 2.5 + (i % 3) * 1.5,
      dur: 6 + (i % 5) * 1.4,
      delay: (i * 0.7) % 4,
    }));
  }, [gfx.ambientMotes, gfx.moteCount]);

  const spawnBurst = useCallback(
    (clientX: number, clientY: number, color: string, baseCount = 8) => {
      if (gfx.maxParticles <= 0 || gfx.particleMultiplier <= 0) return;
      const count = Math.max(
        1,
        Math.min(gfx.maxParticles, Math.round(baseCount * gfx.particleMultiplier))
      );
      const rect = stageRef.current?.getBoundingClientRect();
      const ox = rect ? clientX - rect.left : 320;
      const oy = rect ? clientY - rect.top : 240;
      const fresh: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const dist = 22 + Math.random() * 44;
        fresh.push({
          id: nextPid.current++,
          x: ox,
          y: oy,
          dx: Math.cos(ang) * dist,
          dy: Math.sin(ang) * dist - 14,
          color,
          size: 5 + Math.random() * 4,
          dur: 0.42 + Math.random() * 0.2,
        });
      }
      setParticles((prev) => [...prev.slice(-(24 - Math.min(count, 24))), ...fresh]);
      // Single pooled cleanup timer avoids spawning dozens of overlapping timeouts
      if (particleTimerRef.current) window.clearTimeout(particleTimerRef.current);
      particleTimerRef.current = window.setTimeout(() => {
        setParticles([]);
        particleTimerRef.current = null;
      }, 700);
    },
    [gfx.maxParticles, gfx.particleMultiplier]
  );

  const spawnBurstRef = useRef(spawnBurst);
  spawnBurstRef.current = spawnBurst;

  const stopSolderLoop = useCallback(() => {
    solderRef.current = null;
    if (solderIntervalRef.current !== null) {
      window.clearInterval(solderIntervalRef.current);
      solderIntervalRef.current = null;
    }
  }, []);

  const startSolderLoop = useCallback((padId: string, x: number, y: number) => {
    solderRef.current = { padId, x, y };
    if (solderIntervalRef.current !== null) return;
    solderIntervalRef.current = window.setInterval(() => {
      if (!solderRef.current) {
        stopSolderLoop();
        return;
      }
      const cur = solderRef.current;
      onSolderTickRef.current(cur.padId, 0.085, cur.x, cur.y);
      if (Math.random() < 0.35) {
        spawnBurstRef.current(cur.x, cur.y, '#ffca6b', 2);
      }
    }, 85);
  }, [stopSolderLoop]);

  useEffect(() => {
    return () => {
      stopSolderLoop();
      if (particleTimerRef.current) window.clearTimeout(particleTimerRef.current);
    };
  }, [stopSolderLoop]);

  useEffect(() => {
    if (!screenShake || !gfx.animationsEnabled || shakeTick === 0) return;
    setShaking(true);
    const t = window.setTimeout(() => setShaking(false), 360);
    return () => window.clearTimeout(t);
  }, [shakeTick, screenShake, gfx.animationsEnabled]);

  const handleItemScrewTap = useCallback((id: string, x: number, y: number) => {
    onScrewTapRef.current(id, x, y);
    if (activeToolRef.current === 'screwdriver') spawnBurstRef.current(x, y, '#f0c45e', 6);
  }, []);

  const handleItemPanelTap = useCallback((x: number, y: number) => {
    onPanelTapRef.current(x, y);
    if (activeToolRef.current === 'parts') spawnBurstRef.current(x, y, '#f7ebd2', 8);
  }, []);

  const handleItemDirtInteract = useCallback(
    (id: string, x: number, y: number, isClick: boolean) => {
      const now = performance.now();
      if (!isClick && now - lastBrushRef.current < 55) return;
      lastBrushRef.current = now;
      onDirtInteractRef.current(id, x, y, isClick);
      if (activeToolRef.current === 'brush') spawnBurstRef.current(x, y, '#e3d5be', isClick ? 5 : 2);
    },
    []
  );

  const handleItemPartTap = useCallback((x: number, y: number) => {
    onPartTapRef.current(x, y);
    if (activeToolRef.current === 'parts' && panelOpenRef.current) {
      spawnBurstRef.current(x, y, '#ffdc7d', 10);
    }
  }, []);

  const handleItemSolderStart = useCallback(
    (padId: string, x: number, y: number) => {
      if (activeToolRef.current === 'solder') {
        onSolderTickRef.current(padId, oneHandTapRef.current ? 0.72 : 0.14, x, y);
        spawnBurstRef.current(x, y, '#ffb84d', 4);
        startSolderLoop(padId, x, y);
      } else {
        onSolderTickRef.current(padId, 0.01, x, y);
      }
    },
    [startSolderLoop]
  );

  const handleItemPowerTap = useCallback((x: number, y: number) => {
    onPowerTapRef.current(x, y);
    if (activeToolRef.current === 'power') spawnBurstRef.current(x, y, '#ffe58c', 14);
  }, []);

  const removedScrews = session.screws.filter((s) => s.removed).length;
  const isBlueprint = activeMat === 'blueprint';
  const isTeal = activeMat === 'teal';

  const tealMatClass =
    gfx.matGridDetail === 'flat'
      ? 'mat-teal-flat'
      : gfx.matGridDetail === 'basic'
        ? 'mat-teal-basic'
        : gfx.matGridDetail === 'standard'
          ? 'mat-teal-standard'
          : gfx.matGridDetail === 'ruler'
            ? 'mat-teal-ruler'
            : 'mat-teal';

  const matClass = isTeal
    ? tealMatClass
    : activeMat === 'linen'
      ? 'mat-linen'
      : activeMat === 'felt'
        ? 'mat-felt'
        : activeMat === 'slate'
          ? 'mat-slate'
          : activeMat === 'sage'
            ? 'mat-sage'
            : 'mat-blueprint';

  const matShadowStyle =
    graphicsTier === 'very-low'
      ? 'border border-[#0d524c]'
      : graphicsTier === 'low'
        ? 'shadow-[0_4px_10px_rgba(16,10,4,0.24)]'
        : graphicsTier === 'ultra'
          ? 'shadow-[0_16px_30px_rgba(14,8,2,0.46),inset_0_0_0_1.5px_rgba(235,255,250,0.26)]'
          : 'shadow-[0_12px_24px_rgba(18,10,4,0.38),inset_0_0_0_1px_rgba(230,255,250,0.16)]';

  const handleQuickStepLabel = () => {
    switch (phase) {
      case 'unscrew':
        return 'Loosen Next Screw';
      case 'open':
        return `Lift ${spec.coverLabel}`;
      case 'clean':
        return 'Wipe Grime';
      case 'swap':
        return `Fit ${spec.partShort}`;
      case 'special':
        return spec.specialTask.badge;
      case 'solder':
        return 'Solder Joint';
      case 'close':
        return `Close ${spec.coverLabel}`;
      case 'screw':
        return 'Tighten Next Screw';
      case 'test':
        return spec.testActionLabel;
      case 'complete':
        return 'Restored';
    }
  };

  const handleQuickStepClick = () => {
    const rect = stageRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.5 : 400;
    const cy = rect ? rect.top + rect.height * 0.48 : 300;
    if (phase === 'unscrew' || phase === 'screw') {
      const target = session.screws.find((s) =>
        phase === 'unscrew' ? !s.removed : s.removed || s.turns > 0.01
      );
      if (target) {
        onSelectTool('screwdriver');
        onScrewTap(target.id, cx, cy);
        spawnBurst(cx, cy, '#f0c45e', 5);
      }
      return;
    }
    if (phase === 'open' || phase === 'close') {
      onSelectTool('parts');
      onPanelTap(cx, cy);
      spawnBurst(cx, cy, '#f5e4c3', 7);
      return;
    }
    if (phase === 'clean') {
      const target = session.dirt.find((d) => d.opacity > 0.04);
      if (target) {
        onSelectTool('brush');
        onDirtInteract(target.id, cx, cy, true);
        spawnBurst(cx, cy, '#dfd1b8', 6);
      }
      return;
    }
    if (phase === 'swap') {
      onSelectTool('parts');
      onPartTap(cx, cy);
      spawnBurst(cx, cy, '#ffd978', 10);
      return;
    }
    if (phase === 'special') {
      onSelectTool('parts');
      const task = spec.specialTask;
      if (task.kind === 'wire-match') {
        const next = (task.wireMatches ?? []).find(
          (w) => !session.specialState.matchedWireIds.includes(w.id)
        );
        if (next) {
          onConnectWire(next.id, next.id, cx, cy);
          spawnBurst(cx, cy, next.color, 9);
        }
      } else if (task.kind === 'wire-replace') {
        const next = (task.wireReplaces ?? []).find(
          (w) => session.specialState.wireStates[w.id] !== 'new'
        );
        if (next) {
          onWireReplaceTap(next.id, cx, cy);
          spawnBurst(cx, cy, next.color, 9);
        }
      } else if (task.kind === 'puzzle') {
        const next = (task.puzzleDials ?? []).find(
          (d) => ((session.specialState.dialAngles[d.id] ?? 0) % 360) !== 0
        );
        if (next) {
          onDialRotate(next.id, cx, cy);
          spawnBurst(cx, cy, '#ffd978', 7);
        }
      }
      return;
    }
    if (phase === 'solder') {
      const target = session.solders.find((p) => !p.done);
      if (target) {
        onSelectTool('solder');
        onSolderTick(target.id, 0.75, cx, cy);
        spawnBurst(cx, cy, '#ffbc59', 8);
      }
      return;
    }
    if (phase === 'test') {
      onSelectTool('power');
      onPowerTap(cx, cy);
      spawnBurst(cx, cy, '#ffe58c', 14);
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full overflow-hidden flex items-center justify-center"
      onPointerUp={stopSolderLoop}
    >
      {/* Full-bleed rustic wooden plank workbench (Photoshop mockup) or optional blue desk */}
      {isBlueprint ? (
        <img
          src="./src/assets/images/blueprint_desk_bg_1797937668629.jpg"
          alt="Top-down blue drafting mat workbench with pencil cup and desk lamp"
          referrerPolicy="no-referrer"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : graphicsTier === 'very-low' ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#7a5234]"
        />
      ) : (
        <>
          <img
            src="./src/assets/images/workbench_wood_bg_1797932229448.jpg"
            alt="Warm rustic wooden workbench surface"
            referrerPolicy="no-referrer"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {gfx.ambientLighting && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  graphicsTier === 'ultra'
                    ? 'radial-gradient(ellipse at 50% 42%, rgba(255,232,182,0.18) 0%, rgba(28,16,8,0.06) 56%, rgba(16,9,4,0.42) 100%)'
                    : 'radial-gradient(ellipse at 50% 44%, rgba(255,230,180,0.08) 0%, rgba(22,12,5,0.28) 100%)',
              }}
            />
          )}
        </>
      )}

      {/* Large rounded teal/craft cutting mat centered on the wooden planks */}
      {!isBlueprint && (
        <div
          aria-hidden="true"
          data-mat={activeMat}
          className={`absolute w-[min(92vw,1180px)] h-[min(60vh,515px)] sm:h-[min(62vh,525px)] mt-2 rounded-[26px] sm:rounded-[30px] overflow-hidden ${matClass} ${matShadowStyle} pointer-events-none`}
        >
          {/* Specular glass/sunlight sheen on Very High and Ultra */}
          {gfx.glossSheen && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  graphicsTier === 'ultra'
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 34%, transparent 62%, rgba(0,22,20,0.16) 100%)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 48%, rgba(0,22,20,0.1) 100%)',
              }}
            />
          )}
        </div>
      )}

      {/* Floating dark pill action prompt directly above the teal cutting mat */}
      <div className="pointer-events-none fixed top-[120px] sm:top-[68px] left-1/2 -translate-x-1/2 z-20 text-center px-3">
        <p
          className={`inline-block px-5 py-1.5 rounded-full bg-[#2e261f]/76 text-sm sm:text-[17px] font-bold tracking-tight text-white whitespace-nowrap ${
            graphicsTier === 'very-low' ? '' : 'shadow-[0_6px_18px_rgba(14,10,6,0.28)]'
          }`}
        >
          {instruction}
        </p>
      </div>

      {/* Main Unobstructed Center Heirloom */}
      <div
        className={`relative z-10 w-[min(88vw,640px)] h-[min(48vh,380px)] sm:h-[min(56vh,435px)] mt-14 sm:mt-6 mb-14 flex items-center justify-center ${
          shaking ? 'animate-gentle-shake' : ''
        }`}
      >
        <div className="w-full h-full max-w-[580px] max-h-[410px]">
          <ItemArt
            spec={spec}
            session={session}
            mode="interactive"
            hintActive={hintActive}
            colorblindSafe={colorblindSafe}
            graphicsTier={graphicsTier}
            onScrewTap={handleItemScrewTap}
            onPanelTap={handleItemPanelTap}
            onDirtInteract={handleItemDirtInteract}
            onPartTap={handleItemPartTap}
            onSolderStart={handleItemSolderStart}
            onSolderEnd={stopSolderLoop}
            onPowerTap={handleItemPowerTap}
          />
        </div>

        {/* Interactive per-item specialty mini-task overlay */}
        {phase === 'special' && spec.specialTask.kind !== 'classic' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-2">
            <SpecialTaskPanel
              spec={spec}
              session={session}
              hintActive={hintActive}
              onConnectWire={(leftId, rightId) => {
                const rect = stageRef.current?.getBoundingClientRect();
                const cx = rect ? rect.left + rect.width * 0.5 : 400;
                const cy = rect ? rect.top + rect.height * 0.5 : 300;
                onConnectWire(leftId, rightId, cx, cy);
                if (leftId === rightId && activeTool === 'parts') {
                  spawnBurst(cx, cy, '#ffe082', 10);
                }
              }}
              onWireReplaceTap={(wireId) => {
                const rect = stageRef.current?.getBoundingClientRect();
                const cx = rect ? rect.left + rect.width * 0.5 : 400;
                const cy = rect ? rect.top + rect.height * 0.5 : 300;
                onWireReplaceTap(wireId, cx, cy);
                if (activeTool === 'parts') spawnBurst(cx, cy, '#ffd97d', 8);
              }}
              onDialRotate={(dialId) => {
                const rect = stageRef.current?.getBoundingClientRect();
                const cx = rect ? rect.left + rect.width * 0.5 : 400;
                const cy = rect ? rect.top + rect.height * 0.5 : 300;
                onDialRotate(dialId, cx, cy);
                if (activeTool === 'parts') spawnBurst(cx, cy, '#ffe082', 6);
              }}
            />
          </div>
        )}

        {/* One-handed accessible button when toggled on */}
        {oneHandTap && phase !== 'complete' && (
          <button
            type="button"
            onClick={handleQuickStepClick}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-[#fffaf0] hover:bg-white text-[#2c2117] text-xs font-semibold shadow-lg cursor-pointer whitespace-nowrap"
          >
            {handleQuickStepLabel()}
          </button>
        )}

        {/* Gentle feedback toast */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute -bottom-10 left-1/2 animate-toast-pop px-4 py-1.5 rounded-lg bg-[#fffaf0] text-[#352517] text-xs font-semibold shadow-[0_6px_18px_rgba(14,26,38,0.34)] whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </div>

      {/* Bottom-Left Compact Spare Part Tag */}
      <div className="hidden sm:flex flex-col items-start fixed bottom-4 left-5 z-20 pointer-events-none">
        <div className="paper-panel rounded-2xl px-4 py-2.5 border border-[#b5946e]">
          <p className="text-[10px] font-bold tracking-wider text-[#7f6041] uppercase leading-none">
            Spare Part
          </p>
          <p className="text-sm font-bold text-[#2c1e12] mt-1">
            {session.partSwapped ? `${spec.partShort} Installed ✓` : spec.partName}
          </p>
        </div>
      </div>

      {/* Bottom-Right Magnetic Brass Screw Bowl (screws lined up neatly like the mockup!) */}
      <div
        aria-label={`Brass screw tray: ${removedScrews} screws held`}
        className="hidden sm:flex flex-col items-center justify-center fixed bottom-3.5 right-6 z-20 magnetic-bowl w-[108px] h-[108px] rounded-full pointer-events-none"
      >
        <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[78px]">
          {removedScrews === 0 ? (
            <span className="text-[11px] font-medium text-[#e4d5be]/65">Tray</span>
          ) : (
            Array.from({ length: removedScrews }).map((_, i) => (
              <span
                key={i}
                className="relative w-[18px] h-[18px] rounded-full bg-gradient-to-br from-[#f2ce78] to-[#b88935] shadow-[inset_0_-2px_0_#6b4b19,0_2px_4px_rgba(0,0,0,0.45)] flex items-center justify-center"
              >
                <span className="absolute w-2.5 h-[2px] bg-[#3a2811] rounded-full" />
                <span className="absolute h-2.5 w-[2px] bg-[#3a2811] rounded-full" />
              </span>
            ))
          )}
        </div>
      </div>

      {/* Drifting sunlit dust motes on Very High & Ultra graphics */}
      {dustMotes.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {dustMotes.map((m) => (
            <span
              key={m.id}
              className="absolute rounded-full bg-[#fff5cf]/70 animate-mote-drift"
              style={
                {
                  left: m.left,
                  top: m.top,
                  width: m.size,
                  height: m.size,
                  '--mdur': `${m.dur}s`,
                  animationDelay: `${m.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Soft pooled particle bursts */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full animate-particle-pop"
            style={
              {
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                '--dx': `${p.dx}px`,
                '--dy': `${p.dy}px`,
                '--dur': `${p.dur}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
