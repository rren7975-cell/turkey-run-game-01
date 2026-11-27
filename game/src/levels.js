// Gobble's Great Escape — the three stages, farmyard to kitchen.
// Each stage is data: its floor, walls, haystacks, corn, the oven and
// knife hazards, the farmer's patrol and where the escape gate stands.
// Difficulty rises: more knives, a hotter oven, a faster farmer.
import { VIEW_W, VIEW_H } from './config.js';

// A wall is {x, y, w, h}; hay is a hiding spot {x, y, r}; corn is a
// pickup {x, y, golden}; oven is a burn zone {x, y, w, h}.
function farmyardStage() {
  return {
    name: 'Stage 1 — The Farmyard',
    subtitle: 'Dawn on the farm. Slip past Farmer Bram and reach the gate!',
    floor: 'farmyard',
    start: { x: 90, y: 300 },
    gate: { x: VIEW_W - 70, y: 300, w: 26, h: 110 },
    walls: [
      { x: 0, y: 0, w: VIEW_W, h: 24 },
      { x: 0, y: VIEW_H - 24, w: VIEW_W, h: 24 },
      { x: 0, y: 0, w: 24, h: VIEW_H },
      { x: VIEW_W - 24, y: 0, w: 24, h: 110 },
      { x: VIEW_W - 24, y: 190, w: 24, h: 190 },
      { x: VIEW_W - 24, y: 410, w: 24, h: 190 },
      { x: 250, y: 90, w: 150, h: 26 },
      { x: 560, y: 420, w: 150, h: 26 },
      { x: 420, y: 200, w: 26, h: 130 },
    ],
    fences: [
      { x: 180, y: 480, w: 180, h: 14 },
      { x: 620, y: 100, w: 180, h: 14 },
    ],
    hay: [
      { x: 330, y: 430, r: 42 },
      { x: 700, y: 170, r: 42 },
      { x: 500, y: 320, r: 36 },
    ],
    corn: [
      { x: 200, y: 150 }, { x: 320, y: 260 }, { x: 480, y: 120 },
      { x: 620, y: 300 }, { x: 760, y: 480 }, { x: 850, y: 160 },
      { x: 150, y: 500 }, { x: 420, y: 520 }, { x: 700, y: 420, golden: true },
    ],
    ovens: [],
    knifeRacks: [],
    farmerSpeed: 1.0,
    knifeCooldown: 3.2,
    patrol: [
      { x: 640, y: 160 }, { x: 640, y: 450 }, { x: 300, y: 450 }, { x: 300, y: 160 },
    ],
    farmerStart: { x: 560, y: 150 },
    timeLimit: 90,
  };
}

function barnStage() {
  return {
    name: 'Stage 2 — The Barn',
    subtitle: 'Inside the barn. The knives are out — and so is the farmer.',
    floor: 'barn',
    start: { x: 90, y: 300 },
    gate: { x: VIEW_W - 70, y: 300, w: 26, h: 110 },
    walls: [
      { x: 0, y: 0, w: VIEW_W, h: 24 },
      { x: 0, y: VIEW_H - 24, w: VIEW_W, h: 24 },
      { x: 0, y: 0, w: 24, h: VIEW_H },
      { x: VIEW_W - 24, y: 0, w: 24, h: 110 },
      { x: VIEW_W - 24, y: 190, w: 24, h: 190 },
      { x: VIEW_W - 24, y: 410, w: 24, h: 190 },
      { x: 300, y: 130, w: 26, h: 180 },
      { x: 620, y: 290, w: 26, h: 180 },
      { x: 430, y: 420, w: 200, h: 26 },
    ],
    fences: [
      { x: 180, y: 200, w: 120, h: 14 },
      { x: 700, y: 420, w: 120, h: 14 },
    ],
    hay: [
      { x: 220, y: 450, r: 44 },
      { x: 760, y: 140, r: 44 },
      { x: 480, y: 250, r: 36 },
      { x: 850, y: 480, r: 36 },
    ],
    corn: [
      { x: 180, y: 120 }, { x: 380, y: 360 }, { x: 540, y: 120 },
      { x: 700, y: 260 }, { x: 820, y: 200 }, { x: 240, y: 520 },
      { x: 560, y: 520 }, { x: 860, y: 420, golden: true }, { x: 480, y: 480, golden: true },
    ],
    ovens: [],
    knifeRacks: [{ x: 700, y: 60 }],
    farmerSpeed: 1.12,
    knifeCooldown: 2.4,
    patrol: [
      { x: 220, y: 140 }, { x: 700, y: 140 }, { x: 760, y: 460 }, { x: 200, y: 460 },
    ],
    farmerStart: { x: 500, y: 300 },
    timeLimit: 90,
  };
}

function kitchenStage() {
  return {
    name: 'Stage 3 — The Kitchen',
    subtitle: 'The oven is roaring and the carving knife is loose. Run!',
    floor: 'kitchen',
    start: { x: 90, y: 300 },
    gate: { x: VIEW_W - 70, y: 300, w: 26, h: 110 },
    walls: [
      { x: 0, y: 0, w: VIEW_W, h: 24 },
      { x: 0, y: VIEW_H - 24, w: VIEW_W, h: 24 },
      { x: 0, y: 0, w: 24, h: VIEW_H },
      { x: VIEW_W - 24, y: 0, w: 24, h: 110 },
      { x: VIEW_W - 24, y: 190, w: 24, h: 190 },
      { x: VIEW_W - 24, y: 410, w: 24, h: 190 },
      { x: 330, y: 90, w: 200, h: 26 },
      { x: 330, y: 484, w: 200, h: 26 },
      { x: 640, y: 200, w: 26, h: 200 },
    ],
    fences: [],
    hay: [
      { x: 240, y: 440, r: 40 },
      { x: 780, y: 150, r: 40 },
    ],
    corn: [
      { x: 200, y: 150 }, { x: 420, y: 200 }, { x: 580, y: 140 },
      { x: 720, y: 320 }, { x: 850, y: 480 }, { x: 180, y: 500 },
      { x: 480, y: 320, golden: true }, { x: 760, y: 480, golden: true },
    ],
    ovens: [{ x: 660, y: 60, w: 190, h: 90 }],
    knifeRacks: [{ x: 380, y: 60 }, { x: 700, y: 480 }],
    farmerSpeed: 1.24,
    knifeCooldown: 1.8,
    patrol: [
      { x: 250, y: 150 }, { x: 600, y: 150 }, { x: 760, y: 420 }, { x: 250, y: 450 },
    ],
    farmerStart: { x: 480, y: 300 },
    timeLimit: 90,
  };
}

export function buildStages() {
  return [farmyardStage(), barnStage(), kitchenStage()];
}

export function stageSummary(stage) {
  return {
    name: stage.name,
    corn: stage.corn.length,
    haystacks: stage.hay.length,
    ovens: stage.ovens.length,
    knifeRacks: stage.knifeRacks.length,
  };
}
