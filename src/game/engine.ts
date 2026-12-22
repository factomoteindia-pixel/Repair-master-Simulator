import { ITEM_BY_ID, SHELF_DECOR, TOOL_UPGRADES, WORKBENCH_MATS } from './catalog';
import {
  DecorId,
  ItemId,
  MatId,
  RepairActionResult,
  RepairItemSpec,
  RepairPhase,
  RepairSession,
  SaveData,
  SpecialTaskRuntime,
  ToolId,
} from './types';

function createInitialSpecialState(spec: RepairItemSpec): SpecialTaskRuntime {
  const wireStates: Record<string, 'old' | 'empty' | 'new'> = {};
  for (const w of spec.specialTask.wireReplaces ?? []) {
    wireStates[w.id] = 'old';
  }
  const dialAngles: Record<string, number> = {};
  for (const d of spec.specialTask.puzzleDials ?? []) {
    dialAngles[d.id] = d.startAngle;
  }
  return {
    matchedWireIds: [],
    wireStates,
    dialAngles,
  };
}

export const DEFAULT_TOOL_TIERS = {
  screwdriver: 1 as 1 | 2 | 3,
  brush: 1 as 1 | 2 | 3,
  solder: 1 as 1 | 2 | 3,
};

export function createRepairSession(itemId: ItemId, now = Date.now()): RepairSession {
  const spec = ITEM_BY_ID[itemId];
  return {
    itemId,
    screws: spec.screws.map((s) => ({
      id: s.id,
      turns: 0,
      angle: 0,
      removed: false,
    })),
    panelOpen: false,
    dirt: spec.dirt.map((d) => ({
      id: d.id,
      opacity: 1,
    })),
    partSwapped: false,
    solders: spec.solderPads.map((p) => ({
      id: p.id,
      progress: 0,
      done: false,
    })),
    specialState: createInitialSpecialState(spec),
    tested: false,
    complete: false,
    startedAt: now,
    completedAt: null,
    gentleNudges: 0,
    hintsUsed: 0,
  };
}

export function getAllDirtClean(session: RepairSession): boolean {
  return session.dirt.every((d) => d.opacity <= 0.04);
}

export function getAllSoldersDone(session: RepairSession): boolean {
  return session.solders.every((p) => p.done);
}

export function getAllScrewsRemoved(session: RepairSession): boolean {
  return session.screws.every((s) => s.removed);
}

export function getAllScrewsTight(session: RepairSession): boolean {
  return session.screws.every((s) => !s.removed && s.turns <= 0.001);
}

export function isSpecialTaskDone(session: RepairSession): boolean {
  const spec = ITEM_BY_ID[session.itemId];
  const task = spec.specialTask;
  if (!task || task.kind === 'classic') return true;
  if (task.kind === 'wire-match') {
    const req = task.wireMatches ?? [];
    return req.every((w) => session.specialState.matchedWireIds.includes(w.id));
  }
  if (task.kind === 'wire-replace') {
    const req = task.wireReplaces ?? [];
    return req.every((w) => session.specialState.wireStates[w.id] === 'new');
  }
  if (task.kind === 'puzzle') {
    const req = task.puzzleDials ?? [];
    return req.every((d) => ((session.specialState.dialAngles[d.id] ?? 0) % 360) === 0);
  }
  return true;
}

export function getSpecialTaskProgress(session: RepairSession): number {
  const spec = ITEM_BY_ID[session.itemId];
  const task = spec.specialTask;
  if (!task || task.kind === 'classic') return 1;
  if (task.kind === 'wire-match') {
    const req = task.wireMatches ?? [];
    if (req.length === 0) return 1;
    const matched = req.filter((w) => session.specialState.matchedWireIds.includes(w.id)).length;
    return matched / req.length;
  }
  if (task.kind === 'wire-replace') {
    const req = task.wireReplaces ?? [];
    if (req.length === 0) return 1;
    const score = req.reduce((acc, w) => {
      const st = session.specialState.wireStates[w.id];
      return acc + (st === 'new' ? 1 : st === 'empty' ? 0.5 : 0);
    }, 0);
    return score / req.length;
  }
  if (task.kind === 'puzzle') {
    const req = task.puzzleDials ?? [];
    if (req.length === 0) return 1;
    const aligned = req.filter((d) => ((session.specialState.dialAngles[d.id] ?? 0) % 360) === 0).length;
    return aligned / req.length;
  }
  return 1;
}

export function isInteriorFixed(session: RepairSession): boolean {
  return (
    getAllDirtClean(session) &&
    session.partSwapped &&
    isSpecialTaskDone(session) &&
    getAllSoldersDone(session)
  );
}

export function getRepairPhase(session: RepairSession): RepairPhase {
  if (session.complete) return 'complete';
  const interiorReady = isInteriorFixed(session);

  if (!interiorReady) {
    if (!session.panelOpen) {
      if (!getAllScrewsRemoved(session)) return 'unscrew';
      return 'open';
    }
    if (!getAllDirtClean(session)) return 'clean';
    if (!session.partSwapped) return 'swap';
    if (!isSpecialTaskDone(session)) return 'special';
    return 'solder';
  }

  if (session.panelOpen) return 'close';
  if (!getAllScrewsTight(session)) return 'screw';
  return 'test';
}

export function getRecommendedTool(phase: RepairPhase): ToolId {
  switch (phase) {
    case 'unscrew':
    case 'screw':
      return 'screwdriver';
    case 'open':
    case 'swap':
    case 'special':
    case 'close':
      return 'parts';
    case 'clean':
      return 'brush';
    case 'solder':
      return 'solder';
    case 'test':
    case 'complete':
      return 'power';
  }
}

export function getPhaseInstruction(phase: RepairPhase, spec: RepairItemSpec): string {
  switch (phase) {
    case 'unscrew':
      return `Unscrew the ${spec.screws.length} bezel screws`;
    case 'open':
      return `Lift the ${spec.coverLabel.toLowerCase()} aside`;
    case 'clean':
      return 'Brush away dust, grime, and rust';
    case 'swap':
      return `Swap in the fresh ${spec.partName.toLowerCase()}`;
    case 'special':
      return spec.specialTask.instruction;
    case 'solder':
      return 'Hold solder iron on loose wire joints';
    case 'close':
      return `Snap the ${spec.coverLabel.toLowerCase()} back on`;
    case 'screw':
      return 'Tighten every screw back into place';
    case 'test':
      return `${spec.testActionLabel} to test your repair`;
    case 'complete':
      return spec.testEffectLabel;
  }
}

export interface ProgressSnapshot {
  completedSteps: number;
  totalSteps: number;
  percent: number;
  phase: RepairPhase;
  stepLabels: { label: string; done: boolean; active: boolean }[];
}

export function getProgressSnapshot(session: RepairSession): ProgressSnapshot {
  const spec = ITEM_BY_ID[session.itemId];
  const phase = getRepairPhase(session);
  const interiorReady = isInteriorFixed(session);

  const unscrewDone = session.panelOpen || getAllScrewsRemoved(session) || interiorReady;
  const openDone = session.panelOpen || interiorReady;
  const cleanDone = getAllDirtClean(session);
  const swapDone = session.partSwapped;
  const solderDone = getAllSoldersDone(session);
  const closeDone = interiorReady && !session.panelOpen;
  const screwDone = interiorReady && !session.panelOpen && getAllScrewsTight(session);
  const testDone = session.tested && session.complete;

  const hasSpecial = spec.specialTask.kind !== 'classic';
  const specialDone = isSpecialTaskDone(session);
  const steps = [
    { label: `Unscrew ${spec.screws.length} screws`, done: unscrewDone, active: phase === 'unscrew' },
    { label: `Open ${spec.coverLabel}`, done: openDone, active: phase === 'open' },
    { label: 'Clean dust & rust', done: cleanDone, active: phase === 'clean' },
    { label: `Replace ${spec.partShort}`, done: swapDone, active: phase === 'swap' },
    ...(hasSpecial
      ? [{ label: spec.specialTask.badge, done: specialDone, active: phase === 'special' }]
      : []),
    { label: 'Solder wire joints', done: solderDone, active: phase === 'solder' },
    { label: 'Close & tighten', done: closeDone && screwDone, active: phase === 'close' || phase === 'screw' },
    { label: `${spec.testActionLabel}`, done: testDone, active: phase === 'test' },
  ];

  const completedSteps = steps.filter((s) => s.done).length;
  const totalSteps = steps.length;

  // Fine-grained percent for smooth ring progress
  let frac = 0;
  frac += session.screws.reduce((acc, s) => acc + (interiorReady ? 1 - s.turns : s.turns), 0) / session.screws.length;
  frac += openDone ? 1 : 0;
  frac += session.dirt.reduce((acc, d) => acc + (1 - d.opacity), 0) / session.dirt.length;
  frac += swapDone ? 1 : 0;
  if (hasSpecial) {
    frac += getSpecialTaskProgress(session);
  }
  frac += session.solders.reduce((acc, p) => acc + p.progress, 0) / session.solders.length;
  frac += closeDone ? 0.5 : 0;
  frac += screwDone ? 0.5 : 0;
  frac += testDone ? 1 : 0;

  const percent = Math.round(Math.min(100, Math.max(0, (frac / totalSteps) * 100)));
  return { completedSteps, totalSteps, percent, phase, stepLabels: steps };
}

export function getScrewStepDelta(tier: 1 | 2 | 3): number {
  if (tier === 3) return 1;
  if (tier === 2) return 0.51;
  return 0.34;
}

export function getBrushStrength(tier: 1 | 2 | 3): number {
  if (tier === 3) return 0.45;
  if (tier === 2) return 0.28;
  return 0.17;
}

export function getSolderRatePerSec(tier: 1 | 2 | 3): number {
  if (tier === 3) return 1.85;
  if (tier === 2) return 1.2;
  return 0.72;
}

export function interactWithScrew(
  session: RepairSession,
  screwId: string,
  tool: ToolId,
  screwdriverTier: 1 | 2 | 3 = 1
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (tool !== 'screwdriver') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Pick up the Screwdriver for screws.',
      sound: 'nudge',
      shake: true,
    };
  }

  const phase = getRepairPhase(session);
  const delta = getScrewStepDelta(screwdriverTier);

  if (phase === 'unscrew') {
    const target = session.screws.find((s) => s.id === screwId);
    if (!target || target.removed) {
      return { session, kind: 'noop', message: '', sound: 'none' };
    }
    const nextTurns = Math.min(1, target.turns + delta);
    const removed = nextTurns >= 0.99;
    const screws = session.screws.map((s) =>
      s.id === screwId
        ? { ...s, turns: removed ? 1 : nextTurns, angle: s.angle - 135, removed }
        : s
    );
    const nextSession = { ...session, screws };
    const nextPhase = getRepairPhase(nextSession);
    if (removed && nextPhase === 'open') {
      return {
        session: nextSession,
        kind: 'step-complete',
        message: 'All screws out! Lift the cover off.',
        sound: 'screw-out',
        phaseChanged: true,
        completedStepLabel: 'Disassembly screws',
      };
    }
    return {
      session: nextSession,
      kind: removed ? 'ok' : 'progress',
      message: removed ? 'Screw placed in the brass tray.' : 'Turning loose…',
      sound: removed ? 'screw-out' : 'screw',
    };
  }

  if (phase === 'screw') {
    const target = session.screws.find((s) => s.id === screwId);
    if (!target || (!target.removed && target.turns <= 0.001)) {
      return { session, kind: 'noop', message: '', sound: 'none' };
    }
    const nextTurns = Math.max(0, target.turns - delta);
    const tight = nextTurns <= 0.01;
    const screws = session.screws.map((s) =>
      s.id === screwId
        ? {
            ...s,
            turns: tight ? 0 : nextTurns,
            angle: tight ? Math.ceil((s.angle + 45) / 90) * 90 : s.angle + 135,
            removed: false,
          }
        : s
    );
    const nextSession = { ...session, screws };
    const nextPhase = getRepairPhase(nextSession);
    if (tight && nextPhase === 'test') {
      return {
        session: nextSession,
        kind: 'step-complete',
        message: 'Snug and tidy! Ready to power test.',
        sound: 'screw-in',
        phaseChanged: true,
        completedStepLabel: 'Reassembly',
      };
    }
    return {
      session: nextSession,
      kind: tight ? 'ok' : 'progress',
      message: tight ? 'Screw seated cleanly.' : 'Tightening…',
      sound: tight ? 'screw-in' : 'screw',
    };
  }

  const gentleMsg =
    phase === 'clean' || phase === 'swap' || phase === 'solder'
      ? 'Finish the inside work first.'
      : phase === 'close'
        ? 'Snap the cover back on first.'
        : 'All screws are already set!';

  return {
    session: { ...session, gentleNudges: session.gentleNudges + 1 },
    kind: 'wrong-phase',
    message: gentleMsg,
    sound: 'nudge',
    shake: true,
  };
}

export function interactWithPanel(
  session: RepairSession,
  tool: ToolId
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  const spec = ITEM_BY_ID[session.itemId];
  const phase = getRepairPhase(session);

  if (tool !== 'parts') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Use Hands & Parts to lift or snap the cover.',
      sound: 'nudge',
      shake: true,
    };
  }

  if (phase === 'open') {
    return {
      session: { ...session, panelOpen: true },
      kind: 'step-complete',
      message: `${spec.coverLabel} lifted aside.`,
      sound: 'panel-open',
      phaseChanged: true,
      completedStepLabel: 'Opened cover',
    };
  }

  if (phase === 'close') {
    return {
      session: { ...session, panelOpen: false },
      kind: 'step-complete',
      message: `${spec.coverLabel} snapped snugly into place.`,
      sound: 'panel-close',
      phaseChanged: true,
      completedStepLabel: 'Cover aligned',
    };
  }

  if (phase === 'unscrew') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-phase',
      message: 'Loosen all screws first.',
      sound: 'nudge',
      shake: true,
    };
  }

  return {
    session: { ...session, gentleNudges: session.gentleNudges + 1 },
    kind: 'wrong-phase',
    message: 'Finish cleaning, swapping, and soldering inside first.',
    sound: 'nudge',
    shake: true,
  };
}

export function wipeDirtPatch(
  session: RepairSession,
  dirtId: string,
  tool: ToolId,
  brushTier: 1 | 2 | 3 = 1,
  amountScale = 1
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (tool !== 'brush') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Switch to the Soft Brush to wipe away grime.',
      sound: 'nudge',
      shake: true,
    };
  }
  if (!session.panelOpen) {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-phase',
      message: 'Open the cover to reach the dusty interior.',
      sound: 'nudge',
      shake: true,
    };
  }
  const target = session.dirt.find((d) => d.id === dirtId);
  if (!target || target.opacity <= 0.04) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }

  const prevClean = getAllDirtClean(session);
  const strength = getBrushStrength(brushTier) * amountScale;
  const nextOpacity = Math.max(0, target.opacity - strength);
  const dirt = session.dirt.map((d) =>
    d.id === dirtId ? { ...d, opacity: nextOpacity <= 0.04 ? 0 : nextOpacity } : d
  );
  const nextSession = { ...session, dirt };
  const nowClean = getAllDirtClean(nextSession);

  if (!prevClean && nowClean) {
    return {
      session: nextSession,
      kind: 'step-complete',
      message: 'Spotless! Now swap the worn part.',
      sound: 'brush',
      phaseChanged: true,
      completedStepLabel: 'Cleaned interior',
    };
  }
  return {
    session: nextSession,
    kind: nextOpacity <= 0.04 ? 'ok' : 'progress',
    message: nextOpacity <= 0.04 ? 'Gleaming clean!' : 'Brushing away dust…',
    sound: 'brush',
  };
}

export function swapReplacementPart(
  session: RepairSession,
  tool: ToolId
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  const spec = ITEM_BY_ID[session.itemId];
  if (tool !== 'parts') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: `Use Hands & Parts to fit the ${spec.partName.toLowerCase()}.`,
      sound: 'nudge',
      shake: true,
    };
  }
  if (!session.panelOpen) {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-phase',
      message: 'Open the cover first.',
      sound: 'nudge',
      shake: true,
    };
  }
  if (!getAllDirtClean(session)) {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-phase',
      message: 'Brush the dust away before fitting the fresh part.',
      sound: 'nudge',
      shake: true,
    };
  }
  if (session.partSwapped) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }

  const nextSession = { ...session, partSwapped: true };
  const hasSpecial = spec.specialTask.kind !== 'classic';
  return {
    session: nextSession,
    kind: 'step-complete',
    message: hasSpecial
      ? `Fresh ${spec.partName.toLowerCase()} snapped in! Now: ${spec.specialTask.title}.`
      : `Fresh ${spec.partName.toLowerCase()} snapped in!`,
    sound: 'part-snap',
    phaseChanged: true,
    completedStepLabel: `Installed ${spec.partShort}`,
  };
}

export function connectWirePair(
  session: RepairSession,
  leftId: string,
  rightId: string,
  tool: ToolId
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  const spec = ITEM_BY_ID[session.itemId];
  if (spec.specialTask.kind !== 'wire-match') {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (tool !== 'parts') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Use Hands & Parts to connect matching wires.',
      sound: 'nudge',
      shake: true,
    };
  }
  if (session.specialState.matchedWireIds.includes(leftId)) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (leftId !== rightId) {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Match the same color and letter pin.',
      sound: 'nudge',
      shake: true,
    };
  }

  const nextMatched = [...session.specialState.matchedWireIds, leftId];
  const nextSession: RepairSession = {
    ...session,
    specialState: {
      ...session.specialState,
      matchedWireIds: nextMatched,
    },
  };
  const allDone = isSpecialTaskDone(nextSession);
  return {
    session: nextSession,
    kind: allDone ? 'step-complete' : 'ok',
    message: allDone ? 'All wires matched! Ready to solder.' : 'Wire paired cleanly!',
    sound: 'part-snap',
    phaseChanged: allDone,
    completedStepLabel: allDone ? spec.specialTask.badge : undefined,
  };
}

export function interactWireReplace(
  session: RepairSession,
  wireId: string,
  tool: ToolId
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  const spec = ITEM_BY_ID[session.itemId];
  if (spec.specialTask.kind !== 'wire-replace') {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (tool !== 'parts') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Use Hands & Parts to swap out frayed wires.',
      sound: 'nudge',
      shake: true,
    };
  }
  const current = session.specialState.wireStates[wireId] ?? 'old';
  if (current === 'new') {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  const nextState = current === 'old' ? 'empty' : 'new';
  const nextSession: RepairSession = {
    ...session,
    specialState: {
      ...session.specialState,
      wireStates: {
        ...session.specialState.wireStates,
        [wireId]: nextState,
      },
    },
  };
  const allDone = isSpecialTaskDone(nextSession);
  return {
    session: nextSession,
    kind: allDone ? 'step-complete' : 'ok',
    message:
      nextState === 'empty'
        ? 'Frayed wire removed! Tap again to fit a fresh wire.'
        : allDone
          ? 'Fresh wiring harness complete! Now solder the joints.'
          : 'Fresh braided wire snapped in!',
    sound: nextState === 'empty' ? 'panel-open' : 'part-snap',
    phaseChanged: allDone,
    completedStepLabel: allDone ? spec.specialTask.badge : undefined,
  };
}

export function rotatePuzzleDial(
  session: RepairSession,
  dialId: string,
  tool: ToolId
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  const spec = ITEM_BY_ID[session.itemId];
  if (spec.specialTask.kind !== 'puzzle') {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (tool !== 'parts') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Use Hands & Parts to turn the alignment dials.',
      sound: 'nudge',
      shake: true,
    };
  }
  const curr = session.specialState.dialAngles[dialId] ?? 0;
  const nextAngle = (curr + 90) % 360;
  const nextSession: RepairSession = {
    ...session,
    specialState: {
      ...session.specialState,
      dialAngles: {
        ...session.specialState.dialAngles,
        [dialId]: nextAngle,
      },
    },
  };
  const allDone = isSpecialTaskDone(nextSession);
  return {
    session: nextSession,
    kind: allDone ? 'step-complete' : 'ok',
    message: allDone
      ? 'All dials aligned! Now solder the final joints.'
      : nextAngle === 0
        ? 'Dial locked at 12 o’clock!'
        : 'Clicked 90° clockwise.',
    sound: nextAngle === 0 ? 'part-snap' : 'screw',
    phaseChanged: allDone,
    completedStepLabel: allDone ? spec.specialTask.badge : undefined,
  };
}

export function advanceSolderPad(
  session: RepairSession,
  padId: string,
  tool: ToolId,
  dtSeconds: number,
  solderTier: 1 | 2 | 3 = 1
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }
  if (tool !== 'solder') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Select the Solder Iron to melt wire joints.',
      sound: 'nudge',
      shake: true,
    };
  }
  if (!session.panelOpen || !session.partSwapped || !isSpecialTaskDone(session)) {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-phase',
      message: 'Finish the inside prep and special task before soldering.',
      sound: 'nudge',
      shake: true,
    };
  }
  const target = session.solders.find((p) => p.id === padId);
  if (!target || target.done) {
    return { session, kind: 'noop', message: '', sound: 'none' };
  }

  const rate = getSolderRatePerSec(solderTier);
  const nextProgress = Math.min(1, target.progress + Math.max(0.01, dtSeconds) * rate);
  const done = nextProgress >= 0.99;
  const solders = session.solders.map((p) =>
    p.id === padId ? { ...p, progress: done ? 1 : nextProgress, done } : p
  );
  const nextSession = { ...session, solders };
  const allDone = getAllSoldersDone(nextSession);

  if (done && allDone) {
    return {
      session: nextSession,
      kind: 'step-complete',
      message: 'Joints shining bright! Snap the cover back on.',
      sound: 'solder-done',
      phaseChanged: true,
      completedStepLabel: 'Soldered joints',
    };
  }
  return {
    session: nextSession,
    kind: done ? 'ok' : 'progress',
    message: done ? 'Clean silver bead set!' : 'Soldering joint…',
    sound: done ? 'solder-done' : 'solder',
  };
}

export function triggerPowerTest(
  session: RepairSession,
  tool: ToolId,
  now = Date.now()
): RepairActionResult {
  if (session.complete) {
    return { session, kind: 'noop', message: '', sound: 'test' };
  }
  const spec = ITEM_BY_ID[session.itemId];
  if (tool !== 'power') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-tool',
      message: 'Switch to Power Test to try it out.',
      sound: 'nudge',
      shake: true,
    };
  }
  const phase = getRepairPhase(session);
  if (phase !== 'test') {
    return {
      session: { ...session, gentleNudges: session.gentleNudges + 1 },
      kind: 'wrong-phase',
      message: 'Finish reassembling before switching it on.',
      sound: 'nudge',
      shake: true,
    };
  }

  return {
    session: {
      ...session,
      tested: true,
      complete: true,
      completedAt: now,
    },
    kind: 'repair-complete',
    message: `${spec.testEffectLabel}!`,
    sound: 'complete',
    phaseChanged: true,
    completedStepLabel: 'Power test passed',
  };
}

export function calculateReward(
  itemId: ItemId,
  isFirstCompletion: boolean,
  hintsUsed: number
): { base: number; tip: number; total: number } {
  const spec = ITEM_BY_ID[itemId];
  const base = isFirstCompletion ? spec.baseReward : Math.round(spec.baseReward * 0.6);
  const tip = hintsUsed === 0 ? spec.tipBonus : Math.max(5, Math.round(spec.tipBonus * 0.6));
  return { base, tip, total: base + tip };
}

export function purchaseToolUpgrade(
  save: SaveData,
  trackId: 'screwdriver' | 'brush' | 'solder'
): { save: SaveData; ok: boolean; reason?: string } {
  const track = TOOL_UPGRADES.find((t) => t.id === trackId);
  if (!track) return { save, ok: false, reason: 'Unknown tool' };
  const currentTier = save.toolTiers[trackId];
  if (currentTier >= 3) return { save, ok: false, reason: 'Already at master tier' };
  const nextTier = (currentTier + 1) as 2 | 3;
  const spec = track.tiers.find((t) => t.tier === nextTier);
  if (!spec) return { save, ok: false, reason: 'Tier unavailable' };
  if (save.coins < spec.cost) return { save, ok: false, reason: 'Need more coins' };

  return {
    ok: true,
    save: {
      ...save,
      coins: save.coins - spec.cost,
      toolTiers: {
        ...save.toolTiers,
        [trackId]: nextTier,
      },
    },
  };
}

export function purchaseOrSelectMat(
  save: SaveData,
  matId: MatId
): { save: SaveData; ok: boolean; reason?: string } {
  if (save.unlockedMats.includes(matId)) {
    return { ok: true, save: { ...save, activeMat: matId } };
  }
  const spec = WORKBENCH_MATS.find((m) => m.id === matId);
  if (!spec) return { save, ok: false, reason: 'Mat not found' };
  if (save.coins < spec.cost) return { save, ok: false, reason: 'Need more coins' };
  return {
    ok: true,
    save: {
      ...save,
      coins: save.coins - spec.cost,
      unlockedMats: [...save.unlockedMats, matId],
      activeMat: matId,
    },
  };
}

export function purchaseOrToggleDecor(
  save: SaveData,
  decorId: DecorId
): { save: SaveData; ok: boolean; reason?: string } {
  if (save.unlockedDecor.includes(decorId)) {
    const isPlaced = save.placedDecor.includes(decorId);
    return {
      ok: true,
      save: {
        ...save,
        placedDecor: isPlaced
          ? save.placedDecor.filter((d) => d !== decorId)
          : [...save.placedDecor, decorId],
      },
    };
  }
  const spec = SHELF_DECOR.find((d) => d.id === decorId);
  if (!spec) return { save, ok: false, reason: 'Decor not found' };
  if (save.coins < spec.cost) return { save, ok: false, reason: 'Need more coins' };
  return {
    ok: true,
    save: {
      ...save,
      coins: save.coins - spec.cost,
      unlockedDecor: [...save.unlockedDecor, decorId],
      placedDecor: [...save.placedDecor, decorId],
    },
  };
}

export function toggleShelfItem(save: SaveData, itemId: ItemId): SaveData {
  if (!save.completedItems[itemId]) return save;
  const exists = save.shelfItems.includes(itemId);
  return {
    ...save,
    shelfItems: exists
      ? save.shelfItems.filter((id) => id !== itemId)
      : [...save.shelfItems, itemId],
  };
}

export function recordRepairCompletion(
  save: SaveData,
  session: RepairSession,
  now = Date.now()
): { save: SaveData; reward: { base: number; tip: number; total: number } } {
  const prev = save.completedItems[session.itemId];
  const isFirst = !prev;
  const reward = calculateReward(session.itemId, isFirst, session.hintsUsed);
  const elapsed = Math.max(1, Math.round((now - session.startedAt) / 1000));
  const bestSeconds = prev ? Math.min(prev.bestSeconds, elapsed) : elapsed;
  const shelfItems = save.shelfItems.includes(session.itemId)
    ? save.shelfItems
    : [...save.shelfItems, session.itemId];

  return {
    reward,
    save: {
      ...save,
      coins: save.coins + reward.total,
      totalRepairs: save.totalRepairs + 1,
      completedItems: {
        ...save.completedItems,
        [session.itemId]: {
          count: (prev?.count ?? 0) + 1,
          bestSeconds,
          lastCompletedAt: now,
        },
      },
      shelfItems,
    },
  };
}
