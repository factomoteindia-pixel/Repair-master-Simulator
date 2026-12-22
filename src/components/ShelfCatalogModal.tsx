import { useMemo, useState } from 'react';
import { ITEM_BY_ID, REPAIR_ITEMS } from '../game/catalog';
import { createRepairSession } from '../game/engine';
import { ItemId, ItemTheme, SaveData } from '../game/types';
import { ItemArt } from './ItemArt';
import { CoinSvg, DecorSvg } from './ToolIcons';

interface ShelfCatalogModalProps {
  initialTab?: 'shelf' | 'catalog';
  save: SaveData;
  activeItemId: ItemId;
  onSelectItem: (itemId: ItemId) => void;
  onToggleShelfItem: (itemId: ItemId) => void;
  onClose: () => void;
}

export function ShelfCatalogModal({
  initialTab = 'shelf',
  save,
  activeItemId,
  onSelectItem,
  onToggleShelfItem,
  onClose,
}: ShelfCatalogModalProps) {
  const [tab, setTab] = useState<'shelf' | 'catalog'>(initialTab);
  const [themeFilter, setThemeFilter] = useState<'all' | ItemTheme>('all');

  const previewSessions = useMemo(() => {
    const map: Partial<Record<ItemId, ReturnType<typeof createRepairSession>>> = {};
    for (const item of REPAIR_ITEMS) {
      map[item.id] = createRepairSession(item.id);
    }
    return map as Record<ItemId, ReturnType<typeof createRepairSession>>;
  }, []);

  const filteredItems =
    themeFilter === 'all'
      ? REPAIR_ITEMS
      : REPAIR_ITEMS.filter((i) => i.theme === themeFilter);

  const shelfTop = save.shelfItems.slice(0, 4);
  const shelfBottom = save.shelfItems.slice(4, 8);
  const topDecor = save.placedDecor.filter((d) => ['mug', 'fern', 'cactus'].includes(d));
  const bottomDecor = save.placedDecor.filter((d) => ['manuals', 'magnifier'].includes(d));
  const hasLights = save.placedDecor.includes('lights');

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#1f140b]/68"
      role="dialog"
      aria-modal="true"
      aria-label="Display shelf and item catalog"
    >
      <div className="paper-panel animate-modal-in w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#e0d3bd]">
          <div className="flex items-center gap-4">
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#2c1f14]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Workshop Collection
            </h2>
            <div className="flex items-center p-1 rounded-lg bg-[#e5d9c3]">
              <button
                type="button"
                onClick={() => setTab('shelf')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  tab === 'shelf' ? 'bg-[#fffaf0] text-[#2c1f14] shadow-sm' : 'text-[#6c5540]'
                }`}
              >
                Display Shelf
              </button>
              <button
                type="button"
                onClick={() => setTab('catalog')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  tab === 'catalog' ? 'bg-[#fffaf0] text-[#2c1f14] shadow-sm' : 'text-[#6c5540]'
                }`}
              >
                Item Catalog
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close collection"
            className="px-3.5 py-2 rounded-lg bg-[#e8dcc6] hover:bg-[#ddd0b8] text-[#352417] text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === 'shelf' ? (
            <div className="space-y-4">
              {/* Gouache workshop shelf wall */}
              <div className="relative w-full h-[360px] sm:h-[400px] rounded-xl overflow-hidden shadow-inner">
                <img
                  src="./src/assets/images/shelf_wall_bg_1797932230144.jpg"
                  alt="Warm painted workshop shelves ready for restored heirlooms"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {hasLights && (
                  <div className="pointer-events-none absolute top-4 inset-x-10 flex justify-center">
                    <DecorSvg id="lights" className="w-full max-w-xl h-12 opacity-95" />
                  </div>
                )}

                {/* Upper Shelf Row */}
                <div className="absolute left-[22%] right-[6%] top-[12%] h-[23%] flex items-end justify-around gap-2 px-2">
                  {shelfTop.map((id) => {
                    const spec = ITEM_BY_ID[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectItem(id)}
                        title={`Inspect ${spec.name}`}
                        className="w-24 sm:w-28 h-20 sm:h-24 transition-transform hover:-translate-y-1 cursor-pointer"
                      >
                        <ItemArt spec={spec} session={previewSessions[id]} mode="shelf" />
                      </button>
                    );
                  })}
                  {topDecor.map((d) => (
                    <div key={d} className="w-12 sm:w-14 h-14 sm:h-16 flex items-end">
                      <DecorSvg id={d} className="w-full h-full" />
                    </div>
                  ))}
                </div>

                {/* Lower Shelf Row */}
                <div className="absolute left-[22%] right-[6%] top-[44%] h-[24%] flex items-end justify-around gap-2 px-2">
                  {shelfBottom.map((id) => {
                    const spec = ITEM_BY_ID[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectItem(id)}
                        title={`Inspect ${spec.name}`}
                        className="w-24 sm:w-28 h-20 sm:h-24 transition-transform hover:-translate-y-1 cursor-pointer"
                      >
                        <ItemArt spec={spec} session={previewSessions[id]} mode="shelf" />
                      </button>
                    );
                  })}
                  {bottomDecor.map((d) => (
                    <div key={d} className="w-12 sm:w-16 h-14 sm:h-16 flex items-end">
                      <DecorSvg id={d} className="w-full h-full" />
                    </div>
                  ))}
                </div>

                {save.shelfItems.length === 0 && save.placedDecor.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center p-6">
                    <div className="bg-[#f6efe2]/95 rounded-xl px-5 py-3.5 shadow-md text-center max-w-xs">
                      <p className="text-sm font-semibold text-[#2e2014] mb-1">
                        Your shelf awaits its first heirloom
                      </p>
                      <p className="text-xs text-[#69523c]">
                        Finish repairing any item and it will glow right here on display.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Shelf placement toggles for restored items */}
              {Object.keys(save.completedItems).length > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#6f573f] mb-2">
                    Restored items on display ({save.shelfItems.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {REPAIR_ITEMS.filter((i) => save.completedItems[i.id]).map((item) => {
                      const onShelf = save.shelfItems.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onToggleShelfItem(item.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                            onShelf
                              ? 'bg-[#3c2718] text-[#f9f1e2]'
                              : 'bg-[#e6dac3] text-[#4a3625] hover:bg-[#d9ccb2]'
                          }`}
                        >
                          {onShelf ? 'Displayed · ' : 'Hidden · '}
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Theme Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'electronics', 'toys', 'kitchenware'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setThemeFilter(t)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                      themeFilter === t
                        ? 'bg-[#3c2718] text-[#f9f1e2]'
                        : 'bg-[#e6dac3] text-[#4b3623] hover:bg-[#d9ccb2]'
                    }`}
                  >
                    {t === 'all' ? 'All Items (8)' : t}
                  </button>
                ))}
              </div>

              {/* Clean 2-column Item Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredItems.map((item) => {
                  const done = save.completedItems[item.id];
                  const isCurrent = item.id === activeItemId;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl p-4 flex items-center gap-4 transition ${
                        isCurrent
                          ? 'bg-[#efe4cf] ring-2 ring-[#b37b36]'
                          : 'bg-[#fffaf2] shadow-[0_4px_14px_rgba(32,19,9,0.08)]'
                      }`}
                    >
                      <div className="w-24 h-20 rounded-lg bg-[#46382b] shrink-0 p-1.5 flex items-center justify-center">
                        <ItemArt
                          spec={item}
                          session={previewSessions[item.id]}
                          mode={done ? 'after' : 'before'}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                          <p className="text-[11px] text-[#7c6146] capitalize">
                            {item.theme} · {item.year}
                          </p>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e6eef2] text-[#28536b]">
                            {item.specialTask.badge}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[#2c1f14] truncate">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#69523c] line-clamp-2 mt-0.5 mb-2.5">
                          {item.tagline}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#8d5d1e]">
                            <CoinSvg className="w-3.5 h-3.5" />
                            {item.baseReward + item.tipBonus}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectItem(item.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#3c2718] hover:bg-[#523520] text-[#f9f1e2] text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            {done ? 'Repair Again' : isCurrent ? 'On Bench' : 'Work On This'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
