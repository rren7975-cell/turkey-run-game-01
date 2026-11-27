// Gobble's Great Escape — score and combo.
// One job: turn corn, distance and escapes into a number worth chasing.
// Corn chains into a combo while the turkey keeps eating; the combo
// multiplies every pickup, and reaching the gate banks stage bonuses.
import { TUNING } from './config.js';

export class Scoring {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.cornEaten = 0;
    this.bestCombo = 0;
    this.distanceRun = 0;
    this.distanceMilestone = 0;
  }

  update(dt) {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
  }

  addDistanceRun(metres) {
    this.distanceRun += metres;
    // Every 100 metres of running banks 5 points — fleeing pays.
    const milestone = Math.floor(this.distanceRun / 100);
    if (milestone > this.distanceMilestone) {
      this.score += 5 * (milestone - this.distanceMilestone);
      this.distanceMilestone = milestone;
    }
  }

  eatCorn(golden) {
    this.combo += 1;
    this.comboTimer = TUNING.comboWindowSec;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.cornEaten += 1;
    const base = golden ? TUNING.goldenCornScore : TUNING.cornScore;
    const mult = 1 + Math.min(this.combo - 1, 9) * 0.1;
    const gained = Math.round(base * mult);
    this.score += gained;
    return gained;
  }

  stageCleared(stageIndex, timeLeftSec) {
    const bonus = TUNING.stageClearBonus + Math.round(timeLeftSec) * 5;
    this.score += bonus;
    this.combo = 0;
    this.comboTimer = 0;
    return bonus;
  }

  escaped() {
    this.score += TUNING.escapeBonus;
    return TUNING.escapeBonus;
  }
}
