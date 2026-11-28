// Gobble Run — the world: distance, speed, the farmer's chase, obstacles,
// pickups, stages and collisions. One job: pure game rules, no drawing and
// no input, so the autopilot and the screenshots can step it headlessly.
import { GROUND_Y, JUMP_SPEED, GRAVITY, RUN, STAGES, OBSTACLES, PICKUPS, SCORE, LIVES_START, TURKEY } from './config.js';
import { makeRandom } from './random.js';

export const STEP = 1 / 60;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;

const KIND_LIST = ['fence', 'hay', 'oven', 'knife', 'rack'];

function stageAt(metres) {
  for (const stage of STAGES) {
    if (metres >= stage.from && metres < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

function spawnPattern(world) {
  const rng = world.rng;
  const metres = world.distance;
  const stageIndex = metres < 500 ? 0 : metres < 1000 ? 1 : 2;
  const kind = KIND_LIST[rng.int(0, KIND_LIST.length - 1)];
  const def = OBSTACLES[kind];
  const x = world.spawnX;
  const obstacle = { kind, x, y: GROUND_Y - def.height, width: def.width, height: def.height, scored: false, active: true };
  world.obstacles.push(obstacle);
  // A corn cob floats just past most obstacles as a reward for clearing it.
  if (rng.chance(0.65)) {
    world.pickups.push({
      kind: 'corn', x: x + def.width + 70, y: GROUND_Y - 120,
      width: PICKUPS.corn.width, height: PICKUPS.corn.height, active: true,
    });
  }
  // Golden feathers are rare and worth more.
  if (stageIndex >= 1 && rng.chance(0.22)) {
    world.pickups.push({
      kind: 'feather', x: x + def.width + 190, y: GROUND_Y - 170,
      width: PICKUPS.feather.width, height: PICKUPS.feather.height, active: true,
    });
  }
  // Gap to the next pattern grows shorter as the run gets faster, but never
  // so short that two jumps cannot be chained.
  world.spawnX = x + rng.range(460, 680) - stageIndex * 20;
  world.nextSpawnAt = world.distance + rng.range(9, 15) - stageIndex;
}

export function createWorld(seed) {
  const world = {
    seed,
    rng: makeRandom(seed),
    time: 0,
    distance: 0,
    speed: RUN.startSpeed,
    score: 0,
    lives: LIVES_START,
    gap: RUN.startGap, // px between turkey and farmer; 0 means caught
    turkeyY: GROUND_Y, // feet position of the turkey
    turkeyVy: 0,
    ducking: false,
    onGround: true,
    obstacles: [],
    pickups: [],
    spawnX: 1500,
    nextSpawnAt: 6,
    stage: STAGES[0],
    stageIndex: 0,
    hits: 0,
    cornEaten: 0,
    feathersEaten: 0,
    jumps: 0,
    over: false,
    escaped: false,
    flash: 0, // seconds of red hit flash left
    message: '',
    messageTime: 0,
  };
  return world;
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
  world.rng = makeRandom(seed);
}

function turkeyBox(world) {
  const height = world.ducking ? TURKEY.duckHeight : TURKEY.standHeight;
  return { x: TURKEY.x, y: world.turkeyY - height, width: TURKEY.width, height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function applyHit(world) {
  world.lives -= 1;
  world.hits += 1;
  world.gap = Math.max(RUN.catchGap + 1, world.gap - RUN.hitGapLoss);
  world.flash = 0.45;
  world.message = world.lives > 0 ? 'OUCH! The farmer is closing in!' : 'CAUGHT!';
  world.messageTime = 1.4;
  if (world.lives <= 0 || world.gap <= RUN.catchGap) {
    world.over = true;
  }
}

// Step the world one fixed tick. `move` is -1/0/1 from the autopilot (unused
// by the runner, kept for the shared step signature) and `jump` / `duck`
// come from the player's input. Returns an event bitmask.
export function stepWorld(world, dt, jump, duck) {
  if (world.over || world.escaped) return 0;
  let events = 0;
  world.time += dt;
  world.flash = Math.max(0, world.flash - dt);
  world.messageTime = Math.max(0, world.messageTime - dt);

  // Speed and distance.
  world.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + world.distance * RUN.speedPerMetre);
  const dx = world.speed * dt;
  world.distance += dx / RUN.pxPerMetre;
  world.score += (dx / RUN.pxPerMetre) * SCORE.perMetre;

  // Stage changes.
  const stage = stageAt(world.distance);
  if (stage !== world.stage) {
    world.stage = stage;
    world.stageIndex = STAGES.indexOf(stage);
    world.score += SCORE.stageBonus;
    world.message = `Into ${stage.name} — ${stage.tag}`;
    world.messageTime = 2.0;
  }

  // Jump / duck.
  world.ducking = duck && world.onGround;
  if (jump && world.onGround && !world.ducking) {
    world.turkeyVy = -JUMP_SPEED;
    world.onGround = false;
    world.jumps += 1;
  }
  if (!world.onGround) {
    world.turkeyVy += GRAVITY * dt;
    world.turkeyY += world.turkeyVy * dt;
    if (world.turkeyY >= GROUND_Y) {
      world.turkeyY = GROUND_Y;
      world.turkeyVy = 0;
      world.onGround = true;
    }
  }

  // Spawn ahead of the screen.
  if (world.distance >= world.nextSpawnAt) spawnPattern(world);

  // Scroll everything left.
  for (const obstacle of world.obstacles) obstacle.x -= dx;
  for (const pickup of world.pickups) pickup.x -= dx;
  world.spawnX -= dx;

  // The farmer gains slowly whenever the turkey is not pulling away.
  world.gap = Math.max(RUN.catchGap + 1, world.gap - 1.6 * dt);
  if (world.gap <= RUN.catchGap) {
    world.over = true;
    world.message = 'CAUGHT!';
    return EVENT_OVER;
  }

  // Collisions with obstacles.
  const box = turkeyBox(world);
  for (const obstacle of world.obstacles) {
    if (!obstacle.active || obstacle.x > TURKEY.x + TURKEY.width + 40 || obstacle.x + obstacle.width < TURKEY.x - 40) continue;
    if (obstacle.kind === 'rack') {
      // Hanging blades: only a ducking turkey slides under them.
      if (!world.ducking && overlaps(box, obstacle)) {
        obstacle.active = false;
        applyHit(world);
        events |= EVENT_HIT;
      }
    } else if (overlaps(box, obstacle)) {
      obstacle.active = false;
      applyHit(world);
      events |= EVENT_HIT;
    } else if (!obstacle.scored && obstacle.x + obstacle.width < TURKEY.x) {
      obstacle.scored = true;
      world.score += OBSTACLES[obstacle.kind].points;
    }
  }
  if (world.over) return events | EVENT_OVER;

  // Pickups.
  for (const pickup of world.pickups) {
    if (!pickup.active) continue;
    if (overlaps(box, pickup)) {
      pickup.active = false;
      world.score += PICKUPS[pickup.kind].points;
      world.gap = Math.min(RUN.startGap + 60, world.gap + (pickup.kind === 'corn' ? RUN.cornGapGain : RUN.featherGapGain));
      if (pickup.kind === 'corn') world.cornEaten += 1;
      else world.feathersEaten += 1;
      events |= EVENT_PICKUP;
    }
  }

  // Trim what has scrolled off.
  world.obstacles = world.obstacles.filter((o) => o.x + o.width > -120);
  world.pickups = world.pickups.filter((p) => p.x + p.width > -120);

  // Escape!
  if (world.distance >= RUN.escapeMetres) {
    world.escaped = true;
    world.score += 500;
    return events | EVENT_ESCAPED;
  }
  return events;
}
