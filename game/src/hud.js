// The talking part of the room: the message line under the picture, the hint that
// arrives when the night has gone on too long, and the end card.
import { PAL, mono, stencil } from './palette.js';

const MESSAGE_BOX = { x: 320, y: 432, w: 690, h: 34 };

export function drawMessage(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 11, 0.72)';
  ctx.fillRect(MESSAGE_BOX.x, MESSAGE_BOX.y, MESSAGE_BOX.w, MESSAGE_BOX.h);
  ctx.strokeStyle = 'rgba(180, 190, 195, 0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(MESSAGE_BOX.x, MESSAGE_BOX.y, MESSAGE_BOX.w, MESSAGE_BOX.h);
  mono(ctx, state.message, MESSAGE_BOX.x + 14, MESSAGE_BOX.y + 17, 13, PAL.text);
  if (state.hint) {
    mono(ctx, state.hint, MESSAGE_BOX.x + 14, MESSAGE_BOX.y + 48, 12, PAL.lamp);
  }
  ctx.restore();
}

/** The title card, over a dark room, before the first click. */
export function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 7, 9, 0.72)';
  ctx.fillRect(0, 0, 1280, 480);
  stencil(ctx, 'TIDEWATER SIGNAL STATION', 640, 190, 28, PAL.lamp);
  mono(ctx, 'Night watch, channel nine. The relay is dead and the door is locked.', 640, 234, 14, PAL.text, 'center');
  mono(ctx, 'Click the room to begin.', 640, 268, 13, PAL.textDim, 'center');
  ctx.restore();
}

/** The end card, once the door is open. */
export function drawEnding(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 8, 10, 0.45)';
  ctx.fillRect(0, 0, 1280, 480);
  ctx.fillStyle = 'rgba(6, 9, 11, 0.88)';
  ctx.fillRect(430, 130, 420, 150);
  ctx.strokeStyle = 'rgba(255, 207, 135, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(430, 130, 420, 150);
  stencil(ctx, 'OUT', 640, 168, 34, PAL.lamp);
  mono(ctx, 'You leave the relay station with the code still ringing in your head.', 640, 208, 13, PAL.text, 'center');
  mono(ctx, `Time on watch: ${Math.round(state.elapsed)}s   Things found: ${state.inventory.length}`, 640, 238, 12, PAL.textDim, 'center');
  ctx.restore();
}
