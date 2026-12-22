// Every thing in the room you can look at or touch, drawn here: the valve radio with
// its tuning dial and readout, the tide chart on the wall, the fuse panel, the desk
// drawer, the duty ledger, the door keypad and the door's keyhole.
import { PAL, glow, stencil, mono } from './palette.js';
import { ROOM } from './room.js';
import { ITEMS, dialFrequency, DIAL_TARGET } from './state.js';

/** Where each touchable thing sits, so a click can find it. */
export const HOTSPOTS = [
  { id: 'chart', x: ROOM.chart.x, y: ROOM.chart.y, w: ROOM.chart.w, h: ROOM.chart.h },
  { id: 'fusePanel', x: ROOM.fusePanel.x, y: ROOM.fusePanel.y, w: ROOM.fusePanel.w, h: ROOM.fusePanel.h },
  { id: 'drawer', x: 350, y: 352, w: 176, h: 60 },
  { id: 'logbook', x: 586, y: 232, w: 158, h: 64 },
  { id: 'radio', x: 356, y: 190, w: 210, h: 106 },
  { id: 'dial', x: 362, y: 208, w: 76, h: 76 },
  { id: 'mug', x: 806, y: 258, w: 44, h: 38 },
  { id: 'keypad', x: 1028, y: 136, w: 154, h: 168 },
  { id: 'keyhole', x: 1186, y: 314, w: 38, h: 38 },
];

export const DIAL_CENTER = { x: 400, y: 246, r: 34 };
export const KEYPAD = { x: 1030, y: 138, cell: 48, cols: 3, rows: 4 };
export const KEYHOLE = { x: 1205, y: 333 };

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', 'OK'],
];

/** The valve radio on the desk: a dial to turn, a readout that answers, a grille. */
export function drawRadio(ctx, state) {
  const x = 356;
  const y = 190;
  const w = 210;
  const h = 106;
  ctx.save();
  ctx.fillStyle = '#2b2119';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = state.power ? PAL.brassDim : 'rgba(120,110,95,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

  // Speaker grille.
  ctx.strokeStyle = 'rgba(190,180,160,0.18)';
  ctx.lineWidth = 1;
  for (let gx = x + 116; gx < x + w - 10; gx += 6) {
    ctx.beginPath();
    ctx.moveTo(gx, y + 16);
    ctx.lineTo(gx, y + h - 16);
    ctx.stroke();
  }
  for (let gy = y + 16; gy < y + h - 12; gy += 6) {
    ctx.beginPath();
    ctx.moveTo(x + 116, gy);
    ctx.lineTo(x + w - 10, gy);
    ctx.stroke();
  }

  drawDial(ctx, state);
  drawReadout(ctx, state);
  ctx.restore();
}

/** The tuning dial: turn it and the frequency moves. */
export function drawDial(ctx, state) {
  const { x, y, r } = DIAL_CENTER;
  ctx.save();
  ctx.fillStyle = state.power ? '#191512' : '#141414';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.hover === 'dial' ? PAL.lamp : PAL.brassDim;
  ctx.lineWidth = state.hover === 'dial' ? 3 : 2;
  ctx.stroke();

  // Detent marks around the rim.
  const marks = 12;
  for (let i = 0; i < marks; i++) {
    const a = -Math.PI * 1.25 + (i / (marks - 1)) * Math.PI * 1.5;
    const long = i % 3 === 0;
    ctx.strokeStyle = 'rgba(200,185,150,0.5)';
    ctx.lineWidth = long ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.lineTo(x + Math.cos(a) * (r - (long ? 13 : 8)), y + Math.sin(a) * (r - (long ? 13 : 8)));
    ctx.stroke();
  }

  // The pointer: where the dial is turned to.
  const t = state.dialIndex / 11;
  const a = -Math.PI * 1.25 + t * Math.PI * 1.5;
  ctx.strokeStyle = state.power ? PAL.lamp : '#5d5d5d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6));
  ctx.stroke();
  ctx.fillStyle = state.power ? '#3a3025' : '#202020';
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.brassDim;
  ctx.stroke();
  ctx.restore();
}

/** The readout window: a frequency, and once tuned, the station code. */
function drawReadout(ctx, state) {
  const x = 444;
  const y = 210;
  const w = 112;
  const h = 40;
  ctx.save();
  ctx.fillStyle = state.power ? '#0d1a12' : '#0a0c0b';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PAL.brassDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  if (state.power) {
    mono(ctx, `${dialFrequency(state)} kHz`, x + 8, y + 14, 13, PAL.green);
    if (state.tuned) {
      mono(ctx, 'CODE ' + '7 2 1 4', x + 8, y + 30, 12, PAL.lamp);
    } else {
      mono(ctx, 'carrier quiet', x + 8, y + 30, 11, 'rgba(120,160,140,0.6)');
    }
  } else {
    mono(ctx, 'no supply', x + 8, y + 20, 12, 'rgba(120,130,125,0.6)');
  }
  ctx.restore();
}

/** The tide chart pinned to the wall. The margin note is the clue, in plain sight. */
export function drawChart(ctx, state) {
  const c = ROOM.chart;
  ctx.save();
  ctx.fillStyle = PAL.paper;
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(c.x, c.y, c.w, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(c.x, c.y, c.w, c.h);

  mono(ctx, 'TIDE TABLE', c.x + 12, c.y + 24, 14, PAL.ink);
  mono(ctx, 'CHANNEL NINE - NOV', c.x + 12, c.y + 42, 9, PAL.paperShade);
  ctx.strokeStyle = 'rgba(42,35,24,0.5)';
  ctx.beginPath();
  ctx.moveTo(c.x + 12, c.y + 52);
  ctx.lineTo(c.x + c.w - 12, c.y + 52);
  ctx.stroke();

  const rows = [
    ['01', '02:10', '03:40'],
    ['02', '02:55', '04:20'],
    ['03', '03:35', '05:05'],
    ['04', '04:15', '05:45'],
    ['05', '04:50', '06:30'],
  ];
  mono(ctx, 'DAY   HIGH    LOW', c.x + 12, c.y + 68, 9, PAL.paperShade);
  rows.forEach((r, i) => {
    mono(ctx, r.join('    '), c.x + 12, c.y + 84 + i * 17, 10, PAL.ink);
  });

  // The margin note, pencilled small: the frequency the relay answers on.
  ctx.save();
  ctx.translate(c.x + c.w - 58, c.y + 156);
  ctx.rotate(-0.12);
  mono(ctx, 'RELAY CHECK', 0, 0, 9, 'rgba(42,35,24,0.75)');
  mono(ctx, '425 kHz', 0, 13, 12, 'rgba(30,40,60,0.9)');
  ctx.restore();

  if (state.hover === 'chart') {
    ctx.strokeStyle = PAL.lamp;
    ctx.lineWidth = 3;
    ctx.strokeRect(c.x - 2, c.y - 2, c.w + 4, c.h + 4);
  }
  ctx.restore();
}

/** The close-up of the chart, drawn over the room so the note can be read. */
export function drawChartCloseUp(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 6, 8, 0.88)';
  ctx.fillRect(0, 0, 1280, 480);
  const x = 300;
  const y = 40;
  const w = 680;
  const h = 400;
  ctx.fillStyle = PAL.paper;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  mono(ctx, 'TIDE TABLE', x + 40, y + 56, 26, PAL.ink);
  mono(ctx, 'CHANNEL NINE - NOVEMBER - NIGHT WATCH', x + 40, y + 86, 13, PAL.paperShade);
  ctx.strokeStyle = 'rgba(42,35,24,0.45)';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 108);
  ctx.lineTo(x + w - 40, y + 108);
  ctx.stroke();
  const rows = [
    ['01', '02:10', '03:40'],
    ['02', '02:55', '04:20'],
    ['03', '03:35', '05:05'],
    ['04', '04:15', '05:45'],
    ['05', '04:50', '06:30'],
  ];
  rows.forEach((r, i) => {
    mono(ctx, r[0], x + 40, y + 140 + i * 34, 18, PAL.ink);
    mono(ctx, r[1], x + 140, y + 140 + i * 34, 18, PAL.ink);
    mono(ctx, r[2], x + 260, y + 140 + i * 34, 18, PAL.ink);
  });
  mono(ctx, 'margin, pencil:', x + 40, y + 330, 14, PAL.paperShade);
  mono(ctx, 'RELAY CHECK', x + 200, y + 328, 20, 'rgba(42,35,24,0.8)');
  mono(ctx, '425 kHz', x + 200, y + 358, 26, 'rgba(30,40,60,0.95)');
  stencil(ctx, 'click anywhere to step back', 300, 462, 12, PAL.textDim);
  ctx.restore();
}

/** The fuse panel on the wall: four holders, one of them empty. */
export function drawFusePanel(ctx, state) {
  const p = ROOM.fusePanel;
  ctx.save();
  ctx.fillStyle = '#3a3128';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  stencil(ctx, 'SUPPLY', p.x + 12, p.y + 18, 11, PAL.textDim);
  for (let i = 0; i < 4; i++) {
    const hx = p.x + 16 + i * 24;
    const hy = p.y + 42;
    ctx.fillStyle = '#20211f';
    ctx.fillRect(hx, hy, 16, 44);
    ctx.strokeStyle = 'rgba(200,190,170,0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(hx, hy, 16, 44);
    if (i === 1 && state.fuseInstalled) {
      ctx.fillStyle = PAL.lamp;
      ctx.fillRect(hx + 4, hy + 6, 8, 32);
      glow(ctx, hx + 8, hy + 22, 22, 'rgba(255,200,120,0.45)');
    }
  }
  mono(ctx, state.power ? 'LIVE' : 'DEAD', p.x + p.w - 42, p.y + 18, 11, state.power ? PAL.green : PAL.red);
  if (state.hover === 'fusePanel') {
    ctx.strokeStyle = PAL.lamp;
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
  }
  ctx.restore();
}

/** The desk drawer, and what is inside it. */
export function drawDrawer(ctx, state) {
  const d = { x: 350, y: 352, w: 176, h: 60 };
  ctx.save();
  ctx.fillStyle = state.drawerOpen ? '#2a1d12' : '#4a3421';
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = PAL.brassDim;
  ctx.fillRect(d.x + d.w / 2 - 18, d.y + 24, 36, 8);
  if (state.drawerOpen) {
    if (state.hasFuse) {
      ctx.fillStyle = 'rgba(215,225,220,0.75)';
      ctx.fillRect(d.x + 40, d.y + 40, 44, 12);
      ctx.fillStyle = PAL.brass;
      ctx.fillRect(d.x + 40, d.y + 40, 8, 12);
      ctx.fillRect(d.x + 76, d.y + 40, 8, 12);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(d.x + 20, d.y + 12, d.w - 40, d.h - 24);
      mono(ctx, 'empty but for dust', d.x + 34, d.y + 30, 11, 'rgba(190,180,160,0.5)');
    }
  }
  if (state.hover === 'drawer') {
    ctx.strokeStyle = PAL.lamp;
    ctx.lineWidth = 3;
    ctx.strokeRect(d.x - 2, d.y - 2, d.w + 4, d.h + 4);
  }
  ctx.restore();
}

/** The duty ledger, open on the desk, with the brass key folded into its spine. */
export function drawLedger(ctx, state) {
  const l = { x: 586, y: 232, w: 158, h: 64 };
  ctx.save();
  ctx.fillStyle = PAL.paper;
  ctx.fillRect(l.x, l.y, l.w, l.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(l.x, l.y, l.w, l.h);
  ctx.strokeStyle = 'rgba(42,35,24,0.35)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(l.x + 10, l.y + 16 + i * 13);
    ctx.lineTo(l.x + l.w - 10, l.y + 16 + i * 13);
    ctx.stroke();
  }
  mono(ctx, 'WATCH LOG', l.x + 12, l.y + 10, 10, PAL.ink);
  if (state.hasKey) {
    ctx.fillStyle = PAL.brass;
    ctx.fillRect(l.x + l.w - 36, l.y + 4, 24, 5);
    ctx.beginPath();
    ctx.arc(l.x + l.w - 12, l.y + 6.5, 6, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (state.hover === 'logbook') {
    ctx.strokeStyle = PAL.lamp;
    ctx.lineWidth = 3;
    ctx.strokeRect(l.x - 2, l.y - 2, l.w + 4, l.h + 4);
  }
  ctx.restore();
}

/** A cold mug of coffee, because the night is long. */
export function drawMug(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#6b6257';
  ctx.fillRect(812, 266, 32, 30);
  ctx.strokeStyle = '#3f3931';
  ctx.lineWidth = 2;
  ctx.strokeRect(812, 266, 32, 30);
  ctx.strokeStyle = '#3f3931';
  ctx.beginPath();
  ctx.arc(848, 281, 9, -1.2, 1.2);
  ctx.stroke();
  if (state.hover === 'mug') {
    mono(ctx, 'cold', 818, 258, 11, PAL.textDim);
  }
  ctx.restore();
}

/** The keypad on the door, and what you have typed into it. */
export function drawKeypad(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#1d2226';
  ctx.fillRect(KEYPAD.x - 8, KEYPAD.y - 10, KEYPAD.cell * 3 + 16, KEYPAD.cell * 4 + 20);
  ctx.strokeStyle = state.hover === 'keypad' ? PAL.lamp : 'rgba(180,190,195,0.25)';
  ctx.lineWidth = state.hover === 'keypad' ? 2 : 1;
  ctx.strokeRect(KEYPAD.x - 8, KEYPAD.y - 10, KEYPAD.cell * 3 + 16, KEYPAD.cell * 4 + 20);

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const label = KEY_ROWS[r][c];
      const b = keyButtonRect(r, c);
      const pressed = label === 'OK' ? state.codeSolved : state.codeEndsWith === label;
      ctx.fillStyle = pressed ? 'rgba(255, 200, 130, 0.22)' : '#2b3136';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(200,210,215,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      mono(ctx, label, b.x + b.w / 2, b.y + b.h / 2, 16, pressed ? PAL.lamp : PAL.text, 'center');
    }
  }

  // The typed code, shown above the buttons.
  const shown = state.code.padEnd(4, '_');
  mono(ctx, shown.split('').join(' '), KEYPAD.x + 72, KEYPAD.y - 26, 20, state.codeSolved ? PAL.green : PAL.lamp, 'center');
  ctx.restore();
}

/** Where a keypad button sits, so a click can read its label. */
export function keyButtonRect(row, col) {
  return {
    x: KEYPAD.x + col * KEYPAD.cell,
    y: KEYPAD.y + row * KEYPAD.cell,
    w: KEYPAD.cell - 8,
    h: KEYPAD.cell - 8,
  };
}

/** The keyhole beside the keypad, and the key that fits it. */
export function drawKeyhole(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#33393e';
  ctx.beginPath();
  ctx.arc(KEYHOLE.x, KEYHOLE.y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.hover === 'keyhole' ? PAL.lamp : 'rgba(200,210,215,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#0a0c0d';
  ctx.beginPath();
  ctx.arc(KEYHOLE.x, KEYHOLE.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(KEYHOLE.x - 2, KEYHOLE.y, 4, 10);
  ctx.restore();
}

/** The station clock on the wall, stopped a little after three. */
export function drawClock(ctx, state) {
  const x = 934;
  const y = 108;
  const r = 36;
  ctx.save();
  ctx.fillStyle = '#2a2f33';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,190,160,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,190,160,0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6));
    ctx.lineTo(x + Math.cos(a) * (r - 11), y + Math.sin(a) * (r - 11));
    ctx.stroke();
  }
  // Hands: 03:40, the hour hand a little past three.
  const hand = (angle, len, width) => {
    ctx.strokeStyle = PAL.lamp;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  };
  hand((-Math.PI / 2) + (3 + 40 / 60) * (Math.PI / 6), r - 14, 3);
  hand((-Math.PI / 2) + (40 / 60) * (Math.PI / 3), r - 9, 2);
  ctx.restore();
}
