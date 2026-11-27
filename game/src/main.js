// Gobble's Great Escape — the game loop and the state machine.
// One job: own the screens (title → stage card → playing → end),
// step every system each frame, and expose the live state for tests
// and screenshots. The ?state= hook forces a screen for screenshots:
//   ?state=title | ?state=play | ?state=end&end=caught|escaped
// It only sets the opening screen; normal play is untouched.
import { VIEW_W, VIEW_H, TUNING, dist, circleHitsRect } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { buildStages } from './levels.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Hazards } from './hazards.js';
import { Scoring } from './scoring.js';
import { Renderer, distanceToGate } from './render.js';
import { Hud } from './hud.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const forcedState = params.get('state');
const forcedEnd = params.get('end') || 'escaped';
const seed = Number(params.get('seed') || 7);

const input = new Input(canvas);
const sounds = new SoundBank();
const renderer = new Renderer(canvas);
const hud = new Hud();
const ctx = renderer.ctx;

const game = {
  screen: 'title',
  stageIndex: 0,
  stages: buildStages(),
  stage: null,
  turkey: null,
  farmer: null,
  hazards: new Hazards(),
  score: new Scoring(),
  lives: TUNING.lives,
  stageTimeLeft: TUNING.stageTimeSec,
  stageStartDistance: 1,
  distancePct: 0,
  time: 0,
  stageCardTimer: 0,
  particles: [],
  endResult: null,
  best: 0,
  events: [],
};

function logEvent(kind, detail) {
  game.events.push({ t: Number(game.time.toFixed(2)), kind, detail });
  if (game.events.length > 200) game.events.shift();
}

function spawnParticles(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 90;
    game.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.5 + Math.random() * 0.3,
      maxLife: 0.8,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

function loadStage(index) {
  game.stageIndex = index;
  game.stage = game.stages[index];
  game.turkey = new Turkey(game.stage.start.x, game.stage.start.y);
  game.farmer = new Farmer(game.stage);
  game.hazards.reset();
  game.stageTimeLeft = game.stage.timeLimit;
  game.stageStartDistance = distanceToGate(game.turkey, game.stage);
  game.distancePct = 0;
  game.screen = 'stagecard';
  game.stageCardTimer = 1.8;
  game.particles = [];
}

function startGame() {
  game.score.reset();
  game.lives = TUNING.lives;
  game.endResult = null;
  game.events = [];
  sounds.unlock();
  sounds.startMusic();
  loadStage(0);
  logEvent('start', 'Giblet runs!');
}

function endRun(escaped, reason) {
  if (escaped) game.score.escaped();
  const finalScore = game.score.score;
  game.best = Math.max(game.best, finalScore);
  game.endResult = {
    escaped,
    reason,
    score: finalScore,
    corn: game.score.cornEaten,
    bestCombo: game.score.bestCombo,
    stagesCleared: escaped ? 3 : game.stageIndex,
    best: game.best,
  };
  game.screen = 'end';
  sounds.stopMusic();
  if (escaped) sounds.fanfare();
  else sounds.sadTrombone();
  logEvent(escaped ? 'escaped' : 'caught', reason || '');
}

function loseLife(source) {
  if (!game.turkey.takeHit()) return;
  game.lives -= 1;
  sounds.hurt();
  spawnParticles(game.turkey.x, game.turkey.y, '#e74c3c', 14);
  logEvent('hurt', `${source} — lives left ${game.lives}`);
  if (game.lives <= 0) {
    endRun(false, source === 'oven' ? 'Giblet got roasted by the oven.' : 'A carving knife found its mark.');
  }
}

function updatePlaying(dt) {
  const stage = game.stage;
  const turkey = game.turkey;
  game.time += dt;
  game.stageTimeLeft -= dt;
  if (game.stageTimeLeft <= 0) {
    endRun(false, 'Thanksgiving dinner time arrived — the farmer found Giblet.');
    return;
  }

  const prevX = turkey.x;
  const prevY = turkey.y;
  turkey.update(dt, input, stage, sounds);
  game.score.addDistanceRun(dist(prevX, prevY, turkey.x, turkey.y));
  game.score.update(dt);

  game.farmer.update(dt, turkey, stage, game.hazards, sounds, game.time);

  game.hazards.update(
    dt,
    stage,
    turkey,
    () => {
      sounds.ovenSizzle();
      loseLife('oven');
    },
    () => loseLife('knife'),
  );

  // Corn pickups.
  for (let i = stage.corn.length - 1; i >= 0; i--) {
    const c = stage.corn[i];
    if (dist(turkey.x, turkey.y, c.x, c.y) < turkey.r + 12) {
      const gained = game.score.eatCorn(Boolean(c.golden));
      stage.corn.splice(i, 1);
      sounds.pickup(game.score.combo);
      spawnParticles(c.x, c.y, c.golden ? '#e8b93c' : '#f2c94c', c.golden ? 16 : 8);
      logEvent('corn', `+${gained} (combo x${game.score.combo})`);
    }
  }

  // Caught by the farmer himself: that is the end of the run — unless the
  // turkey is mid-dash, when she slips straight through his grab.
  if (game.farmer.catches(turkey) && turkey.dashTime <= 0) {
    spawnParticles(turkey.x, turkey.y, '#c0392b', 20);
    endRun(false, 'Farmer Bram grabbed Giblet by the wing!');
    return;
  }

  // Reached the gate: stage clear, or the great escape.
  if (circleHitsRect(turkey.x, turkey.y, turkey.r, stage.gate)) {
    const bonus = game.score.stageCleared(game.stageIndex, game.stageTimeLeft);
    sounds.gateOpen();
    spawnParticles(stage.gate.x, stage.gate.y + 55, '#3f8f4f', 24);
    logEvent('gate', `stage ${game.stageIndex + 1} cleared, +${bonus}`);
    if (game.stageIndex >= game.stages.length - 1) {
      endRun(true, '');
    } else {
      loadStage(game.stageIndex + 1);
    }
    return;
  }

  // Distance to freedom, for the HUD bar.
  const d = distanceToGate(turkey, stage);
  game.distancePct = Math.max(
    0,
    Math.min(1, 1 - d / game.stageStartDistance),
  );

  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

function draw() {
  renderer.clear();
  const stage = game.stage;
  if (game.screen === 'title') {
    // A lively farmyard behind the title, with the turkey on show.
    const demo = buildStages()[0];
    renderer.drawFloor(demo, game.time);
    renderer.drawWalls(demo);
    renderer.drawHay(demo);
    renderer.drawCorn(demo.corn, game.time);
    renderer.drawGate(demo, game.time);
    const demoTurkey = new Turkey(430, 330);
    demoTurkey.wobble = game.time * 10;
    renderer.drawTurkey(demoTurkey, game.time);
    const demoFarmer = new Farmer(demo);
    demoFarmer.x = 620;
    demoFarmer.y = 200;
    demoFarmer.state = 'search';
    renderer.drawFarmer(demoFarmer, game.time);
    hud.drawTitle(ctx, game.best);
    return;
  }
  if (!stage) return;
  renderer.drawFloor(stage, game.time);
  renderer.drawHay(stage);
  renderer.drawOvens(stage, game.hazards.flamePhase);
  renderer.drawKnifeRacks(stage);
  renderer.drawWalls(stage);
  renderer.drawCorn(stage.corn, game.time);
  renderer.drawGate(stage, game.time);
  renderer.drawTurkey(game.turkey, game.time);
  renderer.drawFarmer(game.farmer, game.time);
  renderer.drawKnives(game.hazards.knives);
  renderer.drawParticles(game.particles);
  renderer.drawVignette();
  if (game.screen === 'playing') {
    hud.drawPlaying(ctx, game);
  } else if (game.screen === 'stagecard') {
    hud.drawStageCard(ctx, stage, game.stageIndex);
  } else if (game.screen === 'end' && game.endResult) {
    hud.drawEnd(ctx, game.endResult);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += game.screen === 'playing' ? 0 : dt;

  if (input.wasPressed('m')) {
    const muted = sounds.toggleMute();
    logEvent('mute', muted ? 'muted' : 'sound on');
  }

  if (game.screen === 'title') {
    if (input.wasPressed('Enter', ' ') || input.mouse.clicked) startGame();
  } else if (game.screen === 'stagecard') {
    game.stageCardTimer -= dt;
    if (game.stageCardTimer <= 0 || input.wasPressed('Enter', ' ')) game.screen = 'playing';
  } else if (game.screen === 'playing') {
    updatePlaying(dt);
  } else if (game.screen === 'end') {
    if (input.wasPressed('r', 'R', 'Enter', ' ') || input.mouse.clicked) startGame();
  }

  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

// --- Screenshot / test hooks (harmless in normal play) ---
// ?state=play drops straight into a busy mid-run: corn half eaten, the
// farmer already chasing, a knife in the air — the game's real state,
// just staged for the camera.
function applyForcedState() {
  if (forcedState === 'title') {
    game.screen = 'title';
  } else if (forcedState === 'play') {
    startGame();
    const forcedStage = Number(params.get('stage') || 0);
    if (forcedStage > 0 && forcedStage < game.stages.length) loadStage(forcedStage);
    game.screen = 'playing';
    const stage = game.stage;
    // Stage the scene: a few corn eaten, farmer closing in, a knife in
    // the air — the game's real state, just arranged for the camera.
    // Positions are chosen with a clear line of sight between farmer
    // and turkey, so he stays in chase while the shot is taken.
    stage.corn.splice(0, 3);
    game.score.score = 130;
    game.score.combo = 3;
    game.score.bestCombo = 3;
    game.score.cornEaten = 3;
    game.turkey.x = 500;
    game.turkey.y = 300;
    game.farmer.x = 640;
    game.farmer.y = 250;
    game.farmer.state = 'chase';
    game.farmer.lastSeen = { x: 500, y: 300 };
    game.hazards.throwKnife(640, 250, 450, 380); // flung past the turkey, mid-flight in the shot
    game.distancePct = 0.42;
    game.stageTimeLeft = 74;
    // Test hook (?tx=755&ty=200): spawn the turkey somewhere else and
    // put the farmer back on patrol, after the staging above, so a
    // test starts clean and everything after is real play.
    const spawnX = Number(params.get('tx') || 0);
    const spawnY = Number(params.get('ty') || 0);
    if (spawnX > 0 && spawnY > 0) {
      game.turkey.x = spawnX;
      game.turkey.y = spawnY;
      game.stageStartDistance = distanceToGate(game.turkey, game.stage);
      game.farmer.x = stage.farmerStart.x;
      game.farmer.y = stage.farmerStart.y;
      game.farmer.state = 'patrol';
      game.hazards.knives = [];
    }
  } else if (forcedState === 'end') {
    startGame();
    game.score.score = forcedEnd === 'escaped' ? 1480 : 620;
    game.score.cornEaten = 7;
    game.score.bestCombo = 4;
    endRun(forcedEnd === 'escaped', forcedEnd === 'escaped' ? '' : 'Farmer Bram grabbed Giblet by the wing!');
  }
  window.__shotReady = true;
}

// State for the automated playthrough test and for screenshots.
window.__game = game;
window.__shotReady = false;

applyForcedState();
if (!forcedState) window.__shotReady = true;
requestAnimationFrame(frame);
