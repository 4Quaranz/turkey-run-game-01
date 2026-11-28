// Gobble Run — screenshot staging and the self-test. One job: play the real
// rules forward from a fresh world with a simple autopilot, so each
// ?shot= scene is a frame a real run produces, and the same seed always
// gives the same frame.
import { STEP, stepWorld, EVENT_OVER, EVENT_ESCAPED, createWorld, resetWorld } from './world.js';
import { TURKEY, RUN } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

const PLAY_SECONDS = 26;
const LIMIT_SECONDS = 600;
const SAMPLE = STEP;

// The autopilot: jump just before a ground obstacle, duck under a knife
// rack, and stay on the ground otherwise. `skill` 1.0 is a careful pilot;
// 0.0 never moves at all, so it is caught quickly.
export function autopilot(world, skill) {
  if (skill <= 0) return { jump: false, duck: false };
  let nearest = null;
  let nearestDist = Infinity;
  for (const obstacle of world.obstacles) {
    if (!obstacle.active) continue;
    // Still a threat while any part of it is ahead of the turkey's rear.
    if (obstacle.x + obstacle.width <= TURKEY.x - 10) continue;
    const dist = obstacle.x - (TURKEY.x + TURKEY.width);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = obstacle;
    }
  }
  if (!nearest) return { jump: false, duck: false };
  const timeToReach = nearestDist / world.speed;
  if (nearest.kind === 'rack') {
    // Duck while the rack is on top of the turkey.
    const duck = timeToReach < 0.5 && nearest.x + nearest.width > TURKEY.x - 10;
    return { jump: false, duck };
  }
  // If another obstacle follows close behind, jump earlier so one jump
  // can carry the turkey over both.
  let lead = 0.28;
  for (const obstacle of world.obstacles) {
    if (!obstacle.active || obstacle === nearest) continue;
    if (obstacle.x > nearest.x && obstacle.x - nearest.x < 420) {
      lead = 0.42;
      break;
    }
  }
  // Jump late enough to clear tall ovens, early enough to land past.
  // The jump stays above oven height for ~0.7 s; the obstacle needs
  // ~0.5 s to pass under the turkey at low speed, less when it is fast.
  // Keep the intent held while airborne so the turkey jumps again the
  // instant it lands when another obstacle is already close.
  const jump = timeToReach < lead && timeToReach > -0.05;
  return { jump, duck: false };
}

function runWithPilot(world, skill, limitSeconds) {
  const steps = Math.floor(limitSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const move = autopilot(world, skill);
    const events = stepWorld(world, STEP, move.jump, move.duck);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  return world;
}

// Stage one named scene on `world` and return the screen to draw over it.
export function stageShot(name, world) {
  resetWorld(world, world.seed);
  if (name === 'play') {
    runWithPilot(world, 1.0, PLAY_SECONDS);
    return { screen: world.over ? SCREEN_CAUGHT : SCREEN_PLAY };
  }
  if (name === 'caught') {
    runWithPilot(world, 0.0, LIMIT_SECONDS);
    return { screen: SCREEN_CAUGHT };
  }
  if (name === 'escaped') {
    runWithPilot(world, 1.0, LIMIT_SECONDS);
    return { screen: world.escaped ? SCREEN_ESCAPED : SCREEN_PLAY };
  }
  // Title: let the farm idle a couple of seconds so the turkey bobs.
  world.time = 2.0;
  return { screen: SCREEN_TITLE };
}

// Play a whole game with the careful autopilot and report the outcome.
// Used by ?selftest=1; the page writes the result into the document title
// and a #selftest node so a headless check can read it without a console.
export function selfTest(seed) {
  const world = createWorld(seed);
  const t0 = Date.now();
  runWithPilot(world, 1.0, LIMIT_SECONDS);
  const result = {
    ok: world.escaped || world.over,
    outcome: world.escaped ? 'escaped' : world.over ? 'caught' : 'timeout',
    score: Math.floor(world.score),
    distance: Math.floor(world.distance),
    lives: world.lives,
    hits: world.hits,
    jumps: world.jumps,
    corn: world.cornEaten,
    feathers: world.feathersEaten,
    seconds: world.time.toFixed(1),
    wallMs: Date.now() - t0,
  };
  return result;
}
