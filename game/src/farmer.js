// Gobble's Great Escape — Farmer Bram, the hunter.
// One job: the farmer's brain. Four states, in plain order:
//   patrol — walks his rounds, looking around;
//   chase  — he can see the turkey, so he runs her down;
//   search — he lost her, so he checks where he last saw her;
//   corner — the turkey is near the gate, so he cuts off the exit.
// He throws carving knives while he chases, and he never cheats:
// he only chases what he can actually see.
import { TUNING, clamp, dist } from './config.js';

export const FARMER_STATES = ['patrol', 'chase', 'search', 'corner'];

export class Farmer {
  constructor(stage) {
    this.reset(stage);
  }

  reset(stage) {
    this.x = stage.farmerStart.x;
    this.y = stage.farmerStart.y;
    this.r = 20;
    this.state = 'patrol';
    this.patrolIndex = 0;
    this.speedMul = stage.farmerSpeed;
    this.searchTimer = 0;
    this.searchTarget = null;
    this.lastSeen = null;
    this.throwTimer = stage.knifeCooldown;
    this.facing = 1;
    this.stepPhase = 0;
    this.spottedAt = 0;
    // Stamina: a chase cannot last forever. After a few seconds of
    // sprinting the farmer is winded and slows down, so a narrow escape
    // stays fair — the turkey only has to outlast him, not outrun him.
    this.chaseTimer = 0;
    this.cornerTimer = 0;
    this.tired = false;
  }

  // Line of sight: close enough, in front-ish, and no wall between us.
  canSee(turkey, stage) {
    if (turkey.hidden) return false;
    const d = dist(this.x, this.y, turkey.x, turkey.y);
    if (d > TUNING.farmerSightRange) return false;
    for (const w of stage.walls) {
      if (this._segmentHitsRect(this.x, this.y, turkey.x, turkey.y, w)) return false;
    }
    return true;
  }

  _segmentHitsRect(x1, y1, x2, y2, r) {
    // Sample the segment; cheap and plenty for a top-down farm.
    const steps = 12;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
    }
    return false;
  }

  update(dt, turkey, stage, hazards, sounds, now) {
    this.stepPhase += dt * 8;
    const sees = this.canSee(turkey, stage);

    if (sees) {
      this.lastSeen = { x: turkey.x, y: turkey.y };
      if (this.state !== 'chase') {
        this.state = 'chase';
        this.chaseTimer = 3.5;
        this.tired = false;
        this.spottedAt = now;
        sounds.spotted();
      }
    }

    if (this.state === 'chase') {
      this.chaseTimer -= dt;
      if (this.chaseTimer <= 0) {
        // Winded: he gives up the sprint and trudges to where he last saw her.
        this.state = 'search';
        this.searchTimer = 2.5;
        this.tired = true;
        this.searchTarget = this.lastSeen ? { ...this.lastSeen } : { x: this.x, y: this.y };
      } else if (!sees) {
        // She slipped away — go check where he last saw her.
        this.state = 'search';
        this.searchTimer = 3.5;
        this.searchTarget = this.lastSeen ? { ...this.lastSeen } : { x: this.x, y: this.y };
      } else {
        this._moveToward(turkey.x, turkey.y, TUNING.farmerChaseSpeed * this.speedMul, dt, stage);
        // Cornering: when she is close to the gate, cut across to it.
        const gate = stage.gate;
        const gateCx = gate.x + gate.w / 2;
        const gateCy = gate.y + gate.h / 2;
        if (dist(turkey.x, turkey.y, gateCx, gateCy) < 190) {
          this.state = 'corner';
          this.cornerTimer = 4;
        }
        // Throw a carving knife at her while the chase is on.
        this.throwTimer -= dt;
        if (this.throwTimer <= 0) {
          this.throwTimer = stage.knifeCooldown;
          hazards.throwKnife(this.x, this.y, turkey.x, turkey.y);
          sounds.knifeThrow();
        }
      }
    } else if (this.state === 'corner') {
      this.cornerTimer -= dt;
      const gate = stage.gate;
      const gateCx = gate.x + gate.w / 2;
      const gateCy = gate.y + gate.h / 2;
      this._moveToward(gateCx, gateCy, TUNING.farmerChaseSpeed * this.speedMul, dt, stage);
      if (sees && dist(this.x, this.y, turkey.x, turkey.y) < 120) {
        this.state = 'chase';
        this.chaseTimer = 3.5;
      } else if (this.cornerTimer <= 0 || (!sees && dist(turkey.x, turkey.y, gateCx, gateCy) > 260)) {
        this.state = 'search';
        this.searchTimer = 2.5;
        this.searchTarget = this.lastSeen ? { ...this.lastSeen } : { x: this.x, y: this.y };
      }
    } else if (this.state === 'search') {
      this.searchTimer -= dt;
      const searchSpeed = TUNING.farmerBaseSpeed * this.speedMul * (this.tired ? 0.55 : 1);
      if (this.searchTarget) {
        this._moveToward(
          this.searchTarget.x,
          this.searchTarget.y,
          searchSpeed,
          dt,
          stage,
        );
        if (dist(this.x, this.y, this.searchTarget.x, this.searchTarget.y) < 24) {
          this.searchTarget = null;
        }
      }
      if (this.searchTimer <= 0) {
        this.state = 'patrol';
        this.tired = false;
      }
    } else {
      // patrol
      const target = stage.patrol[this.patrolIndex % stage.patrol.length];
      this._moveToward(target.x, target.y, TUNING.farmerBaseSpeed * this.speedMul, dt, stage);
      if (dist(this.x, this.y, target.x, target.y) < 18) {
        this.patrolIndex += 1;
      }
    }
  }

  _moveToward(tx, ty, speed, dt, stage) {
    const dx = tx - this.x;
    const dy = ty - this.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
    const nx = this.x + (dx / len) * speed * dt;
    const ny = this.y + (dy / len) * speed * dt;
    // The farmer walks around walls rather than through them: slide axes.
    const solids = stage.walls;
    const hits = (x, y) =>
      solids.some((s) => x > s.x - this.r && x < s.x + s.w + this.r && y > s.y - this.r && y < s.y + s.h + this.r);
    if (!hits(nx, this.y)) this.x = nx;
    if (!hits(this.x, ny)) this.y = ny;
    this.x = clamp(this.x, 24 + this.r, 960 - 24 - this.r);
    this.y = clamp(this.y, 24 + this.r, 600 - 24 - this.r);
  }

  catches(turkey) {
    return dist(this.x, this.y, turkey.x, turkey.y) < TUNING.farmerCatchRange;
  }
}
