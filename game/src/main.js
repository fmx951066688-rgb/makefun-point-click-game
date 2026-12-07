// The Gull Rock Light — the game's heart: the loop, the input, and the story's
// cause and effect. Click the ground and Wren walks there; click a hotspot and
// she walks to it, then uses it. The lamp is the goal: oil, then the crank,
// then the light — and the Meridian comes home.

import { GROUND_Y, HOTSPOTS, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { createState, removeItem } from './state.js';
import { drawScene } from './scene.js';
import { stepWren } from './character.js';
import { actOnHotspot, hotspotAt, nearestHotspot } from './hotspots.js';
import { stageOpening, stageShot } from './shots.js';
import { ensureAudio, playSound, toggleMute } from './audio.js';
import {
  advanceDialogue,
  dialogueTyping,
  hideDialogue,
  hideTooltip,
  hideWin,
  renderInventory,
  renderObjective,
  showDialogue,
  showTooltip,
  showWin,
  toast,
} from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const stage = document.getElementById('stage');

const state = createState();
state.startedAtMs = performance.now();

let hoveredId = null;
let winShownAt = 0;

/** Fit the 1280 x 720 stage into the window, keeping its shape. */
function fitStage() {
  const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
  stage.style.transform = `scale(${scale})`;
}

/** A mouse event's point in the game's logical coordinates. */
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

/** Apply one effect a hotspot's action returned. */
function applyEffect(effect) {
  switch (effect.type) {
    case 'say':
      state.dialogue = { speaker: effect.speaker, text: effect.text };
      showDialogue(effect.speaker, effect.text);
      break;
    case 'item':
      renderInventory(state, selectItem);
      break;
    case 'use':
      removeItem(state, effect.id);
      renderInventory(state, selectItem);
      break;
    case 'sound':
      playSound(effect.name);
      break;
    case 'win': {
      state.flags.won = true;
      winShownAt = performance.now() + 1800;
      renderObjective(state);
      break;
    }
    default:
      break;
  }
  renderObjective(state);
}

/** Wren has arrived where she was walking to: use what she came for. */
function arrive() {
  const id = state.pendingAction;
  state.pendingAction = null;
  if (id === null) return;
  for (const effect of actOnHotspot(state, id)) applyEffect(effect);
}

/** Walk to a hotspot, then use it when she gets there. */
function goToHotspot(spot) {
  state.wren.targetX = spot.approachX;
  state.pendingAction = spot.id;
}

/** Click an inventory item: hold it, or put it back down. */
function selectItem(id) {
  ensureAudio();
  state.selected = state.selected === id ? null : id;
  playSound('click');
  renderInventory(state, selectItem);
}

/** The dialogue box's rectangle, in the game's logical coordinates. */
function dialogueRect() {
  const box = document.getElementById('dialogue').getBoundingClientRect();
  const rect = canvas.getBoundingClientRect();
  return {
    x0: ((box.left - rect.left) / rect.width) * STAGE_WIDTH,
    x1: ((box.right - rect.left) / rect.width) * STAGE_WIDTH,
    y0: ((box.top - rect.top) / rect.height) * STAGE_HEIGHT,
    y1: ((box.bottom - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

function onCanvasClick(event) {
  ensureAudio();
  state.clicks += 1;
  const point = toLogical(event);
  // A click on the dialogue box dismisses the line and goes no further, so a
  // hotspot behind the box is never triggered by accident. A click elsewhere
  // only finishes a line that is still typing, then carries on: the game
  // never eats a click while Wren has something to say.
  if (state.dialogue !== null) {
    const box = dialogueRect();
    const onBox = point.x >= box.x0 && point.x <= box.x1 && point.y >= box.y0 && point.y <= box.y1;
    if (onBox) {
      advanceDialogue(state);
      return;
    }
    if (dialogueTyping()) advanceDialogue(state);
  }
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    playSound('click');
    goToHotspot(spot);
    return;
  }
  if (point.y > GROUND_Y - 40) {
    state.pendingAction = null;
    state.wren.targetX = Math.max(60, Math.min(STAGE_WIDTH - 60, point.x));
    playSound('click');
    return;
  }
  toast('Wren can only walk the path — the rocks are too steep to climb.');
}

function onCanvasMove(event) {
  const point = toLogical(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    hoveredId = spot.id;
    canvas.style.cursor = 'pointer';
    showTooltip(spot.label, spot.hint, point.x, point.y);
  } else {
    hoveredId = null;
    canvas.style.cursor = 'default';
    hideTooltip();
  }
}

function onKeyDown(event) {
  if (event.key === 'Enter' || event.key === ' ') {
    const spot = nearestHotspot(state);
    if (spot) {
      ensureAudio();
      goToHotspot(spot);
      event.preventDefault();
    }
  }
  if (event.key === 'Escape') {
    state.selected = null;
    renderInventory(state, selectItem);
  }
  if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute();
    toast(muted ? 'Sound off.' : 'Sound on.');
  }
}

function onPlayAgain() {
  const fresh = createState();
  fresh.startedAtMs = performance.now();
  Object.assign(state, fresh);
  state.dialogue = null;
  hideDialogue();
  hideWin();
  renderInventory(state, selectItem);
  renderObjective(state);
  const line = stageOpening();
  state.dialogue = line;
  showDialogue(line.speaker, line.text);
}

let lastTime = performance.now();

/** One frame: advance the walk, the beam and the clock, then paint. */
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;
  if (state.flags.lampLit) state.beamAngle += dt * 0.25;
  if (stepWren(state.wren, dt)) arrive();
  if (state.flags.won && winShownAt !== 0 && now >= winShownAt) {
    winShownAt = 0;
    showWin(state);
  }
  drawScene(ctx, state, hoveredId);
  requestAnimationFrame(frame);
}

function start() {
  fitStage();
  window.addEventListener('resize', fitStage);
  canvas.addEventListener('click', onCanvasClick);
  canvas.addEventListener('mousemove', onCanvasMove);
  canvas.addEventListener('mouseleave', () => {
    hoveredId = null;
    hideTooltip();
  });
  document.getElementById('play-again').addEventListener('click', onPlayAgain);
  document.getElementById('mute').addEventListener('click', (event) => {
    ensureAudio();
    const muted = toggleMute();
    event.currentTarget.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
  });
  document.addEventListener('keydown', onKeyDown);

  // A ?shot= name stages a screenshot scene; otherwise the game opens cold.
  const shot = new URLSearchParams(window.location.search).get('shot');
  const line = shot ? stageShot(shot, state) : stageOpening();
  state.dialogue = line;
  showDialogue(line.speaker, line.text, Boolean(shot));
  renderInventory(state, selectItem);
  renderObjective(state);
  requestAnimationFrame(frame);
}

// For play-testing and screenshots: the live state, the hotspots and a way to
// click one by id without moving the mouse.
window.__game = {
  state,
  hotspots: HOTSPOTS,
  clickHotspot(id) {
    const spot = HOTSPOTS.find((item) => item.id === id);
    if (!spot) return false;
    state.wren.x = spot.approachX;
    state.wren.targetX = null;
    state.pendingAction = null;
    for (const effect of actOnHotspot(state, id)) applyEffect(effect);
    return true;
  },
};

start();
