import type { AssignedDebuff, DebuffType, Timing } from './types';

export const DEBUFF_LABELS: Record<DebuffType, string> = {
  waterCompression: '水圧縮',
  forkedLightning: 'フォークライトニング',
  accelerationBomb: '加速度爆弾',
  curseShriek: '呪詛の叫声',
  chaosFire: '混沌の炎',
  chaosWater: '混沌の水',
};

export const TIMING_LABELS: Record<Timing, string> = {
  early: '早',
  late: '遅',
};

/** 表示順: curseShriek → waterCompression → forkedLightning → accelerationBomb → chaosFire → chaosWater */
export const DEBUFF_DISPLAY_ORDER: DebuffType[] = [
  'curseShriek',
  'waterCompression',
  'forkedLightning',
  'accelerationBomb',
  'chaosFire',
  'chaosWater',
];

export const DEBUFF_ICON_PATHS: Record<DebuffType, string> = {
  waterCompression: 'icons/water-compression.png',
  forkedLightning: 'icons/forked-lightning.png',
  accelerationBomb: 'icons/acceleration-bomb.png',
  curseShriek: 'icons/curse-shriek.png',
  chaosFire: 'icons/chaos-fire.png',
  chaosWater: 'icons/chaos-water.png',
};

export function sortDebuffsForDisplay<T extends { type: DebuffType; timing: Timing }>(
  debuffs: T[],
): T[] {
  return [...debuffs].sort(compareDebuffsForDisplay);
}

export function sortDebuffIndices(debuffs: AssignedDebuff[]): number[] {
  const indices = debuffs.map((_, index) => index);
  return indices.sort((i, j) => compareDebuffsForDisplay(debuffs[i], debuffs[j]));
}

function compareDebuffsForDisplay<T extends { type: DebuffType; timing: Timing }>(
  a: T,
  b: T,
): number {
  if (a.timing !== b.timing) {
    return a.timing === 'early' ? -1 : 1;
  }
  return DEBUFF_DISPLAY_ORDER.indexOf(a.type) - DEBUFF_DISPLAY_ORDER.indexOf(b.type);
}
