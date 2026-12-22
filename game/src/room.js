// The shell of the room: painted steel wall, the storm outside the window, the floor,
// the desk the work sits on and the frame of the door out. Everything you can touch
// is drawn in props.js on top of this.
import { PAL, glow, stencil } from './palette.js';

export const ROOM = {
  floorY: 396,
  window: { x: 40, y: 58, w: 214, h: 172 },
  fusePanel: { x: 300, y: 66, w: 116, h: 118 },
  chart: { x: 700, y: 30, w: 182, h: 200 },
  door: { x: 1006, y: 56, w: 228, h: 340 },
  desk: { x: 330, y: 296, w: 520, h: 136 },
};

export function drawRoom(ctx, state) {
  const lit = state.power;

  // Wall: riveted panels, darker away from the desk lamp.
  const wall = ctx.createLinearGradient(0, 0, 0, ROOM.floorY);
  wall.addColorStop(0, lit ? PAL.wallLit : PAL.wall);
  wall.addColorStop(1, PAL.wallShade);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, ROOM.floorY);

  ctx.strokeStyle = 'rgba(0,0,0,0.30)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ROOM.floorY);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 24; x < 1280; x += 96) {
    for (let y = 24; y < ROOM.floorY; y += 96) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawWindow(ctx, state);
  drawFloor(ctx, state);
  drawDesk(ctx, state);
  drawDoorFrame(ctx, state);
  drawLamp(ctx, state);

  if (lit) {
    glow(ctx, 470, 250, 330, 'rgba(255, 190, 110, 0.16)');
  }
}

/** The conduit that runs the supply along the wall, and the desk lamp over the bench. */
function drawLamp(ctx, state) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 128, 130, 0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(1280, 26);
  ctx.stroke();

  const lx = 470;
  ctx.strokeStyle = 'rgba(120, 128, 130, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, 26);
  ctx.lineTo(lx, 92);
  ctx.stroke();

  if (state.power) {
    ctx.fillStyle = 'rgba(255, 200, 120, 0.22)';
    ctx.beginPath();
    ctx.moveTo(lx - 26, 118);
    ctx.lineTo(lx + 26, 118);
    ctx.lineTo(lx + 150, 300);
    ctx.lineTo(lx - 150, 300);
    ctx.closePath();
    ctx.fill();
    glow(ctx, lx, 108, 120, 'rgba(255, 200, 120, 0.55)');
  }
  ctx.fillStyle = state.power ? '#3c3327' : '#26282a';
  ctx.beginPath();
  ctx.moveTo(lx - 34, 118);
  ctx.lineTo(lx + 34, 118);
  ctx.lineTo(lx + 18, 92);
  ctx.lineTo(lx - 18, 92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 130, 110, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** The window onto the channel: rain on the glass, the sea beyond, the odd flash. */
function drawWindow(ctx, state) {
  const w = ROOM.window;
  ctx.save();
  const sea = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sea.addColorStop(0, '#0d1822');
  sea.addColorStop(1, '#070d13');
  ctx.fillStyle = sea;
  ctx.fillRect(w.x, w.y, w.w, w.h);

  ctx.fillStyle = 'rgba(120,160,180,0.10)';
  ctx.fillRect(w.x, w.y + w.h - 34, w.w, 34);

  // Rain: fixed streaks, so the same frame is drawn every time.
  ctx.strokeStyle = 'rgba(190,220,235,0.30)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const rx = w.x + ((i * 37) % w.w);
    const ry = w.y + ((i * 53) % w.h);
    const len = 10 + ((i * 13) % 18);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + len);
    ctx.stroke();
  }

  if (state.flash > 0) {
    ctx.fillStyle = `rgba(210,230,255,${0.35 * state.flash})`;
    ctx.fillRect(w.x, w.y, w.w, w.h);
  }

  ctx.strokeStyle = PAL.steelDark;
  ctx.lineWidth = 8;
  ctx.strokeRect(w.x, w.y, w.w, w.h);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2, w.y);
  ctx.lineTo(w.x + w.w / 2, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h / 2);
  ctx.lineTo(w.x + w.w, w.y + w.h / 2);
  ctx.stroke();
  ctx.restore();
}

function drawFloor(ctx, state) {
  const f = ctx.createLinearGradient(0, ROOM.floorY, 0, 480);
  f.addColorStop(0, state.power ? PAL.floorLit : PAL.floor);
  f.addColorStop(1, '#0a0806');
  ctx.fillStyle = f;
  ctx.fillRect(0, ROOM.floorY, 1280, 480 - ROOM.floorY);
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  for (let y = ROOM.floorY + 22; y < 480; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
}

/** The desk: a slab of scarred oak with a steel drawer front under it. */
function drawDesk(ctx, state) {
  const d = ROOM.desk;
  ctx.save();
  ctx.fillStyle = state.power ? '#5a4128' : '#3a2c1c';
  ctx.fillRect(d.x, d.y, d.w, 20);
  ctx.fillStyle = state.power ? '#3f2c1a' : '#2a2015';
  ctx.fillRect(d.x + 10, d.y + 20, d.w - 20, d.h - 20);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(d.x, d.y, d.w, 20);
  ctx.restore();
}

/** The door out: a steel slab in a frame, with the corridor light behind it. */
function drawDoorFrame(ctx, state) {
  const d = ROOM.door;
  ctx.save();
  ctx.fillStyle = PAL.steelDark;
  ctx.fillRect(d.x - 10, d.y - 10, d.w + 20, d.h + 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(d.x - 10, d.y - 10, d.w + 20, d.h + 10);
  if (state.doorOpen) {
    const open = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
    open.addColorStop(0, 'rgba(255, 236, 200, 0.95)');
    open.addColorStop(1, 'rgba(255, 210, 150, 0.75)');
    ctx.fillStyle = open;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    glow(ctx, d.x + d.w / 2, d.y + 120, 260, 'rgba(255, 220, 170, 0.30)');
    stencil(ctx, 'the corridor', d.x + 40, d.y + 40, 13, 'rgba(60,40,20,0.75)');
  } else {
    ctx.fillStyle = state.power ? PAL.steel : '#33383c';
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let y = d.y + 40; y < d.y + d.h - 20; y += 44) {
      ctx.beginPath();
      ctx.moveTo(d.x + 16, y);
      ctx.lineTo(d.x + d.w - 16, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(d.x + d.w / 2 - 3, d.y, 6, d.h);
  }
  ctx.restore();
}
