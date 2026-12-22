import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ITEM_BY_ID, REPAIR_ITEMS, TOOL_ORDER } from './game/catalog';
import { workshopAudio } from './game/audio';
import {
  advanceSolderPad,
  connectWirePair,
  createRepairSession,
  getProgressSnapshot,
  getRecommendedTool,
  getRepairPhase,
  interactWithPanel,
  interactWithScrew,
  interactWireReplace,
  purchaseOrSelectMat,
  purchaseOrToggleDecor,
  purchaseToolUpgrade,
  recordRepairCompletion,
  rotatePuzzleDial,
  swapReplacementPart,
  toggleShelfItem,
  triggerPowerTest,
  wipeDirtPatch,
} from './game/engine';
import { detectRecommendedGraphics } from './game/graphics';
import { loadSaveData, persistSaveData } from './game/persistence';
import {
  AppScreen,
  DecorId,
  GraphicsTier,
  ItemId,
  MatId,
  RepairActionResult,
  RepairPhase,
  SaveData,
  ToolId,
} from './game/types';
import { CompletionModal } from './components/CompletionModal';
import { ShelfCatalogModal } from './components/ShelfCatalogModal';
import { ShopCounterScreen } from './components/ShopCounterScreen';
import { ShopSettingsModal } from './components/ShopSettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { ToolSvgIcon } from './components/ToolIcons';
import { UnboxingStage } from './components/UnboxingStage';
import { WorkbenchStage } from './components/WorkbenchStage';
import {
  ClipboardList,
  Home,
  Lightbulb,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';

function getInitialScreen(): AppScreen {
  if (typeof window === 'undefined') return 'title';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'playing';
  return 'title';
}

function getNextItemId(current: ItemId, save: SaveData): ItemId {
  const uncompleted = REPAIR_ITEMS.find(
    (i) => i.id !== current && !save.completedItems[i.id]
  );
  if (uncompleted) return uncompleted.id;
  const idx = REPAIR_ITEMS.findIndex((i) => i.id === current);
  return REPAIR_ITEMS[(idx + 1) % REPAIR_ITEMS.length].id;
}

function getPhaseBadgeLabel(phase: RepairPhase): string {
  switch (phase) {
    case 'unscrew':
    case 'open':
      return 'Take apart';
    case 'clean':
      return 'Clean';
    case 'swap':
      return 'Replace part';
    case 'special':
      return 'Special task';
    case 'solder':
      return 'Solder';
    case 'close':
    case 'screw':
      return 'Reassemble';
    case 'test':
      return 'Test power';
    case 'complete':
      return 'Done';
  }
}

export default function App() {
  const [initialState] = useState(() => {
    const initialSave = loadSaveData();
    const firstUnfinished = REPAIR_ITEMS.find((i) => !initialSave.completedItems[i.id]);
    const itemId: ItemId = firstUnfinished ? firstUnfinished.id : 'brass-lamp';
    return { save: initialSave, itemId };
  });
  const [save, setSave] = useState<SaveData>(initialState.save);
  const [screen, setScreen] = useState<AppScreen>(() => getInitialScreen());
  const [activeItemId, setActiveItemId] = useState<ItemId>(initialState.itemId);
  const [session, setSession] = useState(() => createRepairSession(initialState.itemId));
  const [activeTool, setActiveTool] = useState<ToolId>('screwdriver');

  // Preload heavy scene backdrops gently after first paint so screen transitions don't hitch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const src of [
        './src/assets/images/shop_counter_bg_1797937666599.jpg',
        './src/assets/images/blueprint_desk_bg_1797937668629.jpg',
        './src/assets/images/workbench_wood_bg_1797932229448.jpg',
        './src/assets/images/shelf_wall_bg_1797932230144.jpg',
      ]) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);
  const [overlay, setOverlay] = useState<
    | null
    | { kind: 'shelf'; tab: 'shelf' | 'catalog' }
    | { kind: 'shop'; tab: 'upgrades' | 'decor' | 'graphics' | 'settings' }
  >(null);
  const [homeConfirmOpen, setHomeConfirmOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [hintActive, setHintActive] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [lastReward, setLastReward] = useState({ base: 40, tip: 15, total: 55 });

  const recommendedGraphics = useMemo<GraphicsTier>(() => detectRecommendedGraphics(), []);
  const resolvedGraphics: GraphicsTier = save.settings.graphicsAuto
    ? recommendedGraphics
    : save.settings.graphicsQuality;

  const toastTimer = useRef<number | null>(null);
  const idleTimer = useRef<number | null>(null);
  const activeSpec = ITEM_BY_ID[activeItemId];
  const progress = useMemo(() => getProgressSnapshot(session), [session]);
  const recommendedTool = useMemo(() => getRecommendedTool(progress.phase), [progress.phase]);
  const currentDay = Math.max(1, save.totalRepairs + 1);

  // Mirror state and graphics quality to DOM dataset for CSS rules & checks
  useEffect(() => {
    const state = screen === 'complete' ? 'gameover' : screen;
    document.body.dataset.state = state;
  }, [screen]);

  useEffect(() => {
    document.documentElement.dataset.graphics = resolvedGraphics;
  }, [resolvedGraphics]);

  // Sync audio & persistence whenever save changes
  useEffect(() => {
    workshopAudio.setEnabled(save.settings.sound);
    workshopAudio.setMusicEnabled(save.settings.music);
    workshopAudio.setHapticsEnabled(save.settings.haptics);
    persistSaveData(save);
  }, [save]);

  // Unlock background lo-fi soundtrack on first user gesture & stop on unmount
  useEffect(() => {
    const unlockAudio = () => {
      workshopAudio.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      workshopAudio.stopMusic();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    if (!msg) return;
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const resetIdleTimer = useCallback(() => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    if (screen !== 'playing' || overlay || homeConfirmOpen) return;
    idleTimer.current = window.setTimeout(() => {
      setHintActive(true);
    }, 9000);
  }, [screen, overlay, homeConfirmOpen]);

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [resetIdleTimer, session, activeTool]);

  const enterWorkbench = useCallback(
    (itemId?: ItemId) => {
      const targetId = itemId ?? activeItemId;
      setActiveItemId(targetId);
      setSession(createRepairSession(targetId));
      setActiveTool('screwdriver');
      setHintActive(false);
      setOverlay(null);
      setScreen('playing');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      showToast(`Restoring ${ITEM_BY_ID[targetId].name}`);
    },
    [activeItemId, showToast]
  );

  const openCustomerCounter = useCallback((itemId?: ItemId) => {
    const targetId = itemId ?? activeItemId;
    setActiveItemId(targetId);
    setOverlay(null);
    setScreen('counter');
    workshopAudio.playToolSelect();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [activeItemId]);

  const handleOpenBox = useCallback(() => {
    workshopAudio.playPanel(true);
    enterWorkbench(activeItemId);
  }, [activeItemId, enterWorkbench]);

  const applyResult = useCallback(
    (res: RepairActionResult) => {
      setSession(res.session);
      if (res.kind !== 'noop') {
        resetIdleTimer();
        if (res.kind === 'step-complete' || res.kind === 'repair-complete') {
          setHintActive(false);
        }
      }

      if (res.shake) {
        setShakeTick((n) => n + 1);
      }

      if (res.message) showToast(res.message);

      switch (res.sound) {
        case 'screw':
          workshopAudio.playScrew('turn');
          break;
        case 'screw-out':
          workshopAudio.playScrew('out');
          break;
        case 'screw-in':
          workshopAudio.playScrew('in');
          break;
        case 'panel-open':
          workshopAudio.playPanel(true);
          break;
        case 'panel-close':
          workshopAudio.playPanel(false);
          break;
        case 'brush':
          workshopAudio.playBrush();
          break;
        case 'part-snap':
          workshopAudio.playPartSnap();
          break;
        case 'solder':
          workshopAudio.playSolder(false);
          break;
        case 'solder-done':
          workshopAudio.playSolder(true);
          break;
        case 'nudge':
          workshopAudio.playNudge();
          break;
        case 'test':
          workshopAudio.playItemTest(res.session.itemId);
          break;
        case 'complete': {
          workshopAudio.playCompleteFanfare(res.session.itemId);
          const { save: updated, reward } = recordRepairCompletion(save, res.session);
          setSave(updated);
          setLastReward(reward);
          window.setTimeout(() => setScreen('complete'), 780);
          break;
        }
        default:
          break;
      }

      if (res.phaseChanged && res.kind === 'step-complete') {
        const nextRec = getRecommendedTool(getRepairPhase(res.session));
        if (nextRec !== activeTool) {
          setActiveTool(nextRec);
        }
      }
    },
    [activeTool, resetIdleTimer, save, showToast]
  );

  const handleSelectTool = useCallback(
    (tool: ToolId) => {
      setActiveTool(tool);
      workshopAudio.playToolSelect();
      resetIdleTimer();
    },
    [resetIdleTimer]
  );

  const handleHintClick = useCallback(() => {
    setHintActive(true);
    setActiveTool(recommendedTool);
    setSession((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
    workshopAudio.playToolSelect();
    showToast(`Try the glowing part with ${TOOL_ORDER.find((t) => t.id === recommendedTool)?.name}.`);
  }, [recommendedTool, showToast]);

  const handleToggleSound = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, sound: !prev.settings.sound },
    }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (homeConfirmOpen) {
          setHomeConfirmOpen(false);
          return;
        }
        if (overlay) setOverlay(null);
        return;
      }
      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        if (!overlay && !homeConfirmOpen) {
          e.preventDefault();
          openCustomerCounter();
        }
        return;
      }
      if (screen === 'playing' && !overlay && !homeConfirmOpen) {
        if (e.key >= '1' && e.key <= '5') {
          const tool = TOOL_ORDER[Number(e.key) - 1]?.id;
          if (tool) handleSelectTool(tool);
        } else if (e.key.toLowerCase() === 'h') {
          handleHintClick();
        } else if (e.key.toLowerCase() === 'm') {
          handleToggleSound();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, overlay, homeConfirmOpen, openCustomerCounter, handleSelectTool, handleHintClick, handleToggleSound]);

  const handleScrewTap = useCallback(
    (screwId: string) => {
      applyResult(interactWithScrew(session, screwId, activeTool, save.toolTiers.screwdriver));
    },
    [session, activeTool, save.toolTiers.screwdriver, applyResult]
  );

  const handlePanelTap = useCallback(() => {
    applyResult(interactWithPanel(session, activeTool));
  }, [session, activeTool, applyResult]);

  const handleDirtInteract = useCallback(
    (dirtId: string, _x: number, _y: number, isClick: boolean) => {
      const scale = isClick ? (save.settings.oneHandTap ? 2.4 : 1.35) : 0.48;
      applyResult(wipeDirtPatch(session, dirtId, activeTool, save.toolTiers.brush, scale));
    },
    [session, activeTool, save.toolTiers.brush, save.settings.oneHandTap, applyResult]
  );

  const handlePartTap = useCallback(() => {
    applyResult(swapReplacementPart(session, activeTool));
  }, [session, activeTool, applyResult]);

  const handleConnectWire = useCallback(
    (leftId: string, rightId: string) => {
      applyResult(connectWirePair(session, leftId, rightId, activeTool));
    },
    [session, activeTool, applyResult]
  );

  const handleWireReplaceTap = useCallback(
    (wireId: string) => {
      applyResult(interactWireReplace(session, wireId, activeTool));
    },
    [session, activeTool, applyResult]
  );

  const handleDialRotate = useCallback(
    (dialId: string) => {
      applyResult(rotatePuzzleDial(session, dialId, activeTool));
    },
    [session, activeTool, applyResult]
  );

  const handleSolderTick = useCallback(
    (padId: string, dtSec: number) => {
      setSession((prev) => {
        const res = advanceSolderPad(prev, padId, activeTool, dtSec, save.toolTiers.solder);
        if (res.kind !== 'noop') {
          if (res.shake) setShakeTick((n) => n + 1);
          if (res.sound === 'solder') workshopAudio.playSolder(false);
          if (res.sound === 'solder-done') workshopAudio.playSolder(true);
          if (res.sound === 'nudge') workshopAudio.playNudge();
          if (res.message) showToast(res.message);
          if (res.phaseChanged && res.kind === 'step-complete') {
            setHintActive(false);
            setActiveTool(getRecommendedTool(getRepairPhase(res.session)));
          }
        }
        return res.session;
      });
    },
    [activeTool, save.toolTiers.solder, showToast]
  );

  const handlePowerTap = useCallback(() => {
    applyResult(triggerPowerTest(session, activeTool));
  }, [session, activeTool, applyResult]);

  const handleUpgradeTool = (trackId: 'screwdriver' | 'brush' | 'solder') => {
    const res = purchaseToolUpgrade(save, trackId);
    if (res.ok) {
      setSave(res.save);
      workshopAudio.playPartSnap();
      showToast('Tool upgraded!');
    }
  };

  const handleSelectOrBuyMat = (matId: MatId) => {
    const res = purchaseOrSelectMat(save, matId);
    if (res.ok) {
      setSave(res.save);
      workshopAudio.playToolSelect();
    }
  };

  const handleSelectOrBuyDecor = (decorId: DecorId) => {
    const res = purchaseOrToggleDecor(save, decorId);
    if (res.ok) {
      setSave(res.save);
      workshopAudio.playPartSnap();
    }
  };

  const handleToggleSetting = (
    key: 'sound' | 'music' | 'haptics' | 'screenShake' | 'oneHandTap' | 'colorblindSafe'
  ) => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, [key]: !prev.settings[key] },
    }));
  };

  const handleSetGraphicsQuality = (tier: GraphicsTier) => {
    setSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        graphicsAuto: false,
        graphicsQuality: tier,
      },
    }));
    showToast(`Graphics set to ${tier.replace('-', ' ')}`);
  };

  const handleSetGraphicsAuto = (auto: boolean) => {
    setSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        graphicsAuto: auto,
        graphicsQuality: auto ? recommendedGraphics : prev.settings.graphicsQuality,
      },
    }));
    showToast(
      auto
        ? `Auto graphics: ${recommendedGraphics.replace('-', ' ')}`
        : 'Manual graphics enabled'
    );
  };

  const handleConfirmLeaveHome = () => {
    setHomeConfirmOpen(false);
    setHintActive(false);
    setOverlay(null);
    setSession(createRepairSession(activeItemId));
    setActiveTool('screwdriver');
    setScreen('title');
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {screen === 'title' && (
        <TitleScreen
          coins={save.coins}
          totalRepairs={save.totalRepairs}
          onStart={() => openCustomerCounter()}
          onOpenShelf={() => setOverlay({ kind: 'shelf', tab: 'shelf' })}
          onOpenShop={() => setOverlay({ kind: 'shop', tab: 'upgrades' })}
        />
      )}

      {screen === 'counter' && (
        <ShopCounterScreen
          itemId={activeItemId}
          day={currentDay}
          onAccept={() => setScreen('unbox')}
          onOpenShelf={() => setOverlay({ kind: 'shelf', tab: 'shelf' })}
          onBackTitle={() => setScreen('title')}
        />
      )}

      {screen === 'unbox' && (
        <UnboxingStage spec={activeSpec} onOpen={handleOpenBox} />
      )}

      {(screen === 'playing' || screen === 'complete') && (
        <div className="relative w-full h-full">
          {/* Warm rustic wood workbench + teal diagonal cutting mat */}
          <WorkbenchStage
            spec={activeSpec}
            session={session}
            activeTool={activeTool}
            activeMat={save.activeMat}
            graphicsTier={resolvedGraphics}
            hintActive={hintActive}
            screenShake={save.settings.screenShake}
            shakeTick={shakeTick}
            oneHandTap={save.settings.oneHandTap}
            colorblindSafe={save.settings.colorblindSafe}
            toastMessage={toast}
            onScrewTap={handleScrewTap}
            onPanelTap={handlePanelTap}
            onDirtInteract={handleDirtInteract}
            onPartTap={handlePartTap}
            onConnectWire={handleConnectWire}
            onWireReplaceTap={handleWireReplaceTap}
            onDialRotate={handleDialRotate}
            onSolderTick={handleSolderTick}
            onPowerTap={handlePowerTap}
            onSelectTool={handleSelectTool}
          />

          {/* Photoshop-Matched Landscape Top HUD Bar (clean 2-row wrap on narrow mobile) */}
          <div className="pointer-events-none fixed top-2.5 inset-x-2.5 sm:top-3.5 sm:inset-x-5 z-30 flex flex-wrap sm:flex-nowrap items-start justify-between gap-2">
            {/* Top-Left: Retro Cash Register LCD + Clipboard Collection Icon + Home + Day Counter */}
            <div className="pointer-events-auto order-1 flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="lcd-register rounded-xl p-1 sm:p-1.5 flex items-center">
                <div className="lcd-screen rounded-lg px-2 sm:px-3.5 py-1 sm:py-1.5 min-w-[54px] sm:min-w-[86px] text-right">
                  <span className="font-mono text-sm sm:text-xl font-bold tabular-nums tracking-tight">
                    ${save.coins}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOverlay({ kind: 'shelf', tab: 'catalog' })}
                aria-label="Open workshop collection and catalog"
                title="Workshop Collection"
                className="paper-panel w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#fffaf0] text-[#3c2718] hover:bg-white flex items-center justify-center transition cursor-pointer"
              >
                <ClipboardList className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setHomeConfirmOpen(true)}
                aria-label="Go home to select a new project"
                title="Home"
                className="paper-panel w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#fffaf0] text-[#3c2718] hover:bg-white flex items-center justify-center transition cursor-pointer"
              >
                <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                type="button"
                onClick={() => openCustomerCounter(activeItemId)}
                aria-label="Back to shop window counter"
                className="hidden md:inline-flex paper-panel px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#3c2718] hover:bg-white transition cursor-pointer whitespace-nowrap"
              >
                Day {currentDay} Counter
              </button>
            </div>

            {/* Top-Right Utility Buttons (stays on Row 1 on mobile, far right on desktop) */}
            <div className="pointer-events-auto order-2 sm:order-3 flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleHintClick}
                aria-label="Show hint for next step"
                title="Hint (H)"
                className={`paper-panel w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition cursor-pointer ${
                  hintActive ? 'ring-2 ring-[#f3c861] text-[#9c6414]' : 'text-[#42301f] hover:bg-white'
                }`}
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOverlay({ kind: 'shop', tab: 'upgrades' })}
                aria-label="Open workshop upgrades and accessibility settings"
                title="Tools & Settings"
                className="paper-panel w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-[#42301f] hover:bg-white transition cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={save.settings.sound ? 'Mute audio' : 'Unmute audio'}
                title={save.settings.sound ? 'Mute (M)' : 'Unmute (M)'}
                className="paper-panel w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-[#42301f] hover:bg-white transition cursor-pointer"
              >
                {save.settings.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            {/* Wooden Clipboard Task Card (full-width Row 2 on narrow mobile, beside utility icons on desktop) */}
            <button
              type="button"
              onClick={() => setOverlay({ kind: 'shelf', tab: 'catalog' })}
              aria-label={`Current item: ${activeSpec.name}, ${progress.percent}% complete. Open item catalog`}
              className="pointer-events-auto order-3 sm:order-2 sm:ml-auto clipboard-card relative rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2.5 text-left w-full sm:w-auto sm:min-w-[228px] sm:max-w-[260px] cursor-pointer hover:brightness-[1.03] transition"
            >
              {/* Metal clipboard clasp hint */}
              <span
                aria-hidden="true"
                className="hidden sm:block absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-2.5 rounded-t-md bg-[#8f969c] border border-[#4c5359]"
              />
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className="text-xs sm:text-sm font-bold text-[#331f0d] leading-tight truncate"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeSpec.name}
                </p>
                <span className="text-[10px] font-mono font-bold tabular-nums text-[#754c24] shrink-0">
                  {progress.percent}%
                </span>
              </div>
              <div className="mt-1 sm:mt-1.5 h-4 rounded-full bg-[#c9a36f] overflow-hidden relative shadow-inner">
                <div
                  className="h-full rounded-full bg-[#8fb963] transition-all duration-300"
                  style={{ width: `${Math.max(progress.percent, 8)}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[#2b1a0c] whitespace-nowrap">
                  {getPhaseBadgeLabel(progress.phase)} ({Math.min(progress.totalSteps, progress.completedSteps + 1)}/{progress.totalSteps})
                </span>
              </div>
            </button>
          </div>

          {/* Bottom Tactile Wooden Tool Tray (5 slots, centered cleanly beside brass bowl) */}
          <nav
            aria-label="Repair tool tray"
            className="pointer-events-auto fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 wood-tray rounded-2xl p-1.5 sm:p-2 flex items-center gap-1.5 sm:gap-2 max-w-[96vw]"
          >
            {TOOL_ORDER.map((tool) => {
              const selected = activeTool === tool.id;
              const isHintTarget = hintActive && recommendedTool === tool.id;
              const tier =
                tool.id === 'screwdriver' || tool.id === 'brush' || tool.id === 'solder'
                  ? save.toolTiers[tool.id]
                  : 1;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelectTool(tool.id)}
                  aria-label={`${tool.name} tool (${tool.key})`}
                  aria-pressed={selected}
                  className={`relative flex flex-col items-center justify-center w-[62px] sm:w-[86px] h-[60px] sm:h-[66px] rounded-xl transition cursor-pointer shrink-0 ${
                    selected
                      ? 'bg-[#fff8ea] text-[#2b1e14] -translate-y-1 shadow-[0_8px_18px_rgba(0,0,0,0.28)]'
                      : 'bg-[#543c2a]/72 text-[#efe3d0] hover:bg-[#664a35]'
                  } ${isHintTarget && !selected ? 'ring-2 ring-[#f3c861]' : ''}`}
                >
                  <ToolSvgIcon tool={tool.id} tier={tier} className="w-6 h-6 sm:w-7 sm:h-7" />
                  <span className="text-[10px] sm:text-[11px] font-semibold leading-tight mt-0.5 whitespace-nowrap">
                    {tool.short}
                  </span>
                  <span
                    className={`hidden sm:inline absolute top-1 left-1.5 text-[9px] font-mono ${
                      selected ? 'text-[#84694f]' : 'text-[#d2bfa5]'
                    }`}
                  >
                    {tool.key}
                  </span>
                  {tier > 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1.5 text-[9px] font-mono font-bold text-[#c78524]"
                    >
                      T{tier}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Completion / Camera Flash + Scalloped Thermal Receipt + Before/After */}
          {screen === 'complete' && (
            <CompletionModal
              spec={activeSpec}
              session={session}
              reward={lastReward}
              onShelf={() => {
                setScreen('playing');
                setOverlay({ kind: 'shelf', tab: 'shelf' });
              }}
              onReplay={() => enterWorkbench(activeItemId)}
              onNextItem={() => openCustomerCounter(getNextItemId(activeItemId, save))}
            />
          )}
        </div>
      )}

      {/* Home Confirmation Modal (Current Project / Customer Will Be Lost) */}
      {homeConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1108]/68"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-confirm-title"
        >
          <div className="paper-panel animate-modal-in w-full max-w-md rounded-2xl p-6 text-center space-y-4">
            <h2
              id="home-confirm-title"
              className="text-xl font-semibold text-[#2c1f14]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Return Home?
            </h2>
            <p className="text-sm text-[#5c4632] leading-relaxed">
              Your current project and current customer progress will be lost to take a new project. Do you want to leave?
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmLeaveHome}
                className="min-w-[104px] px-5 py-2.5 rounded-xl bg-[#a84432] hover:bg-[#8f3828] text-white text-sm font-semibold transition cursor-pointer"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setHomeConfirmOpen(false)}
                className="min-w-[104px] px-5 py-2.5 rounded-xl bg-[#e6dac4] hover:bg-[#d8c9ae] text-[#2c1f14] text-sm font-semibold transition cursor-pointer"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlays available from any screen */}
      {overlay?.kind === 'shelf' && (
        <ShelfCatalogModal
          initialTab={overlay.tab}
          save={save}
          activeItemId={activeItemId}
          onSelectItem={(id) => openCustomerCounter(id)}
          onToggleShelfItem={(id) => setSave((prev) => toggleShelfItem(prev, id))}
          onClose={() => setOverlay(null)}
        />
      )}

      {overlay?.kind === 'shop' && (
        <ShopSettingsModal
          initialTab={overlay.tab}
          save={save}
          recommendedGraphics={recommendedGraphics}
          resolvedGraphics={resolvedGraphics}
          onUpgradeTool={handleUpgradeTool}
          onSelectOrBuyMat={handleSelectOrBuyMat}
          onSelectOrBuyDecor={handleSelectOrBuyDecor}
          onToggleSetting={handleToggleSetting}
          onSetGraphicsQuality={handleSetGraphicsQuality}
          onSetGraphicsAuto={handleSetGraphicsAuto}
          onClose={() => setOverlay(null)}
        />
      )}
    </div>
  );
}
