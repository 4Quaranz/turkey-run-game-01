// Gobble Run — all drawing. One job: turn a world state into one canvas
// frame — the farm, the turkey, the farmer, the hazards, the HUD and the
// title / end screens — with original vector art only, no image files.
import { VIEW, GROUND_Y, RUN, TURKEY, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_PAUSED = 'paused';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world) {
  const stage = world.stage;
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky);
  grad.addColorStop(1, '#fbe3a7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Low autumn sun.
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(1080, 78, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 176, 0.45)';
  ctx.beginPath();
  ctx.arc(1080, 78, 62, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds, parallaxed by distance.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 360 - world.distance * 6) % 1400 + 1400) % 1400 - 60;
    const cy = 52 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far hills / barn / kitchen silhouettes, parallaxed slower than the ground.
  ctx.fillStyle = stage.far;
  const off = (world.distance * 14) % 640;
  for (let i = -1; i < 3; i += 1) {
    const hx = i * 640 - off;
    ctx.beginPath();
    ctx.moveTo(hx, GROUND_Y);
    ctx.quadraticCurveTo(hx + 160, GROUND_Y - 120, hx + 320, GROUND_Y);
    ctx.quadraticCurveTo(hx + 480, GROUND_Y - 90, hx + 640, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  if (world.stageIndex >= 1) {
    // A red barn roof peeking over the hills.
    ctx.fillStyle = '#a83c28';
    ctx.fillRect(880, GROUND_Y - 96, 150, 96);
    ctx.beginPath();
    ctx.moveTo(870, GROUND_Y - 96);
    ctx.lineTo(955, GROUND_Y - 150);
    ctx.lineTo(1040, GROUND_Y - 96);
    ctx.closePath();
    ctx.fill();
  }
  if (world.stageIndex >= 2) {
    // The farmhouse kitchen chimney, smoke curling up.
    ctx.fillStyle = '#8a4a34';
    ctx.fillRect(180, GROUND_Y - 150, 34, 150);
    ctx.fillStyle = 'rgba(240, 235, 225, 0.8)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(197 + Math.sin(world.time * 1.4 + i * 2) * 10, GROUND_Y - 170 - i * 26, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGround(ctx, world) {
  const stage = world.stage;
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Dirt clods and grass tufts scrolling with the world.
  const off = (world.distance * RUN.pxPerMetre) % 90;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let x = -off; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.ellipse(x + 20, GROUND_Y + 46, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 64, GROUND_Y + 66, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = stage.grass;
  ctx.lineWidth = 3;
  for (let x = -off; x < VIEW.width; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 8);
    ctx.lineTo(x + 5, GROUND_Y - 8);
    ctx.moveTo(x + 10, GROUND_Y + 8);
    ctx.lineTo(x + 12, GROUND_Y - 6);
    ctx.stroke();
  }
}

function drawTurkey(ctx, world) {
  const feetY = world.turkeyY;
  const ducking = world.ducking;
  const height = ducking ? TURKEY.duckHeight : TURKEY.standHeight;
  const bodyY = feetY - height;
  const bob = world.onGround ? Math.sin(world.time * 14) * 2 : 0;
  const legSwing = world.onGround ? Math.sin(world.time * 16) * 10 : 6;
  const x = TURKEY.x;
  const flash = world.flash > 0 && Math.floor(world.time * 14) % 2 === 0;

  ctx.save();
  if (flash) ctx.globalAlpha = 0.45;
  // Tail feathers fanned behind.
  ctx.fillStyle = PALETTE.tailFeather;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x + 12, bodyY + 26 + bob);
    ctx.rotate(-0.5 - i * 0.28);
    ctx.beginPath();
    ctx.ellipse(-26, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs, running.
  ctx.strokeStyle = '#f2a007';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 34, bodyY + 48 + bob);
  ctx.lineTo(x + 34 + legSwing, feetY);
  ctx.moveTo(x + 46, bodyY + 48 + bob);
  ctx.lineTo(x + 46 - legSwing, feetY);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(x + 38, bodyY + 30 + bob, 36, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(x + 34, bodyY + 30 + bob, 22, 13, -0.3, 0, Math.PI * 2);
  ctx.fill();
  if (!ducking) {
    // Neck and head, held high and proud.
    ctx.strokeStyle = PALETTE.turkeyBody;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x + 62, bodyY + 22 + bob);
    ctx.quadraticCurveTo(x + 72, bodyY - 2, x + 66, bodyY - 14 + bob);
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(x + 66, bodyY - 16 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beak and wattle.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(x + 76, bodyY - 18 + bob);
    ctx.lineTo(x + 90, bodyY - 13 + bob);
    ctx.lineTo(x + 76, bodyY - 9 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(x + 70, bodyY - 2 + bob, 5, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Worried eye.
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(x + 70, bodyY - 19 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ducking: head tucked low, beak forward.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(x + 70, bodyY + 12 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(x + 79, bodyY + 10 + bob);
    ctx.lineTo(x + 92, bodyY + 14 + bob);
    ctx.lineTo(x + 79, bodyY + 18 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(x + 72, bodyY + 9 + bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFarmer(ctx, world) {
  // The farmer runs in from the left; the gap tells how close he is.
  // He is always at least half on screen, so the chase reads at a glance.
  const gap = world.gap;
  const farmerX = Math.max(-30, TURKEY.x - gap - 56);
  if (farmerX < -140) return;
  const swing = Math.sin(world.time * 13) * 12;
  const y = GROUND_Y;
  ctx.save();
  // Legs.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(farmerX + 22, y - 52);
  ctx.lineTo(farmerX + 22 + swing, y);
  ctx.moveTo(farmerX + 34, y - 52);
  ctx.lineTo(farmerX + 34 - swing, y);
  ctx.stroke();
  // Body and shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, farmerX + 6, y - 104, 46, 56, 10);
  ctx.fill();
  // Overalls straps.
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(farmerX + 14, y - 104, 8, 26);
  ctx.fillRect(farmerX + 36, y - 104, 8, 26);
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(farmerX + 30, y - 120, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(farmerX + 30, y - 132, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(farmerX + 16, y - 152, 28, 22);
  // Angry moustache.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(farmerX + 22, y - 116, 18, 5);
  // Pitchfork, raised and waving.
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(farmerX + 52, y - 96);
  ctx.lineTo(farmerX + 66, y - 168);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6de';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(farmerX + 66 + i * 7, y - 168);
    ctx.lineTo(farmerX + 66 + i * 9, y - 186);
    ctx.stroke();
  }
  ctx.restore();
}

function drawObstacle(ctx, obstacle, time) {
  const { kind, x, y, width, height } = obstacle;
  ctx.save();
  if (kind === 'fence') {
    ctx.fillStyle = PALETTE.fenceWood;
    ctx.fillRect(x, y + 8, width, 8);
    ctx.fillRect(x, y + 30, width, 8);
    ctx.fillRect(x + 4, y, 9, height);
    ctx.fillRect(x + width - 13, y, 9, height);
    ctx.beginPath();
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 8, y - 8);
    ctx.lineTo(x + 13, y);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'hay') {
    ctx.fillStyle = PALETTE.hayGold;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57f1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, width / 2 - 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, width / 2 - 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'oven') {
    // A hot oven, door glowing, left open in the yard.
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenDoor;
    roundRect(ctx, x + 12, y + 18, width - 24, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + 40, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfe6ee';
    ctx.fillRect(x + 10, y + 72, width - 20, 6);
    ctx.fillStyle = '#ff5a1a';
    ctx.beginPath();
    ctx.moveTo(x + 18, y);
    ctx.quadraticCurveTo(x + 30, y - 26, x + 22, y - 40);
    ctx.quadraticCurveTo(x + 40, y - 22, x + 46, y);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'knife') {
    // A carving knife spinning on the ground, blade flashing.
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(Math.sin(time * 7) * 0.12);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-28, -6);
    ctx.lineTo(14, -10);
    ctx.lineTo(28, 0);
    ctx.lineTo(14, 10);
    ctx.lineTo(-28, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    roundRect(ctx, -28, -8, 22, 16, 4);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'rack') {
    // A rack of hanging carving knives: duck under it.
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(x, y, width, 10);
    for (let i = 0; i < 3; i += 1) {
      const kx = x + 8 + i * 22;
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(kx, y + 10);
      ctx.lineTo(kx + 12, y + 10);
      ctx.lineTo(kx + 6, y + height - 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(kx - 1, y + height - 34, 14, 10);
    }
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DUCK!', x + width / 2, y - 12);
  }
  ctx.restore();
}

function drawPickup(ctx, pickup, time) {
  const { kind, x, y, width, height } = pickup;
  const bob = Math.sin(time * 4 + x / 40) * 4;
  ctx.save();
  if (kind === 'corn') {
    ctx.fillStyle = '#3f7a2a';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height + bob - 4, 12, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cornYellow;
    roundRect(ctx, x, y + bob, width, height, 16);
    ctx.fill();
    ctx.fillStyle = '#e8a91c';
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        ctx.beginPath();
        ctx.arc(x + 8 + col * 9, y + 10 + row * 11 + bob, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = PALETTE.featherGold;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2 + bob, 10, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98f1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y + 4 + bob);
    ctx.lineTo(x + width / 2 + 6, y + height - 4 + bob);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i += 1) {
    const hx = x + i * 30;
    ctx.fillStyle = i < lives ? PALETTE.heart : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx + 11, y + 20);
    ctx.bezierCurveTo(hx, y + 8, hx + 4, y - 2, hx + 11, y + 5);
    ctx.bezierCurveTo(hx + 18, y - 2, hx + 22, y + 8, hx + 11, y + 20);
    ctx.fill();
  }
}

function drawHud(ctx, world, muted) {
  const stage = world.stage;
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 14, 12, 560, 64, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 28, 40);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m / ${RUN.escapeMetres} m`, 28, 66);
  // Stage chip.
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 590, 12, 190, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, 685, 40);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '16px sans-serif';
  ctx.fillText(`Stage ${world.stageIndex + 1} of 3`, 685, 64);
  // Lives.
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 796, 12, 150, 64, 10);
  ctx.fill();
  drawHearts(ctx, world.lives, 812, 28);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIVES', 871, 70);
  // Farmer gap bar.
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 962, 12, 304, 64, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 976, 34);
  const gapFrac = Math.max(0, Math.min(1, (world.gap - RUN.catchGap) / (RUN.startGap + 60)));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 976, 44, 276, 16, 8);
  ctx.fill();
  ctx.fillStyle = gapFrac > 0.5 ? '#58c96b' : gapFrac > 0.25 ? '#ffb02e' : '#e23b3b';
  roundRect(ctx, 976, 44, 276 * gapFrac, 16, 8);
  ctx.fill();
  // Distance progress to the forest gate.
  const prog = Math.min(1, world.distance / RUN.escapeMetres);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, VIEW.height - 14, VIEW.width, 14);
  ctx.fillStyle = '#58c96b';
  ctx.fillRect(0, VIEW.height - 14, VIEW.width * prog, 14);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FOREST GATE — FREEDOM', VIEW.width - 10, VIEW.height - 3);
  // Toast message.
  if (world.messageTime > 0 && world.message) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    const w = ctx.measureText(world.message).width + 36;
    roundRect(ctx, (VIEW.width - w) / 2, 92, w, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW.width / 2, 119);
  }
  // Hit flash.
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(226, 59, 59, ${Math.min(0.35, world.flash)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  // Mute hint.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(muted ? 'M — sound OFF' : 'M — mute', 16, VIEW.height - 26);
}

function drawButton(ctx, rect, label, hover) {
  ctx.fillStyle = hover ? '#ffb02e' : '#e8890c';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 9);
}

function drawTitle(ctx, world, pointer) {
  drawSky(ctx, world);
  drawGround(ctx, world);
  // The turkey poses on the title screen, the farmer lurking far behind.
  const demo = { ...world, time: world.time };
  drawTurkey(ctx, demo);
  ctx.fillStyle = 'rgba(30, 16, 4, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 128);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('The Great Turkey Escape', VIEW.width / 2, 172);
  ctx.font = '20px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer wants you for dinner.', VIEW.width / 2, 208);
  ctx.fillText('Outrun him from the farmyard to the forest gate — 1,500 m to freedom!', VIEW.width / 2, 238);
  const startBtn = { x: VIEW.width / 2 - 150, y: 268, w: 300, h: 62 };
  const hover = pointer.x >= startBtn.x && pointer.x <= startBtn.x + startBtn.w
    && pointer.y >= startBtn.y && pointer.y <= startBtn.y + startBtn.h;
  drawButton(ctx, startBtn, '▶  START RUN', hover);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '18px sans-serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ / S or HOLD — duck      P — pause      M — mute', VIEW.width / 2, 368);
  ctx.fillText('Jump fences, hay bales, ovens and spinning knives. Duck under the knife racks.', VIEW.width / 2, 396);
  ctx.fillText('Eat corn to pull ahead. Three hits and the farmer grabs you!', VIEW.width / 2, 424);
  return { start: startBtn };
}

function drawEnd(ctx, world, escaped, pointer) {
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.72)' : 'rgba(60, 10, 5, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8dff9a' : '#ff8a7a';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 140);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px sans-serif';
  if (escaped) {
    ctx.fillText('Tom the turkey slips into the forest — no Thanksgiving dinner this year!', VIEW.width / 2, 186);
  } else {
    ctx.fillText('The farmer grabs Tom by the leg… the oven was already warm.', VIEW.width / 2, 186);
  }
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}      DISTANCE ${Math.floor(world.distance)} m`, VIEW.width / 2, 236);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Corn eaten: ${world.cornEaten}    Golden feathers: ${world.feathersEaten}    Jumps: ${world.jumps}`, VIEW.width / 2, 270);
  const againBtn = { x: VIEW.width / 2 - 150, y: 300, w: 300, h: 62 };
  const hover = pointer.x >= againBtn.x && pointer.x <= againBtn.x + againBtn.w
    && pointer.y >= againBtn.y && pointer.y <= againBtn.y + againBtn.h;
  drawButton(ctx, againBtn, '↻  RUN AGAIN  (R)', hover);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '18px sans-serif';
  ctx.fillText('Press R or click the button to run again.', VIEW.width / 2, 400);
  return { again: againBtn };
}

function drawPaused(ctx, pointer) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.65)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 200);
  ctx.font = '22px sans-serif';
  ctx.fillText('P — resume      R — restart from the farm gate', VIEW.width / 2, 248);
  const resumeBtn = { x: VIEW.width / 2 - 150, y: 280, w: 300, h: 62 };
  const hover = pointer.x >= resumeBtn.x && pointer.x <= resumeBtn.x + resumeBtn.w
    && pointer.y >= resumeBtn.y && pointer.y <= resumeBtn.y + resumeBtn.h;
  drawButton(ctx, resumeBtn, '▶  RESUME', hover);
  return { resume: resumeBtn };
}

// Draw one frame. Returns the screen buttons ({ start | again | resume })
// the main loop uses for mouse clicks.
export function render(ctx, world, screen, pointer) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) {
    return drawTitle(ctx, world, pointer);
  }
  drawSky(ctx, world);
  drawGround(ctx, world);
  for (const pickup of world.pickups) {
    if (pickup.active) drawPickup(ctx, pickup, world.time);
  }
  for (const obstacle of world.obstacles) {
    if (obstacle.active) drawObstacle(ctx, obstacle, world.time);
  }
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  drawHud(ctx, world, false);
  if (screen === SCREEN_CAUGHT) return drawEnd(ctx, world, false, pointer);
  if (screen === SCREEN_ESCAPED) return drawEnd(ctx, world, true, pointer);
  if (screen === SCREEN_PAUSED) return drawPaused(ctx, pointer);
  return {};
}
