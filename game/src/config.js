// Gobble's Great Escape — shared tuning and the autumn palette.
// One clear job: every number and colour the other modules agree on lives here.
export const VIEW_W = 960;
export const VIEW_H = 600;

export const PALETTE = {
  sky: '#f7e8c9',
  grass: '#8fae5a',
  grassDark: '#7a9c4b',
  dirt: '#c9a06a',
  dirtDark: '#b98d55',
  fence: '#8a5a2b',
  hay: '#e8c95a',
  hayDark: '#d4af37',
  barnRed: '#a63d2f',
  barnDark: '#7e2c22',
  kitchenFloor: '#d9c1a3',
  kitchenTile: '#c9b18c',
  ovenHot: '#e25822',
  ovenGlow: '#ffb347',
  leafOrange: '#e07b39',
  leafRed: '#c94f32',
  leafGold: '#e8b93c',
  turkeyBrown: '#7a4a21',
  turkeyTan: '#c98d4b',
  featherRed: '#b03a2e',
  farmerBlue: '#3b5b8c',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9a441',
  gateGreen: '#3f8f4f',
  ink: '#3a2415',
  cream: '#fff6e3',
  danger: '#c0392b',
};

export const TUNING = {
  turkeySpeed: 235,
  turkeyDashSpeed: 520,
  turkeyDashTime: 0.16,
  turkeyDashCooldown: 0.9,
  turkeyRadius: 16,
  lives: 3,
  cornScore: 10,
  goldenCornScore: 50,
  stageClearBonus: 250,
  escapeBonus: 500,
  comboWindowSec: 4,
  invulnerableSec: 1.2,
  farmerBaseSpeed: 168,
  farmerChaseSpeed: 205,
  farmerSightRange: 250,
  farmerCatchRange: 24,
  knifeSpeed: 340,
  knifeThrowCooldown: 2.4,
  ovenDamageTickSec: 0.5,
  stageTimeSec: 90,
};

// Deterministic-ish helper: a tiny mulberry32 so a ?seed= shot is reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function dist(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

export function circleHitsRect(cx, cy, r, rect) {
  const nx = clamp(cx, rect.x, rect.x + rect.w);
  const ny = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}
