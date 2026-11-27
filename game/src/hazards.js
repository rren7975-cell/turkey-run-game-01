// Gobble's Great Escape — the hazards: the oven and the carving knife.
// One job: everything that hurts the turkey besides the farmer himself.
//   * the oven: a glowing burn zone (kitchen stage). Standing in it
//     sizzles a life away, a tick at a time, with a warning shimmer.
//   * carving knives: thrown by the farmer while he chases, and flung
//     from the kitchen's knife racks on a timer. Fast, dodgeable, loud.
import { TUNING, circleHitsRect, dist } from './config.js';

export class Hazards {
  constructor() {
    this.knives = [];
    this.ovenTick = 0;
    this.rackTimer = 2.0;
    this.flamePhase = 0;
  }

  reset() {
    this.knives = [];
    this.ovenTick = 0;
    this.rackTimer = 2.0;
    this.flamePhase = 0;
  }

  throwKnife(fromX, fromY, toX, toY) {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const len = Math.hypot(dx, dy) || 1;
    this.knives.push({
      x: fromX,
      y: fromY,
      vx: (dx / len) * TUNING.knifeSpeed,
      vy: (dy / len) * TUNING.knifeSpeed,
      angle: Math.atan2(dy, dx),
      spin: 0,
      life: 2.2,
    });
  }

  update(dt, stage, turkey, onOvenBurn, onKnifeHit) {
    this.flamePhase += dt;
    // Knife racks in the kitchen fling a blade across the room on a timer.
    if (stage.knifeRacks.length > 0) {
      this.rackTimer -= dt;
      if (this.rackTimer <= 0) {
        this.rackTimer = 2.6;
        const rack = stage.knifeRacks[Math.floor(Math.random() * stage.knifeRacks.length)];
        this.throwKnife(rack.x, rack.y, turkey.x, turkey.y);
      }
    }

    for (const k of this.knives) {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.spin += dt * 14;
      k.life -= dt;
    }
    this.knives = this.knives.filter((k) => k.life > 0 && k.x > 10 && k.x < 950 && k.y > 10 && k.y < 590);

    for (const k of this.knives) {
      if (dist(k.x, k.y, turkey.x, turkey.y) < turkey.r + 8) {
        this.knives.splice(this.knives.indexOf(k), 1);
        onKnifeHit();
        break;
      }
    }

    // The oven: standing in the glow burns. One tick per half second.
    if (stage.ovens.length > 0) {
      const inside = stage.ovens.some((o) =>
        circleHitsRect(turkey.x, turkey.y, turkey.r * 0.7, o),
      );
      if (inside) {
        this.ovenTick -= dt;
        if (this.ovenTick <= 0) {
          this.ovenTick = TUNING.ovenDamageTickSec;
          onOvenBurn();
        }
      } else {
        this.ovenTick = 0;
      }
    }
  }
}
