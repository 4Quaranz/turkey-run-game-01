// Gobble Run — shared tuning numbers. One job: every magic number lives here
// so the world, the renderer and the autopilot all agree on the same game.
export const VIEW = { width: 1280, height: 480 };

export const GROUND_Y = 400; // y of the dirt the turkey runs on
export const GRAVITY = 2200; // px / s^2 pulling the turkey down
export const JUMP_SPEED = 1050; // px / s launch speed of a jump
export const DUCK_HEIGHT = 34; // turkey body height while ducking
export const STAND_HEIGHT = 62; // turkey body height standing

export const TURKEY = { x: 190, width: 74, standHeight: STAND_HEIGHT, duckHeight: DUCK_HEIGHT };

export const RUN = {
  startSpeed: 300, // px / s at the farm gate
  maxSpeed: 560, // px / s deep in the kitchen
  speedPerMetre: 0.22, // speed gained per metre run
  pxPerMetre: 34, // world scroll per metre of distance
  escapeMetres: 1500, // reach the forest gate and the turkey is free
  startGap: 210, // px between the turkey and the farmer at the start
  catchGap: 26, // px or less and the farmer grabs the turkey
  hitGapLoss: 62, // px the farmer gains on every hit
  cornGapGain: 7, // px the turkey pulls ahead per corn cob
  featherGapGain: 16, // px the turkey pulls ahead per golden feather
};

export const LIVES_START = 3;

// The three stretches of the escape, each harder and drawn differently.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 500, sky: '#f7c873', far: '#d99a4e', ground: '#b5772f', grass: '#7fae4c', tag: 'Run, Tom! The farmer is coming!' },
  { name: 'THE BARN', from: 500, to: 1000, sky: '#e8a35c', far: '#a8643c', ground: '#8a5a28', grass: '#c98f3d', tag: 'Through the barn — mind the rakes!' },
  { name: 'THE KITCHEN', from: 1000, to: 1500, sky: '#d97b4f', far: '#7c4a34', ground: '#6e3f2a', grass: '#b06a3f', tag: 'The oven is lit! Almost free!' },
];

export const OBSTACLES = {
  fence: { width: 46, height: 58, jump: true, points: 10 },
  hay: { width: 64, height: 52, jump: true, points: 10 },
  oven: { width: 84, height: 96, jump: true, points: 25 },
  knife: { width: 58, height: 44, jump: true, points: 25 },
  rack: { width: 70, height: 150, jump: false, points: 30 }, // hanging blades: duck under
};

export const PICKUPS = {
  corn: { width: 34, height: 40, points: 50 },
  feather: { width: 30, height: 34, points: 150 },
};

export const SCORE = { perMetre: 2, stageBonus: 250 };

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#e8b04b',
  turkeyWattle: '#d43d2a',
  turkeyBeak: '#f2a007',
  tailFeather: '#5d3a17',
  farmerHat: '#4a3220',
  farmerShirt: '#3f6fb5',
  farmerSkin: '#e8b88a',
  farmerPants: '#5a4632',
  ovenBody: '#3c3c44',
  ovenDoor: '#ff7a1a',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#7a4a21',
  fenceWood: '#8a5a28',
  hayGold: '#e0aa3e',
  cornYellow: '#ffd23e',
  featherGold: '#ffcf3d',
  heart: '#e23b3b',
  hudBg: 'rgba(20, 12, 6, 0.55)',
  hudText: '#fff3d6',
};
