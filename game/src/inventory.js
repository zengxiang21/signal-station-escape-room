// What you are carrying, drawn as a pocket list in the corner of the room, and the
// slots that let the mouse hover a carried thing for its note.
import { ITEMS } from './state.js';
import { PAL, stencil, mono } from './palette.js';

const PANEL = { x: 16, y: 306, w: 274, h: 158 };

/** Where each carried item sits in the list, so a hover can find it. */
export const ITEM_SLOTS = {
  fuse: { x: 34, y: 366 },
  card: { x: 34, y: 388 },
  key: { x: 34, y: 410 },
  ledger: { x: 34, y: 432 },
};

export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 14, 0.80)';
  ctx.strokeStyle = 'rgba(180, 190, 195, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  ctx.fill();
  ctx.stroke();

  stencil(ctx, 'POCKETS', PANEL.x + 16, PANEL.y + 20, 12, PAL.textDim);
  ctx.strokeStyle = 'rgba(180, 190, 195, 0.16)';
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 16, PANEL.y + 34);
  ctx.lineTo(PANEL.x + PANEL.w - 16, PANEL.y + 34);
  ctx.stroke();

  if (state.inventory.length === 0) {
    mono(ctx, 'nothing in your pockets', PANEL.x + 16, PANEL.y + 58, 12, 'rgba(160,170,175,0.45)');
  } else {
    state.inventory.forEach((id, i) => {
      const y = PANEL.y + 56 + i * 22;
      ctx.fillStyle = PAL.brass;
      ctx.beginPath();
      ctx.arc(PANEL.x + 22, y, 3, 0, Math.PI * 2);
      ctx.fill();
      mono(ctx, ITEMS[id].name, PANEL.x + 34, y, 13, PAL.text);
    });
  }

  if (state.hoverItem) {
    mono(ctx, ITEMS[state.hoverItem].note, PANEL.x + 16, PANEL.y + PANEL.h - 14, 12, PAL.lamp);
  }
  ctx.restore();
}
