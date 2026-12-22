import { useState } from 'react';
import { SHELF_DECOR, TOOL_UPGRADES, WORKBENCH_MATS } from '../game/catalog';
import { getGraphicsConfig, GRAPHICS_TIERS } from '../game/graphics';
import { DecorId, GraphicsTier, MatId, SaveData, SettingsState } from '../game/types';
import { CoinSvg, DecorSvg, ToolSvgIcon } from './ToolIcons';

type BooleanSettingKey =
  | 'sound'
  | 'music'
  | 'haptics'
  | 'screenShake'
  | 'oneHandTap'
  | 'colorblindSafe';

interface ShopSettingsModalProps {
  initialTab?: 'upgrades' | 'decor' | 'graphics' | 'settings';
  save: SaveData;
  recommendedGraphics: GraphicsTier;
  resolvedGraphics: GraphicsTier;
  onUpgradeTool: (trackId: 'screwdriver' | 'brush' | 'solder') => void;
  onSelectOrBuyMat: (matId: MatId) => void;
  onSelectOrBuyDecor: (decorId: DecorId) => void;
  onToggleSetting: (key: BooleanSettingKey) => void;
  onSetGraphicsQuality: (tier: GraphicsTier) => void;
  onSetGraphicsAuto: (auto: boolean) => void;
  onClose: () => void;
}

export function ShopSettingsModal({
  initialTab = 'upgrades',
  save,
  recommendedGraphics,
  resolvedGraphics,
  onUpgradeTool,
  onSelectOrBuyMat,
  onSelectOrBuyDecor,
  onToggleSetting,
  onSetGraphicsQuality,
  onSetGraphicsAuto,
  onClose,
}: ShopSettingsModalProps) {
  const [tab, setTab] = useState<'upgrades' | 'decor' | 'graphics' | 'settings'>(initialTab);
  const recSpec = getGraphicsConfig(recommendedGraphics);
  const activeGfxSpec = getGraphicsConfig(resolvedGraphics);

  const settingsRows: { key: BooleanSettingKey; label: string; desc: string }[] = [
    { key: 'music', label: 'Cozy Lo-Fi Soundtrack', desc: 'Warm looping electric piano, soft vinyl crackle, and chill workshop beat' },
    { key: 'sound', label: 'Layered Foley Audio', desc: 'Screw clicks, bristle sweeps, chimes & music box notes' },
    { key: 'haptics', label: 'Subtle Haptics', desc: 'Gentle touch vibrations on devices that support it' },
    { key: 'screenShake', label: 'Gentle Wrong-Tool Shake', desc: 'Soft tactile wiggle when a part wants another tool' },
    { key: 'oneHandTap', label: 'One-Handed Tap Mode', desc: 'Adds a clean action button for effortless single-hand play' },
    { key: 'colorblindSafe', label: 'Colorblind-Safe Markers', desc: 'Adds crisp symbol shapes (↻, ◐, ×, ●, ✓) to every part' },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#1f140b]/68"
      role="dialog"
      aria-modal="true"
      aria-label="Workshop shop and settings"
    >
      <div className="paper-panel animate-modal-in w-full max-w-3xl max-h-[88vh] rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#e0d3bd]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#2c1f14]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Workshop
            </h2>
            <div className="flex items-center flex-wrap p-1 rounded-lg bg-[#e5d9c3]">
              {(
                [
                  ['upgrades', 'Tools'],
                  ['decor', 'Mats & Decor'],
                  ['graphics', 'Graphics'],
                  ['settings', 'Audio & Settings'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    tab === id ? 'bg-[#fffaf0] text-[#2c1f14] shadow-sm' : 'text-[#6c5540]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-[#7c5019]">
              <CoinSvg className="w-4 h-4" />
              {save.coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-[#e8dcc6] hover:bg-[#ddd0b8] text-[#352417] text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {tab === 'upgrades' && (
            <div className="space-y-4">
              {TOOL_UPGRADES.map((track) => {
                const currentTier = save.toolTiers[track.id];
                const currentSpec = track.tiers.find((t) => t.tier === currentTier)!;
                const nextSpec = track.tiers.find((t) => t.tier === currentTier + 1);
                const canAfford = nextSpec ? save.coins >= nextSpec.cost : false;

                return (
                  <div
                    key={track.id}
                    className="rounded-xl bg-[#fffaf2] p-4 flex flex-wrap items-center justify-between gap-4 shadow-[0_4px_14px_rgba(32,19,9,0.07)]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#eadfcd] flex items-center justify-center">
                        <ToolSvgIcon tool={track.id} tier={currentTier} className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-xs text-[#7c6146]">
                          Tier {currentTier} of 3 · {currentSpec.name}
                        </p>
                        <h3 className="text-base font-semibold text-[#2c1f14]">
                          {track.name}
                        </h3>
                        <p className="text-xs text-[#69523c]">{currentSpec.effect}</p>
                      </div>
                    </div>

                    {nextSpec ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUpgradeTool(track.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap ${
                          canAfford
                            ? 'bg-[#3c2718] hover:bg-[#523520] text-[#f9f1e2] cursor-pointer'
                            : 'bg-[#e3d7c3] text-[#8c7863] cursor-not-allowed'
                        }`}
                      >
                        Upgrade · <CoinSvg className="w-3.5 h-3.5" /> {nextSpec.cost}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#5e7c58]">Master Tier</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'decor' && (
            <div className="space-y-6">
              <section>
                <h3 className="text-sm font-semibold text-[#473320] mb-3">Workbench Mats</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WORKBENCH_MATS.map((mat) => {
                    const owned = save.unlockedMats.includes(mat.id);
                    const active = save.activeMat === mat.id;
                    const canAfford = save.coins >= mat.cost;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => onSelectOrBuyMat(mat.id)}
                        disabled={!owned && !canAfford}
                        className={`rounded-xl p-3.5 flex items-center justify-between gap-3 text-left transition ${
                          active
                            ? 'bg-[#efe4cf] ring-2 ring-[#b37b36]'
                            : owned
                              ? 'bg-[#fffaf2] hover:bg-[#f5ebd9] cursor-pointer'
                              : canAfford
                                ? 'bg-[#fffaf2] hover:bg-[#f5ebd9] cursor-pointer'
                                : 'bg-[#f1e8d9] opacity-75 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-10 h-10 rounded-lg shadow-inner shrink-0"
                            style={{ backgroundColor: mat.swatch }}
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#2c1f14]">{mat.name}</p>
                            <p className="text-xs text-[#6f573f]">{mat.subtitle}</p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold whitespace-nowrap text-[#5a3f24]">
                          {active ? 'Active' : owned ? 'Use' : `${mat.cost} coins`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-[#473320] mb-3">Display Shelf Decor</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {SHELF_DECOR.map((d) => {
                    const owned = save.unlockedDecor.includes(d.id);
                    const placed = save.placedDecor.includes(d.id);
                    const canAfford = save.coins >= d.cost;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onSelectOrBuyDecor(d.id)}
                        disabled={!owned && !canAfford}
                        className={`rounded-xl p-3 flex flex-col items-center gap-1.5 text-center transition ${
                          placed
                            ? 'bg-[#efe4cf] ring-2 ring-[#b37b36] cursor-pointer'
                            : owned || canAfford
                              ? 'bg-[#fffaf2] hover:bg-[#f5ebd9] cursor-pointer'
                              : 'bg-[#f1e8d9] opacity-75 cursor-not-allowed'
                        }`}
                      >
                        <DecorSvg id={d.id} className="w-12 h-12" />
                        <p className="text-xs font-semibold text-[#2c1f14]">{d.name}</p>
                        <p className="text-[11px] font-medium text-[#7a5b3c]">
                          {placed ? 'On Shelf' : owned ? 'Place' : `${d.cost} coins`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {tab === 'graphics' && (
            <div className="space-y-4">
              {/* Auto-detect card */}
              <div className="rounded-xl bg-[#fffaf2] p-4 flex flex-wrap items-center justify-between gap-3 border border-[#dfd0b6]">
                <div>
                  <p className="text-sm font-semibold text-[#2c1f14]">
                    Auto-Detect for This Device
                  </p>
                  <p className="text-xs text-[#6c5540] mt-0.5">
                    Recommended: <span className="font-semibold text-[#167a72]">{recSpec.label}</span>
                    {save.settings.graphicsAuto
                      ? ' — currently applied automatically.'
                      : ` — overridden with ${activeGfxSpec.label}.`}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={save.settings.graphicsAuto}
                  aria-label="Automatically detect best graphics quality"
                  onClick={() => onSetGraphicsAuto(!save.settings.graphicsAuto)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#e8dcc6] hover:bg-[#ddd0b8] text-xs font-semibold text-[#2c1f14] cursor-pointer transition"
                >
                  <span>Auto</span>
                  <span
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                      save.settings.graphicsAuto ? 'bg-[#167a72] justify-end' : 'bg-[#bfb19b] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
                  </span>
                </button>
              </div>

              {/* 6-tier selector grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {GRAPHICS_TIERS.map((tier) => {
                  const isActive = resolvedGraphics === tier.id;
                  const isRecommended = recommendedGraphics === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSetGraphicsQuality(tier.id)}
                      className={`rounded-xl p-3.5 text-left transition cursor-pointer border ${
                        isActive
                          ? 'bg-[#e6f3f1] border-[#167a72] ring-2 ring-[#167a72]/40'
                          : 'bg-[#fffaf2] border-[#e2d4bc] hover:bg-[#f5ebd9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#2c1f14]">
                          {tier.label}
                        </span>
                        {isRecommended && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#167a72]/15 text-[#115e58]">
                            Auto Fit
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-[#634d38] mt-1.5">
                        {tier.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#f1e7d5] px-4 py-3 text-xs text-[#4f3b28] flex flex-wrap items-center justify-between gap-2">
                <span>
                  Active preset: <strong>{activeGfxSpec.label}</strong>
                </span>
                <span>
                  Shadows: <strong>{activeGfxSpec.svgShadows ? 'On' : 'Off'}</strong> · Particles:{' '}
                  <strong>{activeGfxSpec.maxParticles === 0 ? 'Off' : `Up to ${activeGfxSpec.maxParticles}`}</strong> · Motes:{' '}
                  <strong>{activeGfxSpec.ambientMotes ? 'On' : 'Off'}</strong>
                </span>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-3">
              {settingsRows.map((row) => {
                const enabled = save.settings[row.key];
                return (
                  <button
                    key={row.key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onToggleSetting(row.key)}
                    className="w-full rounded-xl bg-[#fffaf2] hover:bg-[#f5ebd9] p-4 flex items-center justify-between gap-4 text-left transition cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#2c1f14]">{row.label}</p>
                      <p className="text-xs text-[#6c5540]">{row.desc}</p>
                    </div>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        enabled ? 'bg-[#5a7d56] justify-end' : 'bg-[#cbbda6] justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
