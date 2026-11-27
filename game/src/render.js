// Gobble's Great Escape — everything drawn on the canvas.
// One job: original autumn art, all drawn in code. The turkey Giblet,
// Farmer Bram, the farmyard, the barn and the kitchen, the oven's glow,
// flying carving knives, corn, haystacks and the escape gate.
// Nothing is loaded from a file: every shape here is a canvas path.
import { PALETTE, VIEW_W, VIEW_H, dist } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeaf(ctx, x, y, size, color, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size, -size * 0.4, size * 0.7, size * 0.6);
  ctx.quadraticCurveTo(0, size, -size * 0.7, size * 0.6);
  ctx.quadraticCurveTo(-size, -size * 0.4, 0, -size);
  ctx.fill();
  ctx.restore();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.leaves = [];
    for (let i = 0; i < 26; i++) {
      this.leaves.push({
        x: (i * 137) % VIEW_W,
        y: (i * 89) % VIEW_H,
        s: 5 + (i % 4) * 2,
        c: [PALETTE.leafOrange, PALETTE.leafRed, PALETTE.leafGold][i % 3],
        r: (i * 0.7) % Math.PI,
      });
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  }

  drawFloor(stage, t) {
    const ctx = this.ctx;
    if (stage.floor === 'kitchen') {
      ctx.fillStyle = PALETTE.kitchenFloor;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = PALETTE.kitchenTile;
      for (let y = 24; y < VIEW_H - 24; y += 48) {
        for (let x = 24 + ((y / 48) % 2) * 24; x < VIEW_W - 24; x += 48) {
          ctx.fillRect(x, y, 44, 2);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      for (let x = 24; x < VIEW_W - 24; x += 48) ctx.fillRect(x, 24, 2, VIEW_H - 48);
    } else if (stage.floor === 'barn') {
      ctx.fillStyle = '#b98d55';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      for (let y = 40; y < VIEW_H; y += 60) ctx.fillRect(0, y, VIEW_W, 6);
      ctx.fillStyle = PALETTE.barnRed;
      ctx.fillRect(0, 0, VIEW_W, 24);
      ctx.fillRect(0, VIEW_H - 24, VIEW_W, 24);
    } else {
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = PALETTE.grassDark;
      for (let i = 0; i < 40; i++) {
        const x = (i * 173) % VIEW_W;
        const y = (i * 131) % VIEW_H;
        ctx.fillRect(x, y, 26, 8);
      }
      ctx.fillStyle = PALETTE.dirt;
      ctx.beginPath();
      ctx.ellipse(480, 300, 330, 190, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.dirtDark;
      for (let i = 0; i < 24; i++) {
        const x = 200 + ((i * 97) % 560);
        const y = 140 + ((i * 61) % 320);
        ctx.fillRect(x, y, 14, 5);
      }
      for (const leaf of this.leaves) drawLeaf(ctx, leaf.x, leaf.y, leaf.s, leaf.c, leaf.r);
    }
  }

  drawWalls(stage) {
    const ctx = this.ctx;
    for (const w of stage.walls) {
      ctx.fillStyle = stage.floor === 'kitchen' ? '#8a6f4d' : PALETTE.fence;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(w.x, w.y, w.w, 4);
    }
    for (const f of stage.fences || []) {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = '#a9743f';
      for (let x = f.x; x < f.x + f.w; x += 24) ctx.fillRect(x, f.y - 6, 5, f.h + 12);
    }
  }

  drawHay(stage) {
    const ctx = this.ctx;
    for (const h of stage.hay) {
      ctx.fillStyle = PALETTE.hayDark;
      ellipse(ctx, h.x, h.y + 4, h.r, h.r * 0.62);
      ctx.fillStyle = PALETTE.hay;
      ellipse(ctx, h.x, h.y, h.r, h.r * 0.62);
      ctx.strokeStyle = '#b8962e';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x - h.r * 0.7, h.y + i * 7);
        ctx.quadraticCurveTo(h.x, h.y + i * 7 - 8, h.x + h.r * 0.7, h.y + i * 7);
        ctx.stroke();
      }
    }
  }

  drawOvens(stage, flamePhase) {
    const ctx = this.ctx;
    for (const o of stage.ovens) {
      const pulse = 0.5 + 0.5 * Math.sin(flamePhase * 6);
      ctx.fillStyle = `rgba(255, 140, 40, ${0.25 + pulse * 0.25})`;
      ctx.fillRect(o.x - 14, o.y - 14, o.w + 28, o.h + 28);
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#222';
      ctx.fillRect(o.x + 14, o.y + 14, o.w - 28, o.h - 28);
      ctx.fillStyle = PALETTE.ovenGlow;
      for (let i = 0; i < 5; i++) {
        const fx = o.x + 28 + i * 30;
        const fh = 18 + Math.sin(flamePhase * 9 + i * 1.7) * 8 + pulse * 8;
        ctx.beginPath();
        ctx.moveTo(fx - 10, o.y + o.h - 18);
        ctx.quadraticCurveTo(fx, o.y + o.h - 18 - fh, fx + 10, o.y + o.h - 18);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OVEN — HOT!', o.x + o.w / 2, o.y - 20);
    }
  }

  drawKnifeRacks(stage) {
    const ctx = this.ctx;
    for (const r of stage.knifeRacks) {
      ctx.fillStyle = '#5a4632';
      ctx.fillRect(r.x - 26, r.y - 6, 52, 12);
      ctx.fillStyle = '#cfd6dd';
      ctx.fillRect(r.x - 18, r.y - 22, 6, 18);
      ctx.fillRect(r.x - 2, r.y - 24, 6, 20);
      ctx.fillRect(r.x + 14, r.y - 22, 6, 18);
      ctx.fillStyle = '#3a2415';
      ctx.fillRect(r.x - 19, r.y - 26, 8, 6);
      ctx.fillRect(r.x - 3, r.y - 28, 8, 6);
      ctx.fillRect(r.x + 13, r.y - 26, 8, 6);
    }
  }

  drawCorn(cornList, t) {
    const ctx = this.ctx;
    for (const c of cornList) {
      const bob = Math.sin(t * 3 + c.x) * 2;
      if (c.golden) {
        ctx.fillStyle = 'rgba(232,185,60,0.35)';
        ellipse(ctx, c.x, c.y + bob, 18, 12);
      }
      ctx.fillStyle = c.golden ? PALETTE.leafGold : '#f2c94c';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + bob, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.golden ? '#fff3b0' : '#ffe98a';
      ctx.beginPath();
      ctx.ellipse(c.x - 2, c.y + bob - 3, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a9c4b';
      ctx.fillRect(c.x - 1, c.y + bob + 9, 3, 6);
    }
  }

  drawGate(stage, t) {
    const ctx = this.ctx;
    const g = stage.gate;
    const glow = 0.35 + 0.25 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(63,143,79,${glow})`;
    ctx.fillRect(g.x - 12, g.y - 8, g.w + 24, g.h + 16);
    ctx.fillStyle = PALETTE.gateGreen;
    ctx.fillRect(g.x, g.y, g.w, g.h);
    ctx.fillStyle = '#2c6b38';
    for (let y = g.y + 8; y < g.y + g.h; y += 16) ctx.fillRect(g.x, y, g.w, 3);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillText('FREEDOM →', 0, 4);
    ctx.restore();
  }

  drawTurkey(turkey, t) {
    const ctx = this.ctx;
    const bob = turkey.hidden ? 0 : Math.sin(turkey.wobble) * 2;
    ctx.save();
    ctx.translate(turkey.x, turkey.y + bob);
    if (turkey.invulnerable > 0 && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.45;
    if (turkey.hidden) ctx.globalAlpha = 0.55;
    // Tail feathers, fanned.
    const spread = [-0.9, -0.45, 0, 0.45, 0.9];
    const tailColors = [PALETTE.featherRed, PALETTE.leafOrange, PALETTE.leafGold, PALETTE.leafOrange, PALETTE.featherRed];
    for (let i = 0; i < spread.length; i++) {
      ctx.save();
      ctx.rotate(spread[i] * turkey.facing - Math.PI / 2 + (turkey.facing < 0 ? Math.PI : 0));
      ctx.fillStyle = tailColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -24, 7, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBrown;
    ellipse(ctx, 0, 0, 17, 14);
    ctx.fillStyle = PALETTE.turkeyTan;
    ellipse(ctx, turkey.facing * 4, 3, 11, 9);
    // Wing.
    ctx.fillStyle = '#5d3413';
    ctx.beginPath();
    ctx.ellipse(-turkey.facing * 2, 2, 9, 6, turkey.facing * 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Head and beak.
    ctx.fillStyle = PALETTE.turkeyBrown;
    ellipse(ctx, turkey.facing * 13, -12, 8, 8);
    ctx.fillStyle = PALETTE.featherRed;
    ellipse(ctx, turkey.facing * 15, -6, 3, 6);
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(turkey.facing * 19, -14);
    ctx.lineTo(turkey.facing * 27, -11);
    ctx.lineTo(turkey.facing * 19, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, turkey.facing * 15, -14, 2, 2);
    // Feet, mid-waddle.
    ctx.strokeStyle = '#f2a541';
    ctx.lineWidth = 2;
    const step = Math.sin(turkey.wobble) * 4;
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.lineTo(-4 + step, 18);
    ctx.moveTo(5, 12);
    ctx.lineTo(5 - step, 18);
    ctx.stroke();
    ctx.restore();
    if (turkey.hidden) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', turkey.x, turkey.y - 30);
    }
  }

  drawFarmer(farmer, t) {
    const ctx = this.ctx;
    const bob = Math.sin(farmer.stepPhase) * 2;
    ctx.save();
    ctx.translate(farmer.x, farmer.y + bob);
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(ctx, 0, -26, 20, 6);
    ellipse(ctx, 0, -30, 11, 8);
    ctx.fillStyle = '#a67c2e';
    ctx.fillRect(-11, -32, 22, 4);
    // Head.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, 0, -18, 11, 11);
    // Moustache.
    ctx.fillStyle = '#6b4a2f';
    ellipse(ctx, 0, -13, 7, 3);
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, farmer.facing * 4, -21, 1.8, 1.8);
    ellipse(ctx, farmer.facing * 4 + 5, -21, 1.8, 1.8);
    // Overalls.
    ctx.fillStyle = PALETTE.farmerBlue;
    ctx.fillRect(-13, -8, 26, 26);
    ctx.fillStyle = '#2c4568';
    ctx.fillRect(-13, -8, 6, 26);
    ctx.fillRect(7, -8, 6, 26);
    // Shirt sleeves and arms.
    ctx.fillStyle = '#c94f32';
    ellipse(ctx, -15, 2, 6, 10);
    ellipse(ctx, 15, 2, 6, 10);
    // Boots.
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(-11, 16, 9, 7);
    ctx.fillRect(2, 16, 9, 7);
    ctx.restore();
    // State bubble: what he is thinking, so the player can read him.
    const labels = {
      patrol: '…where\'s that bird?',
      chase: 'GOTCHA, TURKEY!',
      search: 'I KNOW you\'re here…',
      corner: 'No escape, bird!',
    };
    ctx.fillStyle = 'rgba(255,246,227,0.95)';
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 1.5;
    const label = labels[farmer.state] || '';
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    const bx = Math.min(Math.max(farmer.x - w / 2, 8), VIEW_W - w - 8);
    ctx.beginPath();
    ctx.roundRect(bx, farmer.y - 78, w, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2415';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + w / 2, farmer.y - 61);
    if (farmer.state === 'chase') {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText('!', farmer.x, farmer.y - 84);
    }
  }

  drawKnives(knives) {
    const ctx = this.ctx;
    for (const k of knives) {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.spin);
      ctx.fillStyle = '#dfe6ec';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2415';
      ctx.fillRect(-16, -3, 8, 6);
      ctx.restore();
    }
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  drawVignette() {
    const ctx = this.ctx;
    const grad = ctx.createRadialGradient(480, 300, 260, 480, 300, 620);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(58,36,21,0.25)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

export function distanceToGate(turkey, stage) {
  const gateCx = stage.gate.x + stage.gate.w / 2;
  const gateCy = stage.gate.y + stage.gate.h / 2;
  return dist(turkey.x, turkey.y, gateCx, gateCy);
}
