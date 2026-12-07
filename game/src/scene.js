// The Gull Rock Light — the painted scene. One canvas, no image files: the dusk
// sky, the sea, the rocks, the lighthouse and every prop are drawn with gradients
// and shapes, so the game loads nothing over the network. A seeded shuffle picks
// the stars and the gulls, so the same moment always paints the same sky.

import { GROUND_Y, HORIZON_Y, PALETTE, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { drawWren } from './character.js';

/** A tiny seeded random: the same seed, the same sky, every load. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * STAGE_WIDTH,
  y: rand() * 300,
  r: 0.6 + rand() * 1.4,
  twinkle: rand() * Math.PI * 2,
}));
const GULLS = Array.from({ length: 5 }, (_, i) => ({
  x: 120 + rand() * 1000,
  y: 90 + rand() * 140,
  speed: 12 + rand() * 18,
  phase: i * 1.7,
}));
const CLOUDS = [
  { x: 120, y: 90, w: 220, h: 26 },
  { x: 700, y: 60, w: 280, h: 30 },
  { x: 1020, y: 150, w: 200, h: 24 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(0.85, PALETTE.skyLow);
  sky.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, HORIZON_Y + 2);
  // Stars, fading in as the eye travels down from the dark top.
  for (const star of STARS) {
    const alpha = Math.max(0, 0.9 - star.y / 340) * (0.55 + 0.45 * Math.sin(state.time * 1.4 + star.twinkle));
    ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The moon, low and fat over the sea, on the left where the dialogue box
  // (top right) never covers it.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(190, 130, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 205, 170, 0.55)';
  ctx.beginPath();
  ctx.arc(178, 122, 7, 0, Math.PI * 2);
  ctx.arc(202, 140, 5, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds, drifting on the dusk wind.
  ctx.fillStyle = 'rgba(74, 58, 107, 0.55)';
  for (const cloud of CLOUDS) {
    const cx = ((cloud.x + state.time * 4) % (STAGE_WIDTH + 320)) - 160;
    ctx.beginPath();
    ctx.ellipse(cx, cloud.y, cloud.w / 2, cloud.h, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + cloud.w / 4, cloud.y + 8, cloud.w / 3, cloud.h * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gulls, circling the rock.
  ctx.strokeStyle = 'rgba(30, 26, 46, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const gull of GULLS) {
    const gx = ((gull.x + state.time * gull.speed) % (STAGE_WIDTH + 120)) - 60;
    const gy = gull.y + Math.sin(state.time * 0.9 + gull.phase) * 12;
    const flap = Math.sin(state.time * 5 + gull.phase) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy - flap);
    ctx.quadraticCurveTo(gx, gy + 3, gx + 11, gy - flap);
    ctx.stroke();
  }
}

function drawSea(ctx, state) {
  const sea = ctx.createLinearGradient(0, HORIZON_Y, 0, STAGE_HEIGHT);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(0.35, PALETTE.seaMid);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON_Y, STAGE_WIDTH, STAGE_HEIGHT - HORIZON_Y);
  // The moon's road on the water, under the moon on the left.
  const road = ctx.createLinearGradient(0, HORIZON_Y, 0, STAGE_HEIGHT);
  road.addColorStop(0, 'rgba(247, 234, 208, 0.28)');
  road.addColorStop(1, 'rgba(247, 234, 208, 0)');
  ctx.fillStyle = road;
  ctx.beginPath();
  ctx.moveTo(140, HORIZON_Y);
  ctx.lineTo(240, HORIZON_Y);
  ctx.lineTo(320, STAGE_HEIGHT);
  ctx.lineTo(60, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Rolling wave lines, three rows that never quite repeat.
  ctx.strokeStyle = 'rgba(190, 220, 240, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const y = HORIZON_Y + 26 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 16) {
      const wave = Math.sin(x / 90 + state.time * 1.1 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
}

function drawShip(ctx, state) {
  if (!state.flags.lampLit) return;
  // The Meridian steams in once the lamp burns, slow and stately.
  const sinceLit = Math.max(0, (performance.now() - state.litAtMs) / 1000);
  const x = 1290 - Math.min(1, sinceLit / 14) * 620;
  const y = HORIZON_Y + 8;
  ctx.fillStyle = '#1a2233';
  ctx.beginPath();
  ctx.moveTo(x - 70, y + 22);
  ctx.lineTo(x + 70, y + 22);
  ctx.lineTo(x + 52, y + 38);
  ctx.lineTo(x - 52, y + 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 34, y - 6, 68, 28);
  ctx.fillRect(x - 8, y - 34, 6, 30);
  ctx.fillStyle = '#ffd76a';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(x - 28 + i * 15, y + 2, 8, 8);
  }
}

function drawRocks(ctx) {
  // The island the lighthouse stands on, and Brine's perch.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, STAGE_HEIGHT);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(220, 520, 480, 560);
  ctx.quadraticCurveTo(760, 600, 1000, 556);
  ctx.quadraticCurveTo(1180, 528, STAGE_WIDTH, 566);
  ctx.lineTo(STAGE_WIDTH, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.quadraticCurveTo(300, 570, 640, 598);
  ctx.quadraticCurveTo(960, 620, STAGE_WIDTH, 590);
  ctx.lineTo(STAGE_WIDTH, STAGE_HEIGHT);
  ctx.lineTo(0, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Brine's perch rock, with a cap of pale lichen.
  ctx.fillStyle = PALETTE.rockTop;
  ctx.beginPath();
  ctx.ellipse(702, 585, 62, 26, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#6d6380';
  ctx.beginPath();
  ctx.ellipse(668, 566, 18, 7, -0.4, 0, Math.PI * 2);
  ctx.ellipse(736, 570, 14, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // The worn keeper's path.
  ctx.fillStyle = 'rgba(216, 203, 178, 0.35)';
  ctx.beginPath();
  ctx.ellipse(640, GROUND_Y + 26, 560, 22, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLighthouse(ctx, state) {
  const f = state.flags;
  const cx = 431;
  // Tower: white, with two red bands, tapering as it climbs.
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(cx - 62, 600);
  ctx.lineTo(cx - 44, 220);
  ctx.lineTo(cx + 44, 220);
  ctx.lineTo(cx + 62, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(cx - 56, 470);
  ctx.lineTo(cx - 50, 410);
  ctx.lineTo(cx + 50, 410);
  ctx.lineTo(cx + 56, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 48, 320);
  ctx.lineTo(cx - 45, 272);
  ctx.lineTo(cx + 45, 272);
  ctx.lineTo(cx + 48, 320);
  ctx.closePath();
  ctx.fill();
  // Shade down the tower's right side, so it stands round.
  ctx.fillStyle = 'rgba(60, 50, 80, 0.18)';
  ctx.beginPath();
  ctx.moveTo(cx + 20, 220);
  ctx.lineTo(cx + 44, 220);
  ctx.lineTo(cx + 62, 600);
  ctx.lineTo(cx + 30, 600);
  ctx.closePath();
  ctx.fill();
  // A small lit window halfway up.
  ctx.fillStyle = '#ffd76a';
  roundRect(ctx, cx - 12, 380, 24, 30, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.towerShade;
  ctx.lineWidth = 2;
  ctx.stroke();
  // The gallery rail around the lamp room.
  ctx.strokeStyle = '#2c3247';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 224);
  ctx.lineTo(cx + 52, 224);
  ctx.moveTo(cx - 52, 208);
  ctx.lineTo(cx + 52, 208);
  for (let i = -2; i <= 2; i += 1) {
    ctx.moveTo(cx + i * 20, 224);
    ctx.lineTo(cx + i * 20, 208);
  }
  ctx.stroke();
  // The lamp room: dark glass until the lamp burns.
  ctx.fillStyle = '#2c3247';
  ctx.fillRect(cx - 46, 146, 92, 66);
  const glass = ctx.createLinearGradient(cx - 46, 146, cx + 46, 146);
  if (f.lampLit) {
    glass.addColorStop(0, '#ffe9a0');
    glass.addColorStop(0.5, '#ffd76a');
    glass.addColorStop(1, '#ffb347');
  } else if (f.oilPoured) {
    glass.addColorStop(0, '#5a4a33');
    glass.addColorStop(0.5, '#7a6238');
    glass.addColorStop(1, '#4a3d28');
  } else {
    glass.addColorStop(0, '#3a415c');
    glass.addColorStop(0.5, '#232838');
    glass.addColorStop(1, '#313853');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(cx - 40, 152, 80, 54);
  // The lens: a bright heart when the oil is in, a blaze when lit.
  if (f.lampLit || f.oilPoured) {
    ctx.fillStyle = f.lampLit ? '#fff3c4' : '#c9a44a';
    ctx.beginPath();
    ctx.arc(cx, 179, f.lampLit ? 13 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Muntin bars across the glass.
  ctx.strokeStyle = '#2c3247';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 27, 152);
    ctx.lineTo(cx + i * 27, 206);
    ctx.stroke();
  }
  // The cap roof.
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 146);
  ctx.lineTo(cx, 116);
  ctx.lineTo(cx + 52, 146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(cx, 112, 5, 0, Math.PI * 2);
  ctx.fill();
  // The lamp-room door at the tower's foot.
  ctx.fillStyle = f.doorUnlocked ? '#3a2a18' : PALETTE.woodDark;
  roundRect(ctx, 396, 508, 70, 94, 6);
  ctx.fill();
  ctx.strokeStyle = '#2c1f10';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (f.doorUnlocked) {
    // Ajar: a wedge of warm light, and the crank on its hook inside.
    ctx.fillStyle = 'rgba(255, 215, 106, 0.9)';
    ctx.beginPath();
    ctx.moveTo(396, 508);
    ctx.lineTo(420, 508);
    ctx.lineTo(420, 602);
    ctx.lineTo(396, 602);
    ctx.closePath();
    ctx.fill();
    if (!f.hasCrank) {
      ctx.strokeStyle = '#c9ccd6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(410, 540, 8, 0, Math.PI * 2);
      ctx.moveTo(410, 532);
      ctx.lineTo(410, 522);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.arc(452, 556, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The beam, once lit: a slow sweep across the dusk.
  if (f.lampLit) {
    const angle = state.beamAngle;
    const bx = cx + Math.cos(angle) * 700;
    const by = 179 + Math.sin(angle) * 200;
    const beam = ctx.createLinearGradient(cx, 179, bx, by);
    beam.addColorStop(0, 'rgba(255, 223, 110, 0.55)');
    beam.addColorStop(1, 'rgba(255, 223, 110, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, 168);
    ctx.lineTo(bx, by - 46);
    ctx.lineTo(bx, by + 46);
    ctx.lineTo(cx, 190);
    ctx.closePath();
    ctx.fill();
    // The lamp's halo.
    const halo = ctx.createRadialGradient(cx, 179, 4, cx, 179, 90);
    halo.addColorStop(0, 'rgba(255, 230, 140, 0.75)');
    halo.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, 179, 90, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCrate(ctx, state) {
  const f = state.flags;
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(172, 540, 96, 58);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(172, 540, 96, 58);
  ctx.beginPath();
  ctx.moveTo(172, 559);
  ctx.lineTo(268, 559);
  ctx.moveTo(172, 578);
  ctx.lineTo(268, 578);
  ctx.stroke();
  // The lid, shut until Wren pries it.
  ctx.fillStyle = f.crateOpen ? '#a97e4e' : PALETTE.woodLight;
  ctx.save();
  ctx.translate(172, 540);
  if (f.crateOpen) ctx.rotate(-0.9);
  ctx.fillRect(0, -12, 96, 14);
  ctx.strokeRect(0, -12, 96, 14);
  ctx.restore();
  if (!f.crateOpen) {
    // A glint of brass between the slats.
    const glint = 0.5 + 0.5 * Math.sin(state.time * 2.4);
    ctx.fillStyle = `rgba(232, 185, 60, ${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(220, 552, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath();
  ctx.ellipse(220, 538, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarrel(ctx) {
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.ellipse(1014, 524, 40, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a653f';
  ctx.fillRect(974, 524, 80, 74);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(974, 524, 80, 8);
  ctx.fillRect(974, 590, 80, 8);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(974, 548);
  ctx.lineTo(1054, 548);
  ctx.moveTo(974, 574);
  ctx.lineTo(1054, 574);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
  ctx.fillRect(982, 532, 10, 58);
}

function drawTelescope(ctx) {
  // Tripod legs.
  ctx.strokeStyle = '#4a3423';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1130, 540);
  ctx.lineTo(1100, 600);
  ctx.moveTo(1130, 540);
  ctx.lineTo(1160, 600);
  ctx.moveTo(1130, 540);
  ctx.lineTo(1130, 600);
  ctx.stroke();
  // The brass tube, aimed out to sea.
  ctx.save();
  ctx.translate(1130, 532);
  ctx.rotate(-0.32);
  ctx.fillStyle = '#c9a44a';
  roundRect(ctx, -58, -11, 116, 22, 10);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(46, -13, 16, 26);
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.arc(58, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBrine(ctx, state) {
  // Captain Brine, the old seagull, on his rock.
  const bob = Math.sin(state.time * 2.2) * 2;
  const talking = state.dialogue !== null && state.dialogue.speaker === 'Captain Brine';
  ctx.save();
  ctx.translate(702, 566 + bob);
  // Tail and body.
  ctx.fillStyle = '#e8e6df';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 18, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.lineTo(-38, -14);
  ctx.lineTo(-34, -2);
  ctx.closePath();
  ctx.fill();
  // Grey wing.
  ctx.fillStyle = '#b9bcc4';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 18, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head, with the captain's white brow.
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath();
  ctx.arc(18, -18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.arc(21, -20, 2, 0, Math.PI * 2);
  ctx.fill();
  // Beak: open when he is talking.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(28, -20);
  ctx.lineTo(40, -16);
  ctx.lineTo(28, talking ? -12 : -15);
  ctx.closePath();
  ctx.fill();
  // Little sailor's cap, because he insists he earned it.
  ctx.fillStyle = '#2f5b7d';
  ctx.beginPath();
  ctx.ellipse(16, -28, 12, 5, -0.1, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f4f2ea';
  ctx.fillRect(6, -30, 20, 3);
  ctx.restore();
}

function drawSparkles(ctx, state, hoveredId) {
  const spots = [
    { id: 'brine', x: 702, y: 492 },
    { id: 'crate', x: 220, y: 512 },
    { id: 'barrel', x: 1014, y: 502 },
    { id: 'telescope', x: 1130, y: 478 },
    { id: 'door', x: 431, y: 488 },
    { id: 'lamp', x: 431, y: 124 },
  ];
  for (const spot of spots) {
    const pulse = 0.55 + 0.45 * Math.sin(state.time * 2.6 + spot.x);
    const radius = spot.id === hoveredId ? 13 : 8;
    ctx.fillStyle = `rgba(255, 215, 106, ${(0.65 * pulse + 0.25).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 214, 0.95)';
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    // A thin ring, so the marker reads as a button even at a glance.
    ctx.strokeStyle = 'rgba(255, 244, 214, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, radius + 3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Paint the whole scene for this moment. */
export function drawScene(ctx, state, hoveredId) {
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawShip(ctx, state);
  drawRocks(ctx);
  drawLighthouse(ctx, state);
  drawCrate(ctx, state);
  drawBarrel(ctx);
  drawTelescope(ctx);
  drawBrine(ctx, state);
  drawWren(ctx, state.wren, state.time);
  drawSparkles(ctx, state, hoveredId);
  // A soft vignette, so the eye rests on the lighthouse.
  const vignette = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
  vignette.addColorStop(0, 'rgba(10, 8, 20, 0)');
  vignette.addColorStop(1, 'rgba(10, 8, 20, 0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}
