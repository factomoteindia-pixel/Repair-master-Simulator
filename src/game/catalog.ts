import {
  CustomerId,
  CustomerSpec,
  DecorSpec,
  ItemId,
  MatSpec,
  RepairItemSpec,
  ToolId,
  ToolUpgradeTrack,
} from './types';

export const CUSTOMERS: Record<CustomerId, CustomerSpec> = {
  zoe: {
    id: 'zoe',
    name: 'Zoe',
    role: 'Street Courier',
    avatar: './src/assets/images/customer_zoe_1797937667575.jpg',
    accent: '#6f4b86',
  },
  toby: {
    id: 'toby',
    name: 'Toby',
    role: 'Morning Paperboy',
    avatar: './src/assets/images/customer_toby_1797937666441.jpg',
    accent: '#3d6a89',
  },
  clara: {
    id: 'clara',
    name: 'Clara',
    role: 'Corner Baker',
    avatar: './src/assets/images/customer_clara_1797937668543.jpg',
    accent: '#56785c',
  },
};

export const ITEM_STORIES: Record<
  ItemId,
  {
    customer: CustomerId;
    dropLines: string[];
    pickupLine: string;
    timeSlot: string;
  }
> = {
  'brass-lamp': {
    customer: 'zoe',
    timeSlot: '10:45',
    dropLines: [
      "Oh, the shop's lights are back on! Hi! I'm Zoe, I do the deliveries around this street.",
      'My bedside brass lamp is caked in dust and flickers out whenever I pull the chain.',
      'Could you give it a gentle clean and fresh bulb before my evening route?',
    ],
    pickupLine: 'Whoa — that golden glow is warm as sunrise! Thank you so much!',
  },
  walkman: {
    customer: 'toby',
    timeSlot: '11:40',
    dropLines: [
      "Are you the new repair master? I'm Toby! I deliver papers before six every morning.",
      'My trusty cassette player stopped spinning halfway through my favorite mixtape!',
      'Think you could pop it open and swap in a fresh drive belt?',
    ],
    pickupLine: 'YES! My morning soundtrack is back! Wait till the street hears this!',
  },
  radio: {
    customer: 'clara',
    timeSlot: '13:15',
    dropLines: [
      'Good afternoon, dear. I brought fresh warmth from the bakery up the lane.',
      'Our old walnut counter radio lost its dial glow last rainy Sunday.',
      'Would you mind brushing out the dust and checking the tuning capacitor?',
    ],
    pickupLine: 'Oh, listen to that lovely hum. The bakery finally feels like home again.',
  },
  camera: {
    customer: 'zoe',
    timeSlot: '14:30',
    dropLines: [
      'Back again! I found my granddad’s twin-lens camera tucked on the parcel shelf.',
      'The glass is hazy and the shutter spring feels stiff as winter air.',
      'Could you polish it up so I can snap a photo of the whole block?',
    ],
    pickupLine: 'Click — crisp as new! That shutter sound gave me chills!',
  },
  robot: {
    customer: 'toby',
    timeSlot: '15:20',
    dropLines: [
      'Look who took a tumble off my desk — Captain Brass, my wind-up robot!',
      'His chest gear stripped right out and his eyes stopped lighting up.',
      'Can you patch his gears so he marches again?',
    ],
    pickupLine: 'Look at those glowing eyes! Captain Brass is reporting for duty!',
  },
  'music-box': {
    customer: 'clara',
    timeSlot: '16:10',
    dropLines: [
      'This little cedar music box belonged to my sister back in forty-nine.',
      'One brass comb tine bent out of tune and now the melody pauses halfway.',
      'Take your time — I’d love to hear it twinkle once more.',
    ],
    pickupLine: 'Every single note sings just like I remembered. Bless your careful hands.',
  },
  toaster: {
    customer: 'zoe',
    timeSlot: '17:05',
    dropLines: [
      'Urgent breakfast emergency! My copper toaster refuses to warm a single slice.',
      'Looks like crumbs and rust took over the heating coil inside.',
      'Think you can bring back the golden ding?',
    ],
    pickupLine: 'Perfection! First round of sourdough toast is on me tomorrow!',
  },
  timer: {
    customer: 'clara',
    timeSlot: '17:50',
    dropLines: [
      'Last errand of the day! My mint kitchen timer stopped ringing before the pies burn.',
      'It needs a careful scrub and a fresh coiled mainspring inside.',
      'Could you help keep my bakery right on schedule?',
    ],
    pickupLine: 'Hear that cheerful bell? Not a single cinnamon roll will burn now!',
  },
};

export const TOOL_ORDER: {
  id: ToolId;
  name: string;
  short: string;
  key: string;
  hint: string;
}[] = [
  {
    id: 'screwdriver',
    name: 'Screwdriver',
    short: 'Driver',
    key: '1',
    hint: 'Tap screws to turn',
  },
  {
    id: 'brush',
    name: 'Soft Brush',
    short: 'Brush',
    key: '2',
    hint: 'Wipe dust & rust',
  },
  {
    id: 'solder',
    name: 'Solder Iron',
    short: 'Solder',
    key: '3',
    hint: 'Hold joints to melt',
  },
  {
    id: 'parts',
    name: 'Hands & Parts',
    short: 'Parts',
    key: '4',
    hint: 'Lift cover & swap part',
  },
  {
    id: 'power',
    name: 'Power Test',
    short: 'Test',
    key: '5',
    hint: 'Flip switch to test',
  },
];

export const REPAIR_ITEMS: RepairItemSpec[] = [
  {
    id: 'brass-lamp',
    name: 'Brass Table Lamp',
    year: '1974',
    theme: 'electronics',
    tagline: 'Flickering bedside heirloom with a cloudy brass dome.',
    partName: 'Filament Bulb',
    partShort: 'New Bulb',
    coverLabel: 'Brass Diffuser',
    testActionLabel: 'Pull Chain',
    testEffectLabel: 'Warm amber glow restored',
    baseReward: 40,
    tipBonus: 15,
    accentColor: '#c98a2c',
    difficulty: 'Cozy',
    screws: [
      { id: 's1', x: 168, y: 274, label: 'Left bezel screw' },
      { id: 's2', x: 352, y: 274, label: 'Right bezel screw' },
    ],
    dirt: [
      { id: 'd1', x: 224, y: 214, r: 34, kind: 'dust', label: 'Upper dust patch' },
      { id: 'd2', x: 298, y: 226, r: 36, kind: 'grime', label: 'Right brass tarnish' },
      { id: 'd3', x: 256, y: 266, r: 30, kind: 'rust', label: 'Socket grime' },
    ],
    partSlot: { x: 260, y: 186 },
    solderPads: [{ id: 'p1', x: 260, y: 252, label: 'Lead wire joint' }],
    powerSwitch: { x: 332, y: 244 },
    specialTask: {
      kind: 'classic',
      title: 'Classic Restoration',
      instruction: 'Clean, swap bulb, and solder the lead wire',
      badge: 'Classic Solder',
    },
  },
  {
    id: 'walkman',
    name: 'Cassette Walkman',
    year: '1986',
    theme: 'electronics',
    tagline: 'Beloved mixtape player with a snapped drive belt.',
    partName: 'Rubber Drive Belt',
    partShort: 'New Belt',
    coverLabel: 'Tape Door',
    testActionLabel: 'Press Play',
    testEffectLabel: 'Reels spin with warm lo-fi tune',
    baseReward: 55,
    tipBonus: 20,
    accentColor: '#3e6d8a',
    difficulty: 'Cozy',
    screws: [
      { id: 's1', x: 162, y: 132, label: 'Top-left case screw' },
      { id: 's2', x: 358, y: 132, label: 'Top-right case screw' },
      { id: 's3', x: 162, y: 288, label: 'Bottom-left case screw' },
      { id: 's4', x: 358, y: 288, label: 'Bottom-right case screw' },
    ],
    dirt: [
      { id: 'd1', x: 212, y: 200, r: 34, kind: 'dust', label: 'Left reel dust' },
      { id: 'd2', x: 310, y: 198, r: 34, kind: 'grime', label: 'Capstan smudge' },
      { id: 'd3', x: 260, y: 258, r: 32, kind: 'rust', label: 'Tape head oxide' },
    ],
    partSlot: { x: 260, y: 198 },
    solderPads: [
      { id: 'p1', x: 194, y: 268, label: 'Headphone jack pad' },
      { id: 'p2', x: 326, y: 268, label: 'Motor lead pad' },
    ],
    powerSwitch: { x: 352, y: 98 },
    specialTask: {
      kind: 'wire-match',
      title: 'Audio Wire Matching',
      instruction: 'Match each colored audio lead to its paired jack',
      badge: 'Wire Match',
      wireMatches: [
        { id: 'w1', label: 'Left Out', rightLabel: 'L-Jack', color: '#3b82b6', symbol: 'L' },
        { id: 'w2', label: 'Right Out', rightLabel: 'R-Jack', color: '#c95c42', symbol: 'R' },
        { id: 'w3', label: 'Motor Drive', rightLabel: 'DC-Bus', color: '#d9a43c', symbol: 'M' },
      ],
    },
  },
  {
    id: 'radio',
    name: 'Walnut Table Radio',
    year: '1962',
    theme: 'electronics',
    tagline: 'Living room classic waiting for its golden dial glow.',
    partName: 'Tuning Capacitor',
    partShort: 'Capacitor',
    coverLabel: 'Rear Grille',
    testActionLabel: 'Tune Dial',
    testEffectLabel: 'Warm broadcast glow & chime',
    baseReward: 65,
    tipBonus: 25,
    accentColor: '#9b5a34',
    difficulty: 'Steady',
    screws: [
      { id: 's1', x: 132, y: 138, label: 'Top-left grille bolt' },
      { id: 's2', x: 388, y: 138, label: 'Top-right grille bolt' },
      { id: 's3', x: 132, y: 280, label: 'Bottom-left grille bolt' },
      { id: 's4', x: 388, y: 280, label: 'Bottom-right grille bolt' },
    ],
    dirt: [
      { id: 'd1', x: 190, y: 185, r: 36, kind: 'dust', label: 'Speaker cloth lint' },
      { id: 'd2', x: 266, y: 194, r: 36, kind: 'grime', label: 'Vacuum tube soot' },
      { id: 'd3', x: 334, y: 238, r: 34, kind: 'rust', label: 'Chassis rust spot' },
    ],
    partSlot: { x: 214, y: 210 },
    solderPads: [
      { id: 'p1', x: 312, y: 188, label: 'Power rail lug' },
      { id: 'p2', x: 312, y: 248, label: 'Ground wire lug' },
    ],
    powerSwitch: { x: 368, y: 240 },
    specialTask: {
      kind: 'wire-replace',
      title: 'Power Wire Replacement',
      instruction: 'Pull out the 3 frayed wires and snap in fresh leads',
      badge: 'Wire Replace',
      wireReplaces: [
        { id: 'wr1', label: 'Power Lead', oldIssue: 'Frayed jacket', color: '#c4523b', symbol: 'P' },
        { id: 'wr2', label: 'Dial Lamp', oldIssue: 'Cracked sleeve', color: '#d9a43c', symbol: 'D' },
        { id: 'wr3', label: 'Ground Bus', oldIssue: 'Oxidized core', color: '#2b8a80', symbol: 'G' },
      ],
    },
  },
  {
    id: 'camera',
    name: 'Twin-Lens Camera',
    year: '1958',
    theme: 'electronics',
    tagline: 'Vintage street camera with hazy glass and stuck shutter.',
    partName: 'Shutter Spring',
    partShort: 'Spring',
    coverLabel: 'Front Bezel',
    testActionLabel: 'Snap Shutter',
    testEffectLabel: 'Crisp shutter click & warm flash',
    baseReward: 70,
    tipBonus: 25,
    accentColor: '#4e5d56',
    difficulty: 'Steady',
    screws: [
      { id: 's1', x: 182, y: 120, label: 'Upper-left mount screw' },
      { id: 's2', x: 338, y: 120, label: 'Upper-right mount screw' },
      { id: 's3', x: 182, y: 294, label: 'Lower-left mount screw' },
      { id: 's4', x: 338, y: 294, label: 'Lower-right mount screw' },
    ],
    dirt: [
      { id: 'd1', x: 260, y: 158, r: 34, kind: 'dust', label: 'Finder glass haze' },
      { id: 'd2', x: 260, y: 242, r: 38, kind: 'grime', label: 'Taking lens smudge' },
      { id: 'd3', x: 204, y: 242, r: 28, kind: 'rust', label: 'Shutter edge speck' },
    ],
    partSlot: { x: 260, y: 242 },
    solderPads: [
      { id: 'p1', x: 320, y: 186, label: 'Flash sync pin' },
    ],
    powerSwitch: { x: 346, y: 146 },
    specialTask: {
      kind: 'puzzle',
      title: 'Shutter Ring Puzzle',
      instruction: 'Rotate all 3 brass rings until the notches point up',
      badge: 'Dial Puzzle',
      puzzleDials: [
        { id: 'd1', label: 'Aperture', startAngle: 90, color: '#d19e43' },
        { id: 'd2', label: 'Focus', startAngle: 180, color: '#5c8c84' },
        { id: 'd3', label: 'Shutter', startAngle: 270, color: '#b56749' },
      ],
    },
  },
  {
    id: 'robot',
    name: 'Tin Wind-Up Robot',
    year: '1965',
    theme: 'toys',
    tagline: 'Cheerful pocket automaton missing a brass chest gear.',
    partName: 'Brass Drive Gear',
    partShort: 'New Gear',
    coverLabel: 'Chest Plate',
    testActionLabel: 'Wind Key',
    testEffectLabel: 'Eyes glow & gears spin happily',
    baseReward: 60,
    tipBonus: 20,
    accentColor: '#b9533f',
    difficulty: 'Cozy',
    screws: [
      { id: 's1', x: 196, y: 172, label: 'Top-left chest screw' },
      { id: 's2', x: 324, y: 172, label: 'Top-right chest screw' },
      { id: 's3', x: 196, y: 276, label: 'Bottom-left chest screw' },
      { id: 's4', x: 324, y: 276, label: 'Bottom-right chest screw' },
    ],
    dirt: [
      { id: 'd1', x: 230, y: 208, r: 34, kind: 'rust', label: 'Upper gear rust' },
      { id: 'd2', x: 294, y: 242, r: 34, kind: 'grime', label: 'Old oil buildup' },
      { id: 'd3', x: 260, y: 112, r: 28, kind: 'dust', label: 'Visor dust' },
    ],
    partSlot: { x: 260, y: 222 },
    solderPads: [
      { id: 'p1', x: 226, y: 262, label: 'Eye lamp wire' },
    ],
    powerSwitch: { x: 368, y: 224 },
    specialTask: {
      kind: 'puzzle',
      title: 'Gear Timing Puzzle',
      instruction: 'Rotate the 3 gear dials to align every mark at 12 o’clock',
      badge: 'Gear Puzzle',
      puzzleDials: [
        { id: 'g1', label: 'Drive Gear', startAngle: 180, color: '#c95e47' },
        { id: 'g2', label: 'Idler Wheel', startAngle: 270, color: '#d9a949' },
        { id: 'g3', label: 'Eye Cam', startAngle: 90, color: '#4c7e96' },
      ],
    },
  },
  {
    id: 'music-box',
    name: 'Cedar Music Box',
    year: '1949',
    theme: 'toys',
    tagline: 'Hand-carved keepsake missing one bright brass note.',
    partName: 'Brass Comb Tine',
    partShort: 'Comb Tine',
    coverLabel: 'Carved Lid',
    testActionLabel: 'Turn Crank',
    testEffectLabel: 'Sweet twinkling melody plays',
    baseReward: 65,
    tipBonus: 25,
    accentColor: '#8d5b3e',
    difficulty: 'Steady',
    screws: [
      { id: 's1', x: 158, y: 162, label: 'Left hinge screw' },
      { id: 's2', x: 362, y: 162, label: 'Right hinge screw' },
    ],
    dirt: [
      { id: 'd1', x: 210, y: 206, r: 34, kind: 'dust', label: 'Pin drum lint' },
      { id: 'd2', x: 306, y: 212, r: 34, kind: 'grime', label: 'Resin film' },
      { id: 'd3', x: 260, y: 256, r: 32, kind: 'rust', label: 'Comb base tarnish' },
    ],
    partSlot: { x: 260, y: 254 },
    solderPads: [
      { id: 'p1', x: 196, y: 252, label: 'Damper clip pad' },
      { id: 'p2', x: 326, y: 252, label: 'Spring anchor pad' },
    ],
    powerSwitch: { x: 392, y: 224 },
    specialTask: {
      kind: 'wire-match',
      title: 'Melody Line Matching',
      instruction: 'Match each note trigger wire to its brass comb slot',
      badge: 'Note Match',
      wireMatches: [
        { id: 'm1', label: 'Do Chime', rightLabel: 'Tine C', color: '#8f5b3a', symbol: 'C' },
        { id: 'm2', label: 'Mi Chime', rightLabel: 'Tine E', color: '#498276', symbol: 'E' },
        { id: 'm3', label: 'Sol Chime', rightLabel: 'Tine G', color: '#cf9e42', symbol: 'G' },
      ],
    },
  },
  {
    id: 'toaster',
    name: 'Copper Toaster',
    year: '1954',
    theme: 'kitchenware',
    tagline: 'Sunny breakfast staple with a tired heating ribbon.',
    partName: 'Heating Coil',
    partShort: 'New Coil',
    coverLabel: 'Copper Shell',
    testActionLabel: 'Push Lever',
    testEffectLabel: 'Golden glow & cheerful toast ding',
    baseReward: 75,
    tipBonus: 25,
    accentColor: '#b56c3b',
    difficulty: 'Craft',
    screws: [
      { id: 's1', x: 154, y: 156, label: 'Top-left shell bolt' },
      { id: 's2', x: 366, y: 156, label: 'Top-right shell bolt' },
      { id: 's3', x: 154, y: 280, label: 'Bottom-left shell bolt' },
      { id: 's4', x: 366, y: 280, label: 'Bottom-right shell bolt' },
    ],
    dirt: [
      { id: 'd1', x: 204, y: 206, r: 36, kind: 'grime', label: 'Toasted crumb soot' },
      { id: 'd2', x: 314, y: 204, r: 36, kind: 'dust', label: 'Right slot dust' },
      { id: 'd3', x: 260, y: 256, r: 34, kind: 'rust', label: 'Crumb tray rust' },
    ],
    partSlot: { x: 260, y: 202 },
    solderPads: [
      { id: 'p1', x: 194, y: 256, label: 'Thermostat lug L' },
      { id: 'p2', x: 326, y: 256, label: 'Thermostat lug R' },
    ],
    powerSwitch: { x: 404, y: 214 },
    specialTask: {
      kind: 'wire-replace',
      title: 'Heating Harness Swap',
      instruction: 'Remove scorched heating leads and install fresh braided wires',
      badge: 'Wire Replace',
      wireReplaces: [
        { id: 'tr1', label: 'Left Coil', oldIssue: 'Scorched braid', color: '#c45e36', symbol: 'L' },
        { id: 'tr2', label: 'Right Coil', oldIssue: 'Brittle insulation', color: '#d99e36', symbol: 'R' },
        { id: 'tr3', label: 'Latch Sensor', oldIssue: 'Heat split', color: '#4b6b84', symbol: 'S' },
      ],
    },
  },
  {
    id: 'timer',
    name: 'Enamel Kitchen Timer',
    year: '1968',
    theme: 'kitchenware',
    tagline: 'Mint-enamel bakery timer whose bell forgot to ring.',
    partName: 'Coiled Mainspring',
    partShort: 'Mainspring',
    coverLabel: 'Dial Ring',
    testActionLabel: 'Twist Dial',
    testEffectLabel: 'Steady ticking & bright brass bell',
    baseReward: 70,
    tipBonus: 25,
    accentColor: '#56887d',
    difficulty: 'Craft',
    screws: [
      { id: 's1', x: 260, y: 112, label: 'Top bezel screw' },
      { id: 's2', x: 170, y: 266, label: 'Lower-left screw' },
      { id: 's3', x: 350, y: 266, label: 'Lower-right screw' },
    ],
    dirt: [
      { id: 'd1', x: 222, y: 178, r: 34, kind: 'grime', label: 'Kitchen grease haze' },
      { id: 'd2', x: 300, y: 224, r: 34, kind: 'rust', label: 'Bell rim patina' },
      { id: 'd3', x: 224, y: 242, r: 28, kind: 'dust', label: 'Gear dust speck' },
    ],
    partSlot: { x: 260, y: 212 },
    solderPads: [
      { id: 'p1', x: 312, y: 162, label: 'Bell striker clip' },
    ],
    powerSwitch: { x: 260, y: 212 },
    specialTask: {
      kind: 'puzzle',
      title: 'Mainspring Dial Puzzle',
      instruction: 'Rotate all 3 timing dials until every marker aligns up',
      badge: 'Dial Puzzle',
      puzzleDials: [
        { id: 't1', label: 'Bell Cam', startAngle: 270, color: '#56887d' },
        { id: 't2', label: 'Escapement', startAngle: 90, color: '#d49f46' },
        { id: 't3', label: 'Zero Stop', startAngle: 180, color: '#9c5c49' },
      ],
    },
  },
];

export const ITEM_BY_ID: Record<ItemId, RepairItemSpec> = Object.fromEntries(
  REPAIR_ITEMS.map((item) => [item.id, item])
) as Record<ItemId, RepairItemSpec>;

export const TOOL_UPGRADES: ToolUpgradeTrack[] = [
  {
    id: 'screwdriver',
    name: 'Screwdriver',
    tiers: [
      { tier: 1, name: 'Slotted Wood', effect: '3 taps per screw', cost: 0 },
      { tier: 2, name: 'Ratchet Brass', effect: '2 taps per screw', cost: 80 },
      { tier: 3, name: 'Precision Kit', effect: '1 crisp turn per screw', cost: 160 },
    ],
  },
  {
    id: 'brush',
    name: 'Cleaning Brush',
    tiers: [
      { tier: 1, name: 'Soft Bristle', effect: 'Gentle wiping pace', cost: 0 },
      { tier: 2, name: 'Chamois Cloth', effect: '1.6× wider & faster wipe', cost: 75 },
      { tier: 3, name: 'Restorer Kit', effect: '2.5× deep gleam sweep', cost: 150 },
    ],
  },
  {
    id: 'solder',
    name: 'Soldering Iron',
    tiers: [
      { tier: 1, name: 'Standard Iron', effect: 'Steady warm melt', cost: 0 },
      { tier: 2, name: 'Ceramic Tip', effect: '1.6× faster tin flow', cost: 90 },
      { tier: 3, name: 'Master Station', effect: '2.4× instant gold bead', cost: 175 },
    ],
  },
];

export const WORKBENCH_MATS: MatSpec[] = [
  {
    id: 'blueprint',
    name: 'Blue Drafting Mat',
    subtitle: 'Classic cozy repair grid',
    cost: 0,
    swatch: '#5fa0d0',
    border: '#3e77a4',
  },
  {
    id: 'teal',
    name: 'Teal Cutting Mat',
    subtitle: 'Diagonal grid craft mat',
    cost: 0,
    swatch: '#1a7d75',
    border: '#10544f',
  },
  {
    id: 'sage',
    name: 'Sage Cutting Mat',
    subtitle: 'Soft olive workshop grid',
    cost: 0,
    swatch: '#6b7f6e',
    border: '#506152',
  },
  {
    id: 'linen',
    name: 'Linen Blueprint',
    subtitle: 'Warm cream drafting pad',
    cost: 55,
    swatch: '#dfd6c5',
    border: '#b8ac98',
  },
  {
    id: 'felt',
    name: 'Terracotta Felt',
    subtitle: 'Cushioned wool runner',
    cost: 70,
    swatch: '#9e5b48',
    border: '#764031',
  },
  {
    id: 'slate',
    name: 'Blue Slate Pad',
    subtitle: 'Crisp high-contrast mat',
    cost: 85,
    swatch: '#3f4e5c',
    border: '#2c3742',
  },
];

export const SHELF_DECOR: DecorSpec[] = [
  { id: 'mug', name: 'Ceramic Tea Mug', cost: 35, slotIndex: 0 },
  { id: 'fern', name: 'Potted Fern', cost: 45, slotIndex: 1 },
  { id: 'cactus', name: 'Mini Desk Cactus', cost: 50, slotIndex: 2 },
  { id: 'manuals', name: 'Repair Manuals', cost: 60, slotIndex: 3 },
  { id: 'magnifier', name: 'Brass Magnifier', cost: 75, slotIndex: 4 },
  { id: 'lights', name: 'Warm String Lights', cost: 95, slotIndex: 5 },
];
