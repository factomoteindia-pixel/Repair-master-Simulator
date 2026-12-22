import test from 'node:test';
import assert from 'node:assert/strict';
import { REPAIR_ITEMS } from './catalog';
import {
  advanceSolderPad,
  connectWirePair,
  createRepairSession,
  getProgressSnapshot,
  getRepairPhase,
  interactWithPanel,
  interactWithScrew,
  interactWireReplace,
  isSpecialTaskDone,
  purchaseOrSelectMat,
  purchaseOrToggleDecor,
  purchaseToolUpgrade,
  recordRepairCompletion,
  rotatePuzzleDial,
  swapReplacementPart,
  triggerPowerTest,
  wipeDirtPatch,
} from './engine';
import { evaluateGraphicsTier, getGraphicsConfig, GRAPHICS_TIERS } from './graphics';
import { createDefaultSave, sanitizeSaveData } from './persistence';

test('all 8 catalog items have valid repair structure', () => {
  assert.equal(REPAIR_ITEMS.length, 8);
  const themes = new Set(REPAIR_ITEMS.map((i) => i.theme));
  assert.deepEqual([...themes].sort(), ['electronics', 'kitchenware', 'toys']);
  for (const item of REPAIR_ITEMS) {
    assert.ok(item.screws.length >= 2, `${item.id} needs >= 2 screws`);
    assert.ok(item.dirt.length >= 2, `${item.id} needs >= 2 dirt patches`);
    assert.ok(item.solderPads.length >= 1, `${item.id} needs >= 1 solder pad`);
    assert.ok(item.baseReward > 0);
  }
});

test('full happy-path repair loop completes Brass Table Lamp', () => {
  let session = createRepairSession('brass-lamp', 1000);
  assert.equal(getRepairPhase(session), 'unscrew');

  // Wrong tool produces gentle nudge without punishing state
  const wrong = interactWithScrew(session, 's1', 'brush', 1);
  assert.equal(wrong.kind, 'wrong-tool');
  assert.equal(wrong.shake, true);
  assert.equal(wrong.session.gentleNudges, 1);
  session = wrong.session;

  // Unscrew both screws with tier 3 precision kit (1 turn each)
  session = interactWithScrew(session, 's1', 'screwdriver', 3).session;
  session = interactWithScrew(session, 's2', 'screwdriver', 3).session;
  assert.equal(getRepairPhase(session), 'open');

  // Lift diffuser cover
  session = interactWithPanel(session, 'parts').session;
  assert.equal(session.panelOpen, true);
  assert.equal(getRepairPhase(session), 'clean');

  // Clean all dirt patches
  for (const d of session.dirt) {
    for (let i = 0; i < 4; i++) {
      session = wipeDirtPatch(session, d.id, 'brush', 3).session;
    }
  }
  assert.equal(getRepairPhase(session), 'swap');

  // Swap bulb
  session = swapReplacementPart(session, 'parts').session;
  assert.equal(session.partSwapped, true);
  assert.equal(getRepairPhase(session), 'solder');

  // Solder joint
  session = advanceSolderPad(session, 'p1', 'solder', 2, 1).session;
  assert.equal(getRepairPhase(session), 'close');

  // Close cover and tighten screws
  session = interactWithPanel(session, 'parts').session;
  assert.equal(getRepairPhase(session), 'screw');
  session = interactWithScrew(session, 's1', 'screwdriver', 3).session;
  session = interactWithScrew(session, 's2', 'screwdriver', 3).session;
  assert.equal(getRepairPhase(session), 'test');

  // Power test completes repair
  const finalRes = triggerPowerTest(session, 'power', 25000);
  assert.equal(finalRes.kind, 'repair-complete');
  assert.equal(finalRes.session.complete, true);
  assert.equal(getRepairPhase(finalRes.session), 'complete');

  const snap = getProgressSnapshot(finalRes.session);
  assert.equal(snap.percent, 100);
});

test('economy handles completion rewards, tool upgrades, mats, and decor safely', () => {
  let save = createDefaultSave();
  assert.equal(save.coins, 25);

  // Cannot afford tier 2 brush yet
  const failBuy = purchaseToolUpgrade(save, 'brush');
  assert.equal(failBuy.ok, false);

  // Complete a repair
  const session = {
    ...createRepairSession('brass-lamp', 0),
    complete: true,
    tested: true,
    completedAt: 15000,
  };
  const { save: afterComplete, reward } = recordRepairCompletion(save, session, 15000);
  assert.equal(reward.total, 55);
  assert.equal(afterComplete.coins, 80);
  assert.ok(afterComplete.shelfItems.includes('brass-lamp'));
  save = afterComplete;

  // Now tier 2 brush (75) succeeds
  const buyBrush = purchaseToolUpgrade(save, 'brush');
  assert.equal(buyBrush.ok, true);
  assert.equal(buyBrush.save.toolTiers.brush, 2);
  assert.equal(buyBrush.save.coins, 5);
  save = buyBrush.save;

  // Mat and decor purchases guard balance
  assert.equal(purchaseOrSelectMat(save, 'linen').ok, false);
  assert.equal(purchaseOrToggleDecor(save, 'mug').ok, false);
});

test('persistence sanitizer recovers cleanly from corrupted input', () => {
  const clean = sanitizeSaveData({
    coins: -999,
    toolTiers: { screwdriver: 99, brush: 'bad', solder: 2 },
    unlockedMats: ['sage', 'unknown-mat', 'felt'],
    activeMat: 'unknown-mat',
    shelfItems: ['brass-lamp'], // not completed -> filtered out
    settings: {
      sound: false,
      oneHandTap: true,
      graphicsQuality: 'invalid-tier',
      graphicsAuto: false,
    },
  });
  assert.equal(clean.coins, 25);
  assert.equal(clean.toolTiers.screwdriver, 1);
  assert.equal(clean.toolTiers.brush, 1);
  assert.equal(clean.toolTiers.solder, 2);
  assert.deepEqual(clean.unlockedMats, ['blueprint', 'teal', 'sage', 'felt']);
  assert.equal(clean.activeMat, 'blueprint');
  assert.deepEqual(clean.shelfItems, []);
  assert.equal(clean.settings.sound, false);
  assert.equal(clean.settings.music, true);
  assert.equal(clean.settings.oneHandTap, true);
  assert.equal(clean.settings.graphicsAuto, false);
  assert.equal(clean.settings.graphicsQuality, 'high');

  const kept = sanitizeSaveData({
    settings: { music: false, graphicsQuality: 'ultra', graphicsAuto: false },
  });
  assert.equal(kept.settings.music, false);
  assert.equal(kept.settings.graphicsQuality, 'ultra');
  assert.equal(kept.settings.graphicsAuto, false);
});

test('graphics tiers cover Very Low through Ultra with accurate auto detection', () => {
  assert.deepEqual(
    GRAPHICS_TIERS.map((g) => g.id),
    ['very-low', 'low', 'medium', 'high', 'very-high', 'ultra']
  );

  // Progressive particle budgets from Very Low (0) to Ultra (18)
  for (let i = 1; i < GRAPHICS_TIERS.length; i++) {
    assert.ok(GRAPHICS_TIERS[i].maxParticles > GRAPHICS_TIERS[i - 1].maxParticles);
  }
  assert.equal(getGraphicsConfig('very-low').svgShadows, false);
  assert.equal(getGraphicsConfig('very-low').animationsEnabled, false);
  assert.equal(getGraphicsConfig('ultra').ambientMotes, true);
  assert.equal(getGraphicsConfig('ultra').glossSheen, true);

  assert.equal(
    evaluateGraphicsTier({ cores: 2, memoryGb: 1, dpr: 1, viewportPixels: 800 * 600 }),
    'very-low'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 4, memoryGb: 2, dpr: 1, viewportPixels: 1280 * 720 }),
    'low'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 4, memoryGb: 4, dpr: 1, viewportPixels: 1280 * 720 }),
    'medium'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 6, memoryGb: 8, dpr: 1, viewportPixels: 1280 * 720 }),
    'high'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 8, memoryGb: 8, dpr: 2, viewportPixels: 1440 * 900 }),
    'very-high'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 12, memoryGb: 16, dpr: 2, viewportPixels: 2560 * 1440 }),
    'ultra'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 16, memoryGb: 32, reducedMotion: true }),
    'low'
  );
  assert.equal(
    evaluateGraphicsTier({ cores: 16, memoryGb: 32, softwareRenderer: true }),
    'low'
  );
});

test('unique per-item specialty tasks cover wire-match, wire-replace, puzzle, and classic', () => {
  const kinds = new Set(REPAIR_ITEMS.map((i) => i.specialTask.kind));
  assert.deepEqual([...kinds].sort(), ['classic', 'puzzle', 'wire-match', 'wire-replace']);

  // Helper to advance an item cleanly to post-swap phase
  const prepToPostSwap = (id: (typeof REPAIR_ITEMS)[number]['id']) => {
    let s = createRepairSession(id, 100);
    for (const sc of s.screws) {
      s = interactWithScrew(s, sc.id, 'screwdriver', 3).session;
    }
    s = interactWithPanel(s, 'parts').session;
    for (const d of s.dirt) {
      for (let i = 0; i < 4; i++) {
        s = wipeDirtPatch(s, d.id, 'brush', 3).session;
      }
    }
    return swapReplacementPart(s, 'parts').session;
  };

  // Wire matching: Cassette Walkman
  let walkman = prepToPostSwap('walkman');
  assert.equal(getRepairPhase(walkman), 'special');
  assert.equal(isSpecialTaskDone(walkman), false);
  const mismatch = connectWirePair(walkman, 'w1', 'w2', 'parts');
  assert.equal(mismatch.kind, 'wrong-tool');
  assert.equal(mismatch.shake, true);
  walkman = connectWirePair(walkman, 'w1', 'w1', 'parts').session;
  walkman = connectWirePair(walkman, 'w2', 'w2', 'parts').session;
  const wmDone = connectWirePair(walkman, 'w3', 'w3', 'parts');
  assert.equal(wmDone.kind, 'step-complete');
  assert.equal(getRepairPhase(wmDone.session), 'solder');

  // Wire replacement: Walnut Table Radio
  let radio = prepToPostSwap('radio');
  assert.equal(getRepairPhase(radio), 'special');
  for (const wid of ['wr1', 'wr2', 'wr3']) {
    const rm = interactWireReplace(radio, wid, 'parts');
    assert.equal(rm.session.specialState.wireStates[wid], 'empty');
    radio = interactWireReplace(rm.session, wid, 'parts').session;
    assert.equal(radio.specialState.wireStates[wid], 'new');
  }
  assert.equal(getRepairPhase(radio), 'solder');

  // Dial puzzle: Twin-Lens Camera (startAngles: 90, 180, 270 -> need 3, 2, 1 clockwise turns)
  let cam = prepToPostSwap('camera');
  assert.equal(getRepairPhase(cam), 'special');
  for (let i = 0; i < 3; i++) cam = rotatePuzzleDial(cam, 'd1', 'parts').session;
  for (let i = 0; i < 2; i++) cam = rotatePuzzleDial(cam, 'd2', 'parts').session;
  const camDone = rotatePuzzleDial(cam, 'd3', 'parts');
  assert.equal(camDone.kind, 'step-complete');
  assert.equal(getRepairPhase(camDone.session), 'solder');
  assert.ok(getProgressSnapshot(camDone.session).totalSteps === 8);
});

test('tightened screws always finish upright on + (multiple of 90 deg) across all tiers', () => {
  const combos: Array<[1 | 2 | 3, 1 | 2 | 3]> = [
    [1, 1],
    [1, 2],
    [1, 3],
    [2, 3],
    [3, 1],
  ];
  for (const [unscrewTier, screwTier] of combos) {
    let s = createRepairSession('brass-lamp', 100);
    // Unscrew completely
    while (getRepairPhase(s) === 'unscrew') {
      for (const sc of s.screws) {
        if (!sc.removed) s = interactWithScrew(s, sc.id, 'screwdriver', unscrewTier).session;
      }
    }
    // Finish interior quickly
    s = interactWithPanel(s, 'parts').session;
    for (const d of s.dirt) {
      for (let i = 0; i < 4; i++) s = wipeDirtPatch(s, d.id, 'brush', 3).session;
    }
    s = swapReplacementPart(s, 'parts').session;
    s = advanceSolderPad(s, 'p1', 'solder', 2, 3).session;
    s = interactWithPanel(s, 'parts').session;
    assert.equal(getRepairPhase(s), 'screw');

    // Tighten all screws back in
    while (getRepairPhase(s) === 'screw') {
      for (const sc of s.screws) {
        if (sc.removed || sc.turns > 0.01) {
          s = interactWithScrew(s, sc.id, 'screwdriver', screwTier).session;
        }
      }
    }
    assert.equal(getRepairPhase(s), 'test');
    for (const sc of s.screws) {
      assert.equal(
        Math.abs(sc.angle % 90),
        0,
        `Screw ${sc.id} (${unscrewTier}->${screwTier}) landed at ${sc.angle}deg instead of upright +`
      );
    }
  }
});
