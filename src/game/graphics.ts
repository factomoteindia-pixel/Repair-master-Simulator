import { GraphicsTier } from './types';

export interface GraphicsConfig {
  id: GraphicsTier;
  label: string;
  shortLabel: string;
  description: string;
  maxParticles: number;
  particleMultiplier: number;
  svgShadows: boolean;
  glowHalos: boolean;
  ambientLighting: boolean;
  ambientMotes: boolean;
  moteCount: number;
  matGridDetail: 'flat' | 'basic' | 'standard' | 'full' | 'ruler';
  animationsEnabled: boolean;
  glossSheen: boolean;
}

export const GRAPHICS_TIERS: GraphicsConfig[] = [
  {
    id: 'very-low',
    label: 'Very Low',
    shortLabel: 'V. Low',
    description: 'Flat surfaces, no shadows, particles, or animations for oldest devices.',
    maxParticles: 0,
    particleMultiplier: 0,
    svgShadows: false,
    glowHalos: false,
    ambientLighting: false,
    ambientMotes: false,
    moteCount: 0,
    matGridDetail: 'flat',
    animationsEnabled: false,
    glossSheen: false,
  },
  {
    id: 'low',
    label: 'Low',
    shortLabel: 'Low',
    description: 'Basic grid lines, light shadows, and tiny particle sparks.',
    maxParticles: 3,
    particleMultiplier: 0.35,
    svgShadows: false,
    glowHalos: false,
    ambientLighting: false,
    ambientMotes: false,
    moteCount: 0,
    matGridDetail: 'basic',
    animationsEnabled: true,
    glossSheen: false,
  },
  {
    id: 'medium',
    label: 'Medium',
    shortLabel: 'Med',
    description: 'Balanced cutting-mat grid, soft shadows, and crisp glow effects.',
    maxParticles: 6,
    particleMultiplier: 0.7,
    svgShadows: true,
    glowHalos: true,
    ambientLighting: false,
    ambientMotes: false,
    moteCount: 0,
    matGridDetail: 'standard',
    animationsEnabled: true,
    glossSheen: false,
  },
  {
    id: 'high',
    label: 'High',
    shortLabel: 'High',
    description: 'Full diagonal mat lines, rich depth shadows, and warm vignette.',
    maxParticles: 10,
    particleMultiplier: 1,
    svgShadows: true,
    glowHalos: true,
    ambientLighting: true,
    ambientMotes: false,
    moteCount: 0,
    matGridDetail: 'full',
    animationsEnabled: true,
    glossSheen: false,
  },
  {
    id: 'very-high',
    label: 'Very High',
    shortLabel: 'V. High',
    description: 'Warm sunbeam glow, brass sheen highlights, and drifting dust motes.',
    maxParticles: 14,
    particleMultiplier: 1.35,
    svgShadows: true,
    glowHalos: true,
    ambientLighting: true,
    ambientMotes: true,
    moteCount: 5,
    matGridDetail: 'ruler',
    animationsEnabled: true,
    glossSheen: true,
  },
  {
    id: 'ultra',
    label: 'Ultra',
    shortLabel: 'Ultra',
    description: 'Maximum lighting bloom, specular glass sheen, ruler mat, and lush bursts.',
    maxParticles: 18,
    particleMultiplier: 1.75,
    svgShadows: true,
    glowHalos: true,
    ambientLighting: true,
    ambientMotes: true,
    moteCount: 8,
    matGridDetail: 'ruler',
    animationsEnabled: true,
    glossSheen: true,
  },
];

export const GRAPHICS_CONFIG_BY_ID: Record<GraphicsTier, GraphicsConfig> =
  Object.fromEntries(GRAPHICS_TIERS.map((g) => [g.id, g])) as Record<
    GraphicsTier,
    GraphicsConfig
  >;

export const VALID_GRAPHICS_TIERS = new Set<GraphicsTier>(
  GRAPHICS_TIERS.map((g) => g.id)
);

export interface DeviceHints {
  cores?: number;
  memoryGb?: number;
  reducedMotion?: boolean;
  dpr?: number;
  viewportPixels?: number;
  softwareRenderer?: boolean;
}

export function isValidGraphicsTier(val: unknown): val is GraphicsTier {
  return typeof val === 'string' && VALID_GRAPHICS_TIERS.has(val as GraphicsTier);
}

export function getGraphicsConfig(tier: GraphicsTier): GraphicsConfig {
  return GRAPHICS_CONFIG_BY_ID[tier] ?? GRAPHICS_CONFIG_BY_ID.high;
}

/**
 * Pure, testable hardware estimator returning the best-fit graphics tier.
 */
export function evaluateGraphicsTier(hints: DeviceHints): GraphicsTier {
  if (hints.reducedMotion) return 'low';
  if (hints.softwareRenderer) return 'low';

  let score = 0;
  const cores = hints.cores ?? 4;
  const memory = hints.memoryGb ?? 4;
  const dpr = hints.dpr ?? 1;
  const pixels = hints.viewportPixels ?? 1280 * 720;

  if (cores <= 2) score += 0;
  else if (cores <= 4) score += 2;
  else if (cores <= 6) score += 3;
  else if (cores <= 8) score += 4;
  else score += 5;

  if (memory <= 1) score += 0;
  else if (memory <= 2) score += 1;
  else if (memory <= 4) score += 2;
  else if (memory <= 8) score += 4;
  else score += 5;

  if (dpr >= 2) score += 1;
  if (pixels >= 1920 * 1080) score += 1;
  else if (pixels <= 640 * 480) score -= 1;

  if (score <= 1) return 'very-low';
  if (score <= 3) return 'low';
  if (score <= 5) return 'medium';
  if (score <= 7) return 'high';
  if (score <= 9) return 'very-high';
  return 'ultra';
}

function isSoftwareGlRenderer(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '').toLowerCase();
    return (
      renderer.includes('swiftshader') ||
      renderer.includes('llvmpipe') ||
      renderer.includes('software')
    );
  } catch {
    return false;
  }
}

export function detectRecommendedGraphics(overrideHints?: DeviceHints): GraphicsTier {
  if (overrideHints) {
    return evaluateGraphicsTier(overrideHints);
  }
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'high';
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const reducedMotion =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;
  const dpr = window.devicePixelRatio || 1;
  const width = window.screen?.width || window.innerWidth || 1280;
  const height = window.screen?.height || window.innerHeight || 720;

  return evaluateGraphicsTier({
    cores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined,
    memoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined,
    reducedMotion,
    dpr,
    viewportPixels: width * height,
    softwareRenderer: isSoftwareGlRenderer(),
  });
}
