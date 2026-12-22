// The Tidewater Signal Station: a one-room escape game that runs in a desktop browser
// from its own files. This file wires the room together: the canvas, the frame loop,
// the mouse, and the frames the maker photographs.
import { createState } from './state.js';
import { drawRoom } from './room.js';
import {
  drawRadio,
  drawChart,
  drawChartCloseUp,
  drawFusePanel,
  drawDrawer,
  drawLedger,
  drawMug,
  drawKeypad,
  drawKeyhole,
  drawClock,
} from './props.js';
import { drawInventory } from './inventory.js';
import { drawMessage, drawTitle, drawEnding } from './hud.js';
import { clickHotspot, pressKey } from './puzzles.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const state = createState();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

let last = performance.now();
let sinceInteraction = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.started && !state.solved) state.elapsed += dt;
  if (state.error > 0) state.error = Math.max(0, state.error - dt * 2);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 3);
  sinceInteraction += dt;
  render();
  requestAnimationFrame(frame);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoom(ctx, state);
  drawChart(ctx, state);
  drawClock(ctx, state);
  drawFusePanel(ctx, state);
  drawRadio(ctx, state);
  drawDrawer(ctx, state);
  drawLedger(ctx, state);
  drawMug(ctx, state);
  if (!state.doorOpen) drawKeypad(ctx, state);
  drawKeyhole(ctx, state);
  drawInventory(ctx, state);
  drawMessage(ctx, state);
  if (state.zoom === 'chart') drawChartCloseUp(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  if (state.solved) drawEnding(ctx, state);
}

/** A nudge, once the room has been quiet long enough. */
function maybeHint() {
  if (sinceInteraction < 45 || state.hint) return;
  if (!state.power) state.hint = 'Hint: the supply panel is dead. One of its holders is empty.';
  else if (!state.tuned) state.hint = 'Hint: the chart on the wall says which frequency the relay answers on.';
  else if (!state.codeSolved) state.hint = 'Hint: the radio read the station code out. Four digits.';
  else state.hint = 'Hint: the door has a keyhole as well as a keypad.';
}

attachInput(canvas, state, {
  onStart() {
    state.message = 'Cold, and the sea is loud tonight. Work out what this room wants.';
    sinceInteraction = 0;
  },
  onHotspot(spot) {
    clickHotspot(state, spot);
    sinceInteraction = 0;
    state.hint = '';
  },
  onKeypad(label) {
    pressKey(state, label);
    sinceInteraction = 0;
    state.hint = '';
  },
});

// The keypad can be worked from the keyboard too: digits, Enter to enter the code,
// Backspace (or C) to wipe it.
window.addEventListener('keydown', (event) => {
  if (!state.started || state.zoom) return;
  const key = event.key;
  if (/^[0-9]$/.test(key)) {
    pressKey(state, key);
    event.preventDefault();
  } else if (key === 'Enter') {
    pressKey(state, 'OK');
    event.preventDefault();
  } else if (key === 'Backspace' || key === 'c' || key === 'C') {
    pressKey(state, 'C');
    event.preventDefault();
  } else {
    return;
  }
  sinceInteraction = 0;
  state.hint = '';
});

setInterval(maybeHint, 1000);
requestAnimationFrame(frame);
