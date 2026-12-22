// The frames the maker photographs. Each one sets the room up in a state worth
// looking at, so a screenshot is a picture of the game rather than of a blank canvas.
import { addItem } from './state.js';

export const SHOTS = ['room', 'chart', 'radio', 'escape'];

export function applyShot(state, name) {
  state.started = true;
  state.shot = name;

  if (name === 'room') {
    state.power = true;
    state.fuseInstalled = true;
    state.hasFuse = true;
    state.hasCard = true;
    state.hasKey = true;
    state.tuned = true;
    state.dialIndex = 3; // 425 kHz
    addItem(state, 'fuse');
    addItem(state, 'card');
    addItem(state, 'key');
    state.message = 'The relay answers on 425 kHz and the code is on the air. The door still wants its key.';
    return;
  }

  if (name === 'chart') {
    state.power = true;
    state.fuseInstalled = true;
    state.hasFuse = true;
    addItem(state, 'fuse');
    addItem(state, 'card');
    state.zoom = 'chart';
    state.message = 'TIDE TABLE - CHANNEL NINE. The pencil note in the margin says 425 kHz.';
    return;
  }

  if (name === 'radio') {
    state.power = true;
    state.fuseInstalled = true;
    state.hasFuse = true;
    state.hasCard = true;
    state.hasKey = true;
    state.tuned = true;
    state.dialIndex = 3; // 425 kHz
    state.code = '721';
    state.codeEndsWith = '1';
    addItem(state, 'fuse');
    addItem(state, 'card');
    addItem(state, 'key');
    state.message = 'A voice through the static: "STATION CODE SEVEN, TWO, ONE, FOUR."';
    return;
  }

  if (name === 'escape') {
    state.power = true;
    state.fuseInstalled = true;
    state.tuned = true;
    state.dialIndex = 3;
    state.codeSolved = true;
    state.code = '7214';
    state.hasFuse = true;
    state.hasCard = true;
    state.hasKey = true;
    state.doorOpen = true;
    state.solved = true;
    state.elapsed = 214;
    addItem(state, 'fuse');
    addItem(state, 'card');
    addItem(state, 'key');
    addItem(state, 'ledger');
    state.message = 'The brass key turns and the door swings out onto the corridor. You are out.';
  }
}
