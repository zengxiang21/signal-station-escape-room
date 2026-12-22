// The mouse: where it is, what it is over, and what a click does with that.
import { HOTSPOTS } from './props.js';
import { keypadLabelAt } from './puzzles.js';
import { ITEM_SLOTS } from './inventory.js';

/** The hotspot under a point, if any. */
export function hotspotAt(x, y) {
  for (const s of HOTSPOTS) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

/** The carried item under a point, if any. */
export function itemAt(state, x, y) {
  for (const id of state.inventory) {
    const slot = ITEM_SLOTS[id];
    if (!slot) continue;
    if (x >= slot.x - 12 && x <= slot.x + 220 && y >= slot.y - 11 && y <= slot.y + 11) return id;
  }
  return null;
}

/** Wire the canvas to the mouse and to the callbacks the room gives it. */
export function attachInput(canvas, state, api) {
  canvas.addEventListener('mousemove', (event) => {
    const r = canvas.getBoundingClientRect();
    const x = ((event.clientX - r.left) / r.width) * canvas.width;
    const y = ((event.clientY - r.top) / r.height) * canvas.height;
    state.mouse.x = x;
    state.mouse.y = y;
    const spot = hotspotAt(x, y);
    state.hover = spot ? spot.id : null;
    state.hoverItem = itemAt(state, x, y);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
    state.hoverItem = null;
  });

  canvas.addEventListener('click', (event) => {
    const r = canvas.getBoundingClientRect();
    const x = ((event.clientX - r.left) / r.width) * canvas.width;
    const y = ((event.clientY - r.top) / r.height) * canvas.height;
    state.mouse.x = x;
    state.mouse.y = y;
    if (!state.started) {
      state.started = true;
      api.onStart();
      return;
    }
    if (state.zoom) {
      state.zoom = null;
      return;
    }
    const label = keypadLabelAt(state, x, y);
    if (label) {
      api.onKeypad(label);
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      spot.mx = x;
      spot.my = y;
      api.onHotspot(spot);
    }
  });
}
