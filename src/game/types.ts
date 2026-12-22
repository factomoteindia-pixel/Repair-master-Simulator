export type ToolId = 'screwdriver' | 'brush' | 'solder' | 'parts' | 'power';

export type ItemTheme = 'electronics' | 'toys' | 'kitchenware';

export type ItemId =
  | 'brass-lamp'
  | 'walkman'
  | 'radio'
  | 'camera'
  | 'robot'
  | 'music-box'
  | 'toaster'
  | 'timer';

export type RepairPhase =
  | 'unscrew'
  | 'open'
  | 'clean'
  | 'swap'
  | 'special'
  | 'solder'
  | 'close'
  | 'screw'
  | 'test'
  | 'complete';

export type SpecialTaskKind = 'classic' | 'wire-match' | 'wire-replace' | 'puzzle';

export interface WireMatchItemSpec {
  id: string;
  label: string;
  rightLabel: string;
  color: string;
  symbol: string;
}

export interface WireReplaceItemSpec {
  id: string;
  label: string;
  oldIssue: string;
  color: string;
  symbol: string;
}

export interface PuzzleDialItemSpec {
  id: string;
  label: string;
  startAngle: 90 | 180 | 270;
  color: string;
}

export interface SpecialTaskSpec {
  kind: SpecialTaskKind;
  title: string;
  instruction: string;
  badge: string;
  wireMatches?: WireMatchItemSpec[];
  wireReplaces?: WireReplaceItemSpec[];
  puzzleDials?: PuzzleDialItemSpec[];
}

export interface SpecialTaskRuntime {
  matchedWireIds: string[];
  /** 'old' = frayed wire present, 'empty' = removed, 'new' = fresh wire installed */
  wireStates: Record<string, 'old' | 'empty' | 'new'>;
  /** Current angle in degrees (0 = aligned at 12 o'clock) */
  dialAngles: Record<string, number>;
}

export type AppScreen = 'title' | 'counter' | 'unbox' | 'playing' | 'complete';

export type CustomerId = 'zoe' | 'toby' | 'clara';

export interface CustomerSpec {
  id: CustomerId;
  name: string;
  role: string;
  avatar: string;
  accent: string;
}

export type MatId = 'teal' | 'blueprint' | 'sage' | 'linen' | 'felt' | 'slate';

export type GraphicsTier =
  | 'very-low'
  | 'low'
  | 'medium'
  | 'high'
  | 'very-high'
  | 'ultra';

export type DecorId =
  | 'fern'
  | 'magnifier'
  | 'mug'
  | 'manuals'
  | 'cactus'
  | 'lights';

export interface ScrewSpec {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface DirtSpec {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: 'dust' | 'rust' | 'grime';
  label: string;
}

export interface SolderSpec {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface RepairItemSpec {
  id: ItemId;
  name: string;
  year: string;
  theme: ItemTheme;
  tagline: string;
  partName: string;
  partShort: string;
  coverLabel: string;
  testActionLabel: string;
  testEffectLabel: string;
  baseReward: number;
  tipBonus: number;
  screws: ScrewSpec[];
  dirt: DirtSpec[];
  partSlot: { x: number; y: number };
  solderPads: SolderSpec[];
  powerSwitch: { x: number; y: number };
  accentColor: string;
  difficulty: 'Cozy' | 'Steady' | 'Craft';
  specialTask: SpecialTaskSpec;
}

export interface ScrewRuntime {
  id: string;
  turns: number; // 0 = seated tight, 1 = fully removed
  angle: number;
  removed: boolean;
}

export interface DirtRuntime {
  id: string;
  opacity: number; // 1 = dirty, 0 = spotless
}

export interface SolderRuntime {
  id: string;
  progress: number; // 0 = cracked/cold, 1 = shiny bead
  done: boolean;
}

export interface RepairSession {
  itemId: ItemId;
  screws: ScrewRuntime[];
  panelOpen: boolean;
  dirt: DirtRuntime[];
  partSwapped: boolean;
  solders: SolderRuntime[];
  specialState: SpecialTaskRuntime;
  tested: boolean;
  complete: boolean;
  startedAt: number;
  completedAt: number | null;
  gentleNudges: number;
  hintsUsed: number;
}

export type FeedbackKind =
  | 'ok'
  | 'progress'
  | 'step-complete'
  | 'repair-complete'
  | 'wrong-tool'
  | 'wrong-phase'
  | 'noop';

export interface RepairActionResult {
  session: RepairSession;
  kind: FeedbackKind;
  message: string;
  sound:
    | 'screw'
    | 'screw-out'
    | 'screw-in'
    | 'panel-open'
    | 'panel-close'
    | 'brush'
    | 'part-snap'
    | 'solder'
    | 'solder-done'
    | 'test'
    | 'complete'
    | 'nudge'
    | 'none';
  shake?: boolean;
  phaseChanged?: boolean;
  completedStepLabel?: string;
}

export interface ToolUpgradeTrack {
  id: 'screwdriver' | 'brush' | 'solder';
  name: string;
  tiers: {
    tier: 1 | 2 | 3;
    name: string;
    effect: string;
    cost: number;
  }[];
}

export interface MatSpec {
  id: MatId;
  name: string;
  subtitle: string;
  cost: number;
  swatch: string;
  border: string;
}

export interface DecorSpec {
  id: DecorId;
  name: string;
  cost: number;
  slotIndex: number; // preferred shelf slot or wall position
}

export interface SettingsState {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  screenShake: boolean;
  oneHandTap: boolean;
  colorblindSafe: boolean;
  graphicsAuto: boolean;
  graphicsQuality: GraphicsTier;
}

export interface SaveData {
  coins: number;
  totalRepairs: number;
  completedItems: Partial<
    Record<
      ItemId,
      {
        count: number;
        bestSeconds: number;
        lastCompletedAt: number;
      }
    >
  >;
  shelfItems: ItemId[];
  toolTiers: {
    screwdriver: 1 | 2 | 3;
    brush: 1 | 2 | 3;
    solder: 1 | 2 | 3;
  };
  unlockedMats: MatId[];
  activeMat: MatId;
  unlockedDecor: DecorId[];
  placedDecor: DecorId[];
  settings: SettingsState;
}
