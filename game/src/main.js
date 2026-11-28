// Gobble Run — the entry point: game loop, screens, input wiring and the
// ?shot= / ?selftest= hooks. One job: own the state machine and the frame;
// the rules live in world.js and the pixels in render.js.
import { VIEW } from './config.js';
import { createWorld, resetWorld, stepWorld, STEP, EVENT_HIT, EVENT_OVER, EVENT_ESCAPED, EVENT_PICKUP } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { render, SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED } from './render.js';
import { stageShot, selfTest, autopilot } from './shots.js';

const SEED = 20261128;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = createInput(canvas);
const audio = createAudio();
const world = createWorld(SEED);

let screen = SCREEN_TITLE;
let buttons = {};
let accumulator = 0;
let lastTime = performance.now();
let announced = '';

function announce(text) {
  if (text === announced) return;
  announced = text;
  statusEl.textContent = text;
}

function startRun() {
  resetWorld(world, SEED + Math.floor(Math.random() * 100000));
  screen = SCREEN_PLAY;
  audio.unlock();
  audio.gobble();
  announce('Run started. Jump the fences, duck the knife racks, outrun the farmer!');
}

function backToTitle() {
  resetWorld(world, SEED);
  screen = SCREEN_TITLE;
}

function hitButton(click) {
  if (!click) return null;
  for (const [name, rect] of Object.entries(buttons)) {
    if (click.x >= rect.x && click.x <= rect.x + rect.w && click.y >= rect.y && click.y <= rect.y + rect.h) {
      return name;
    }
  }
  return null;
}

function handleButtons() {
  const click = input.consumeClick();
  if (!click) return false;
  const pressed = hitButton(click);
  if (screen === SCREEN_TITLE && pressed === 'start') {
    startRun();
    return true;
  }
  if ((screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) && pressed === 'again') {
    startRun();
    return true;
  }
  if (screen === SCREEN_PAUSED && pressed === 'resume') {
    screen = SCREEN_PLAY;
    return true;
  }
  return false;
}

function tick(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  // Global keys.
  if (input.consume('mute')) {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
  if (input.consume('restart') && screen !== SCREEN_TITLE) {
    startRun();
  }

  if (screen === SCREEN_TITLE) {
    world.time += dt;
    handleButtons();
    if (input.consume('confirm') || input.consumeJump()) startRun();
  } else if (screen === SCREEN_PAUSED) {
    handleButtons();
    if (input.consume('pause') || input.consume('confirm')) screen = SCREEN_PLAY;
  } else if (screen === SCREEN_PLAY) {
    if (input.consume('pause')) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else {
      handleButtons();
      accumulator += dt;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const jump = input.consumeJump();
        const duck = input.duckHeld;
        const wasGrounded = world.onGround;
        const stageBefore = world.stageIndex;
        const events = stepWorld(world, STEP, jump, duck);
        if (jump && wasGrounded && !world.onGround) audio.jump();
        if (events & EVENT_PICKUP) audio.corn();
        if (events & EVENT_HIT) audio.hit();
        if (world.stageIndex !== stageBefore) audio.stage();
        if (events & EVENT_OVER) {
          screen = SCREEN_CAUGHT;
          audio.caught();
          announce(`Caught! Score ${Math.floor(world.score)}, distance ${Math.floor(world.distance)} metres. Press R to run again.`);
        } else if (events & EVENT_ESCAPED) {
          screen = SCREEN_ESCAPED;
          audio.escaped();
          announce(`Escaped! Score ${Math.floor(world.score)}. Press R to run again.`);
        }
      }
    }
  } else {
    // Caught / escaped end screens.
    handleButtons();
    if (input.consume('confirm')) startRun();
  }

  const pointer = { x: input.pointerX, y: input.pointerY };
  buttons = render(ctx, world, screen, pointer) || {};
  requestAnimationFrame(tick);
}

// Deterministic screenshot staging: ?shot=title|play|caught|escaped
// renders one real frame and stops; ?selftest=1 plays a full game.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seedParam = Number.parseInt(params.get('seed') || String(SEED), 10);
  world.seed = Number.isFinite(seedParam) ? seedParam : SEED;
  const staged = stageShot(shot, world);
  screen = staged.screen;
  const pointer = { x: -1, y: -1 };
  buttons = render(ctx, world, screen, pointer) || {};
  document.title = `Gobble Run — shot ${shot}`;
} else if (params.get('selftest') === '1') {
  const seedParam = Number.parseInt(params.get('seed') || String(SEED), 10);
  const result = selfTest(Number.isFinite(seedParam) ? seedParam : SEED);
  document.title = `SELFTEST ${JSON.stringify(result)}`;
  const node = document.createElement('pre');
  node.id = 'selftest';
  node.textContent = JSON.stringify(result);
  document.body.appendChild(node);
  // Also render the final frame behind the report.
  const staged = stageShot(result.outcome === 'escaped' ? 'escaped' : 'caught', world);
  screen = staged.screen;
  buttons = render(ctx, world, screen, { x: -1, y: -1 }) || {};
} else {
  announce('Gobble Run. Press Enter or click Start Run to play.');
  requestAnimationFrame(tick);
}
