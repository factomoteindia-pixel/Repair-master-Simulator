import { ITEM_BY_ID, SHELF_DECOR, WORKBENCH_MATS } from './catalog';
import { detectRecommendedGraphics, isValidGraphicsTier } from './graphics';
import { DecorId, ItemId, MatId, SaveData } from './types';

export const SAVE_STORAGE_KEY = 'repair-master-simulator-save-v1';

export function createDefaultSave(): SaveData {
  return {
    coins: 25,
    totalRepairs: 0,
    completedItems: {},
    shelfItems: [],
    toolTiers: {
      screwdriver: 1,
      brush: 1,
      solder: 1,
    },
    unlockedMats: ['blueprint', 'teal', 'sage'],
    activeMat: 'blueprint',
    unlockedDecor: [],
    placedDecor: [],
    settings: {
      sound: true,
      music: true,
      haptics: true,
      screenShake: true,
      oneHandTap: false,
      colorblindSafe: false,
      graphicsAuto: true,
      graphicsQuality: detectRecommendedGraphics(),
    },
  };
}

function clampTier(val: unknown): 1 | 2 | 3 {
  if (val === 3) return 3;
  if (val === 2) return 2;
  return 1;
}

export function sanitizeSaveData(raw: unknown): SaveData {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const validMatIds = new Set(WORKBENCH_MATS.map((m) => m.id));
  const validDecorIds = new Set(SHELF_DECOR.map((d) => d.id));
  const validItemIds = new Set(Object.keys(ITEM_BY_ID) as ItemId[]);

  const unlockedMats = Array.isArray(obj.unlockedMats)
    ? Array.from(
        new Set(
          obj.unlockedMats.filter((m): m is MatId => typeof m === 'string' && validMatIds.has(m as MatId))
        )
      )
    : base.unlockedMats;
  if (!unlockedMats.includes('sage')) unlockedMats.unshift('sage');
  if (!unlockedMats.includes('teal')) unlockedMats.unshift('teal');
  if (!unlockedMats.includes('blueprint')) unlockedMats.unshift('blueprint');

  const activeMat =
    typeof obj.activeMat === 'string' && unlockedMats.includes(obj.activeMat as MatId)
      ? (obj.activeMat as MatId)
      : 'blueprint';

  const unlockedDecor = Array.isArray(obj.unlockedDecor)
    ? Array.from(
        new Set(
          obj.unlockedDecor.filter(
            (d): d is DecorId => typeof d === 'string' && validDecorIds.has(d as DecorId)
          )
        )
      )
    : [];

  const placedDecor = Array.isArray(obj.placedDecor)
    ? Array.from(
        new Set(
          obj.placedDecor.filter(
            (d): d is DecorId =>
              typeof d === 'string' && unlockedDecor.includes(d as DecorId)
          )
        )
      )
    : [];

  const completedItems: SaveData['completedItems'] = {};
  if (obj.completedItems && typeof obj.completedItems === 'object') {
    for (const [k, v] of Object.entries(obj.completedItems as Record<string, unknown>)) {
      if (!validItemIds.has(k as ItemId) || !v || typeof v !== 'object') continue;
      const rec = v as Record<string, unknown>;
      completedItems[k as ItemId] = {
        count: typeof rec.count === 'number' && rec.count > 0 ? Math.floor(rec.count) : 1,
        bestSeconds:
          typeof rec.bestSeconds === 'number' && rec.bestSeconds > 0
            ? Math.round(rec.bestSeconds)
            : 60,
        lastCompletedAt:
          typeof rec.lastCompletedAt === 'number' ? rec.lastCompletedAt : Date.now(),
      };
    }
  }

  const shelfItems = Array.isArray(obj.shelfItems)
    ? Array.from(
        new Set(
          obj.shelfItems.filter(
            (id): id is ItemId =>
              typeof id === 'string' &&
              validItemIds.has(id as ItemId) &&
              Boolean(completedItems[id as ItemId])
          )
        )
      )
    : [];

  const tiersObj =
    obj.toolTiers && typeof obj.toolTiers === 'object'
      ? (obj.toolTiers as Record<string, unknown>)
      : {};

  const sObj =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};

  return {
    coins: typeof obj.coins === 'number' && Number.isFinite(obj.coins) && obj.coins >= 0
      ? Math.floor(obj.coins)
      : base.coins,
    totalRepairs:
      typeof obj.totalRepairs === 'number' && Number.isFinite(obj.totalRepairs) && obj.totalRepairs >= 0
        ? Math.floor(obj.totalRepairs)
        : 0,
    completedItems,
    shelfItems,
    toolTiers: {
      screwdriver: clampTier(tiersObj.screwdriver),
      brush: clampTier(tiersObj.brush),
      solder: clampTier(tiersObj.solder),
    },
    unlockedMats,
    activeMat,
    unlockedDecor,
    placedDecor,
    settings: {
      sound: typeof sObj.sound === 'boolean' ? sObj.sound : true,
      music: typeof sObj.music === 'boolean' ? sObj.music : true,
      haptics: typeof sObj.haptics === 'boolean' ? sObj.haptics : true,
      screenShake: typeof sObj.screenShake === 'boolean' ? sObj.screenShake : true,
      oneHandTap: typeof sObj.oneHandTap === 'boolean' ? sObj.oneHandTap : false,
      colorblindSafe: typeof sObj.colorblindSafe === 'boolean' ? sObj.colorblindSafe : false,
      graphicsAuto: typeof sObj.graphicsAuto === 'boolean' ? sObj.graphicsAuto : true,
      graphicsQuality: isValidGraphicsTier(sObj.graphicsQuality)
        ? sObj.graphicsQuality
        : detectRecommendedGraphics(),
    },
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSave();
    return sanitizeSaveData(JSON.parse(raw));
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(save: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota / private mode issues gracefully
  }
}
