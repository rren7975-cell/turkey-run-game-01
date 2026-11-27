// Gobble's Great Escape — the turkey herself, Giblet.
// One job: movement, dashing, hiding in hay, taking hits, and the
// little wobble that makes her read as a bird and not a circle.
import { TUNING, clamp, circleHitsRect, dist } from './config.js';

export class Turkey {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = TUNING.turkeyRadius;
    this.facing = 1; // 1 = right, -1 = left
    this.wobble = 0;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.dashDir = { x: 1, y: 0 };
    this.invulnerable = 0;
    this.hidden = false;
    this.hideCooldown = 0;
    this.steps = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.facing = 1;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invulnerable = 0;
    this.hidden = false;
  }

  // Returns 'dash' when a dash starts, so the game can play the sound.
  update(dt, input, stage, sounds) {
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.hideCooldown = Math.max(0, this.hideCooldown - dt);
    this.wobble += dt * 10;

    const mv = input.moveVector();
    const wantsDash =
      input.wasPressed(' ', 'Shift') || input.mouse.clicked;
    if (wantsDash && this.dashCooldown <= 0 && this.dashTime <= 0) {
      if (input.mouse.clicked) {
        const dx = input.mouse.clickX - this.x;
        const dy = input.mouse.clickY - this.y;
        const len = Math.hypot(dx, dy) || 1;
        this.dashDir = { x: dx / len, y: dy / len };
      } else if (mv.x !== 0 || mv.y !== 0) {
        this.dashDir = { x: mv.x, y: mv.y };
      } else {
        this.dashDir = { x: this.facing, y: 0 };
      }
      this.dashTime = TUNING.turkeyDashTime;
      this.dashCooldown = TUNING.turkeyDashCooldown;
      this.hidden = false;
      sounds.dash();
    }

    let speed = TUNING.turkeySpeed;
    let dir = mv;
    if (this.dashTime > 0) {
      this.dashTime -= dt;
      speed = TUNING.turkeyDashSpeed;
      dir = this.dashDir;
    }
    if (dir.x !== 0) this.facing = dir.x > 0 ? 1 : -1;

    const nx = this.x + dir.x * speed * dt;
    const ny = this.y + dir.y * speed * dt;
    this.moveWithCollision(nx, ny, stage);
    this.steps += Math.abs(dir.x) + Math.abs(dir.y);

    // Hiding: press H (or E) while touching a haystack to duck inside it.
    // Hidden turkeys cannot be seen — but cannot move either.
    const nearHay = stage.hay.some((h) => dist(this.x, this.y, h.x, h.y) < h.r + this.r);
    if (input.wasPressed('h', 'e') && nearHay && this.hideCooldown <= 0) {
      this.hidden = !this.hidden;
      this.hideCooldown = 0.3;
      if (this.hidden) sounds.gobble();
    }
    if (this.hidden && !nearHay) this.hidden = false;
    if (this.hidden && (mv.x !== 0 || mv.y !== 0)) this.hidden = false;
  }

  moveWithCollision(nx, ny, stage) {
    const solids = stage.walls.concat(stage.fences || []);
    // Move axis by axis so the turkey slides along walls instead of sticking.
    if (!this._hitsSolids(nx, this.y, solids)) this.x = nx;
    if (!this._hitsSolids(this.x, ny, solids)) this.y = ny;
    this.x = clamp(this.x, 24 + this.r, 960 - 24 - this.r);
    this.y = clamp(this.y, 24 + this.r, 600 - 24 - this.r);
  }

  _hitsSolids(x, y, solids) {
    return solids.some((s) => circleHitsRect(x, y, this.r, s));
  }

  inHay(stage) {
    return stage.hay.some((h) => dist(this.x, this.y, h.x, h.y) < h.r);
  }

  takeHit() {
    if (this.invulnerable > 0) return false;
    this.invulnerable = TUNING.invulnerableSec;
    return true;
  }
}
