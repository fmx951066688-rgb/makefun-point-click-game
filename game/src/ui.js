// The Gull Rock Light — the DOM around the canvas: the title bar, the dialogue
// box, the inventory strip, the hover tooltip and the win panel. The canvas paints
// the world; this file talks to the player.

import { ITEMS } from './config.js';

const $ = (id) => document.getElementById(id);

let typeTimer = 0;

/** The dialogue box types its line out, a few letters at a time. */
export function showDialogue(speaker, text, instant = false) {
  const box = $('dialogue');
  const name = $('dialogue-speaker');
  const body = $('dialogue-text');
  box.classList.remove('hidden');
  name.textContent = speaker;
  window.clearInterval(typeTimer);
  body.dataset.full = text;
  if (instant) {
    body.textContent = text;
    return;
  }
  body.textContent = '';
  let shown = 0;
  typeTimer = window.setInterval(() => {
    shown += 3;
    body.textContent = text.slice(0, shown);
    if (shown >= text.length) window.clearInterval(typeTimer);
  }, 18);
}

/** Whether the dialogue line is still typing out. */
export function dialogueTyping() {
  const body = $('dialogue-text');
  const full = body.dataset.full ?? '';
  return full !== '' && body.textContent.length < full.length;
}

/** Finish the line at once, or hide the box when it is already whole. */
export function advanceDialogue(state) {
  const body = $('dialogue-text');
  const line = state.dialogue;
  if (!line) return;
  if (body.textContent.length < line.text.length) {
    window.clearInterval(typeTimer);
    body.textContent = line.text;
    return;
  }
  state.dialogue = null;
  $('dialogue').classList.add('hidden');
}

/** Hide the dialogue box. */
export function hideDialogue() {
  window.clearInterval(typeTimer);
  $('dialogue').classList.add('hidden');
}

/** Rebuild the inventory strip from the state's items. */
export function renderInventory(state, onSelect) {
  const strip = $('inventory');
  strip.innerHTML = '';
  const slots = 3;
  for (let i = 0; i < slots; i += 1) {
    const item = state.inventory[i];
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.type = 'button';
    if (item) {
      const def = ITEMS[item];
      slot.innerHTML = def.svg;
      slot.title = `${def.name} — ${def.blurb} (click to hold it, click again to put it down)`;
      slot.setAttribute('aria-label', `${def.name}: ${def.blurb}`);
      if (state.selected === item) slot.classList.add('selected');
      slot.addEventListener('click', () => onSelect(item));
    } else {
      slot.classList.add('empty');
      slot.setAttribute('aria-label', 'Empty inventory slot');
      slot.disabled = true;
    }
    strip.appendChild(slot);
  }
  const hint = $('inventory-hint');
  hint.textContent =
    state.selected !== null
      ? `${ITEMS[state.selected].name} in hand — click something to use it on.`
      : 'Click an object to hold it, then click where it belongs.';
}

/** A one-line toast above the inventory, for small asides. */
export function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => el.classList.add('hidden'), 2600);
}

/** The hover label that follows the mouse over a hotspot. */
export function showTooltip(label, hint, x, y) {
  const tip = $('tooltip');
  tip.innerHTML = `<strong>${label}</strong><span>${hint}</span>`;
  tip.classList.remove('hidden');
  tip.style.left = `${Math.min(x + 16, 1120)}px`;
  tip.style.top = `${Math.max(y - 52, 8)}px`;
}

export function hideTooltip() {
  $('tooltip').classList.add('hidden');
}

/** The win panel, with the night's tally. */
export function showWin(state) {
  const seconds = Math.max(1, Math.round((performance.now() - state.startedAtMs) / 1000));
  $('win-time').textContent = `${seconds}s`;
  $('win-clicks').textContent = `${state.clicks}`;
  $('win-panel').classList.remove('hidden');
}

export function hideWin() {
  $('win-panel').classList.add('hidden');
}

/** The objective line under the title, which changes as the story moves. */
export function renderObjective(state) {
  const f = state.flags;
  let text = 'The lamp is dark, and the Meridian comes tonight.';
  if (f.lampLit) text = 'The light is lit — Gull Rock shines again!';
  else if (f.oilPoured && f.crankAttached) text = 'Oil in, crank wound — light the great lamp!';
  else if (f.oilPoured) text = 'Oil poured. The lens still needs its crank.';
  else if (f.hasCrank) text = 'Crank in hand. Now fill the oil can at the barrel.';
  else if (f.doorUnlocked) text = 'The door stands open. Take the crank handle.';
  else if (f.hasKey) text = 'Brass key in hand. Unlock the lamp-room door.';
  else if (f.metBrine) text = 'Brine says the key is in the supply crate.';
  $('objective').textContent = text;
}
