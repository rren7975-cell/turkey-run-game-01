// Gobble's Great Escape — the HUD and the screens.
// One job: everything drawn on top of the world — score, distance,
// lives, stage and timer while playing, and the title, stage-card and
// end screens. All text is drawn on the canvas, so the screenshots
// show the game exactly as the player sees it.
import { PALETTE, VIEW_W, VIEW_H } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(58,36,21,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.leafGold;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.fillStyle = filled ? '#e74c3c' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-7, -4, -12, 2, -5, 8);
  ctx.bezierCurveTo(-2, 10, 0, 11, 0, 11);
  ctx.bezierCurveTo(0, 11, 2, 10, 5, 8);
  ctx.bezierCurveTo(12, 2, 7, -4, 0, 3);
  ctx.fill();
  ctx.restore();
}

export class Hud {
  drawPlaying(ctx, game) {
    const { score, lives, stageIndex, stageTimeLeft, distancePct } = game;
    // Top bar.
    panel(ctx, 12, 10, 300, 58);
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'left';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`SCORE  ${score.score}`, 26, 34);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = score.combo > 1 ? PALETTE.leafGold : '#cbb59a';
    ctx.fillText(
      score.combo > 1 ? `COMBO x${score.combo}  (best ${score.bestCombo})` : 'Eat corn to build a combo',
      26,
      56,
    );
    // Lives.
    panel(ctx, 324, 10, 150, 58);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('LIVES', 338, 30);
    for (let i = 0; i < 3; i++) heart(ctx, 360 + i * 32, 46, 15, i < lives);
    // Stage + timer.
    panel(ctx, 486, 10, 230, 58);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(game.stage.name, 500, 32);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = stageTimeLeft < 15 ? '#ff8a7a' : '#cbb59a';
    ctx.fillText(`Time left: ${Math.ceil(stageTimeLeft)}s`, 500, 54);
    // Distance to freedom, bottom centre.
    panel(ctx, VIEW_W / 2 - 190, VIEW_H - 44, 380, 30);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(VIEW_W / 2 - 178, VIEW_H - 32, 356, 8);
    ctx.fillStyle = PALETTE.gateGreen;
    ctx.fillRect(VIEW_W / 2 - 178, VIEW_H - 32, 356 * distancePct, 8);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DISTANCE TO FREEDOM  ${Math.round(distancePct * 100)}%`, VIEW_W / 2, VIEW_H - 20);
    // Dash cooldown pip, bottom left.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 12px Georgia, serif';
    const dashReady = game.turkey.dashCooldown <= 0;
    ctx.fillText(dashReady ? 'DASH READY  [Space / Click]' : 'dash recharging…', 16, VIEW_H - 16);
    // Farmer state chip, bottom right.
    ctx.textAlign = 'right';
    ctx.fillStyle = game.farmer.state === 'chase' ? '#ff8a7a' : PALETTE.cream;
    ctx.fillText(`Farmer: ${game.farmer.state.toUpperCase()}`, VIEW_W - 16, VIEW_H - 16);
  }

  drawTitle(ctx, best) {
    ctx.fillStyle = 'rgba(58,36,21,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = PALETTE.leafGold;
    ctx.fillText('A THANKSGIVING ESCAPE', VIEW_W / 2, 108);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText("GOBBLE'S GREAT", VIEW_W / 2, 178);
    ctx.fillText('ESCAPE', VIEW_W / 2, 244);
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('One turkey. One farmer. One very hot oven.', VIEW_W / 2, 282);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('You are Giblet the turkey. Thanksgiving dinner is in one hour.', VIEW_W / 2, 322);
    ctx.fillText('Dodge the farmer, the carving knives and the oven — reach the green gate!', VIEW_W / 2, 348);
    ctx.fillText('Hide in the haystacks when he is looking. Eat corn for points.', VIEW_W / 2, 374);
    panel(ctx, VIEW_W / 2 - 260, 400, 520, 96);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('WASD / Arrows — waddle      SPACE or Click — dash', VIEW_W / 2, 428);
    ctx.fillText('H near hay — hide      M — mute      Enter — start', VIEW_W / 2, 456);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.leafGold;
    ctx.fillText('Press ENTER or click to start the escape!', VIEW_W / 2, 480);
    if (best > 0) {
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(`Best escape so far: ${best} points`, VIEW_W / 2, 540);
    }
  }

  drawStageCard(ctx, stage, stageIndex) {
    ctx.fillStyle = 'rgba(58,36,21,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.leafGold;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`STAGE ${stageIndex + 1} OF 3`, VIEW_W / 2, 240);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(stage.name, VIEW_W / 2, 300);
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(stage.subtitle, VIEW_W / 2, 338);
  }

  drawEnd(ctx, result) {
    ctx.fillStyle = 'rgba(58,36,21,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    if (result.escaped) {
      ctx.fillStyle = PALETTE.leafGold;
      ctx.font = 'bold 56px Georgia, serif';
      ctx.fillText('ESCAPED!', VIEW_W / 2, 190);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'italic 20px Georgia, serif';
      ctx.fillText('Giblet slipped the farmer, dodged the oven, and waddled', VIEW_W / 2, 232);
      ctx.fillText('off into the autumn woods. Thanksgiving is cancelled!', VIEW_W / 2, 260);
    } else {
      ctx.fillStyle = '#ff8a7a';
      ctx.font = 'bold 56px Georgia, serif';
      ctx.fillText('CAUGHT!', VIEW_W / 2, 190);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'italic 20px Georgia, serif';
      ctx.fillText(result.reason || 'Farmer Bram got his turkey.', VIEW_W / 2, 232);
      ctx.fillText('The oven was already warm…', VIEW_W / 2, 260);
    }
    panel(ctx, VIEW_W / 2 - 220, 300, 440, 110);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`FINAL SCORE  ${result.score}`, VIEW_W / 2, 334);
    ctx.font = '16px Georgia, serif';
    ctx.fillText(
      `Corn eaten: ${result.corn}    Best combo: x${result.bestCombo}    Stages cleared: ${result.stagesCleared}`,
      VIEW_W / 2,
      366,
    );
    ctx.fillText(`Best score: ${result.best}`, VIEW_W / 2, 392);
    ctx.fillStyle = PALETTE.leafGold;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Press R or click to run again!', VIEW_W / 2, 452);
  }
}
