// The one place every colour of the station comes from: cold sea night outside, warm
// lamp light inside, brass and rust for the things you can pick up.
export const PAL = {
  night: '#0a1016',
  wall: '#2b2f33',
  wallLit: '#3a3c38',
  wallShade: '#1d2024',
  floor: '#14100c',
  floorLit: '#241c14',
  steel: '#454b50',
  steelDark: '#2c3135',
  brass: '#b58b3d',
  brassDim: '#7d6029',
  paper: '#cfc3a4',
  paperShade: '#a2957a',
  ink: '#2a2318',
  lamp: '#ffcf87',
  green: '#7fdc9a',
  red: '#e2604f',
  text: '#d7dee1',
  textDim: '#8d979b',
};

/** A soft radial glow, used for lamps and for the door's light. */
export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A label in the station's own lettering: small, wide, slightly worn. */
export function stencil(ctx, text, x, y, size = 12, color = PAL.textDim) {
  ctx.save();
  ctx.font = `${size}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '2px';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Plain monospaced body text, used for notes and readouts. */
export function mono(ctx, text, x, y, size = 13, color = PAL.text, align = 'left') {
  ctx.save();
  ctx.font = `${size}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}
