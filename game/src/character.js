// The Gull Rock Light — Wren, the keeper. A small figure who reads by silhouette:
// a red coat, a yellow sou'wester hat, and a lantern that swings as she walks.
// She walks the path at GROUND_Y and bobs a little with each step.

import { GROUND_Y } from './config.js';

/** Wren's walk: ease toward her target, one step at a time. */
export function stepWren(wren, dt) {
  if (wren.targetX === null) {
    wren.walking = false;
    return false;
  }
  const speed = 250;
  const distance = wren.targetX - wren.x;
  const step = speed * dt;
  if (Math.abs(distance) <= step) {
    wren.x = wren.targetX;
    wren.targetX = null;
    wren.walking = false;
    return true;
  }
  wren.x += Math.sign(distance) * step;
  wren.facing = Math.sign(distance);
  wren.walking = true;
  wren.bob += dt * 11;
  return false;
}

/** Paint Wren at her spot, mid-stride when she is walking. */
export function drawWren(ctx, wren, time) {
  const bob = wren.walking ? Math.abs(Math.sin(wren.bob)) * 3 : Math.sin(time * 1.8) * 1;
  const x = wren.x;
  const y = GROUND_Y - bob;
  const dir = wren.facing;
  ctx.save();
  ctx.translate(x, y);
  // Her shadow on the path.
  ctx.fillStyle = 'rgba(20, 14, 30, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: two dark strides, scissoring as she walks.
  const stride = wren.walking ? Math.sin(wren.bob) * 7 : 0;
  ctx.strokeStyle = '#3a2f4a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -26);
  ctx.lineTo(-3 + stride, 0);
  ctx.moveTo(3, -26);
  ctx.lineTo(3 - stride, 0);
  ctx.stroke();
  // The red coat, flaring a little at the hem.
  ctx.fillStyle = '#c4453c';
  ctx.beginPath();
  ctx.moveTo(-9, -52);
  ctx.quadraticCurveTo(-13, -30, -11, -24);
  ctx.lineTo(11, -24);
  ctx.quadraticCurveTo(13, -30, 9, -52);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and a collar.
  ctx.fillStyle = '#f4ede0';
  ctx.beginPath();
  ctx.arc(0, -44, 1.8, 0, Math.PI * 2);
  ctx.arc(0, -36, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arms: one swings, one carries her lantern.
  const swing = wren.walking ? Math.sin(wren.bob) * 5 : 0;
  ctx.strokeStyle = '#c4453c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -48);
  ctx.lineTo(-12, -34 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -48);
  ctx.lineTo(14, -34);
  ctx.stroke();
  // The lantern, swinging from her hand, warm as the lamp she tends.
  const lampSwing = wren.walking ? Math.sin(wren.bob) * 0.25 : Math.sin(time * 1.8) * 0.06;
  ctx.save();
  ctx.translate(14, -32);
  ctx.rotate(lampSwing);
  ctx.fillStyle = '#2c3247';
  ctx.fillRect(-4, -6, 8, 12);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(-2.5, -4, 5, 8);
  ctx.restore();
  // Head and the yellow sou'wester, brim turned to the sea wind.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(dir * 2, -58, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.arc(dir * 2, -61, 9, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(dir * 7, -61, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
