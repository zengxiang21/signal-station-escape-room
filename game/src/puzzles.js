// The logic of the room: what each lock answers, what each clue gives up, and the
// order the night watch left them in.
import { addItem, hasItem, dialFrequency, DIAL_TARGET, STATION_CODE } from './state.js';
import { DIAL_CENTER, keyButtonRect } from './props.js';

export function clickHotspot(state, spot) {
  switch (spot.id) {
    case 'chart':
      return clickChart(state);
    case 'fusePanel':
      return clickFusePanel(state);
    case 'drawer':
      return clickDrawer(state);
    case 'logbook':
      return clickLedger(state);
    case 'dial':
      return turnDial(state, spot);
    case 'radio':
      return lookRadio(state);
    case 'mug':
      state.message = 'Cold coffee, three days old. The night watch kept it going.';
      return true;
    case 'keypad':
      return true;
    case 'keyhole':
      return turnKey(state);
    default:
      return false;
  }
}

/** The chart on the wall, and the pencil note in its margin. */
function clickChart(state) {
  if (state.zoom === 'chart') {
    state.zoom = null;
    return true;
  }
  state.zoom = 'chart';
  if (!hasItem(state, 'card')) {
    addItem(state, 'card');
    state.hasCard = true;
    state.message = 'Torn from the tide chart: RELAY CHECK - 425 kHz. The relay answers on that frequency.';
  } else {
    state.message = 'TIDE TABLE - CHANNEL NINE. The margin note says 425 kHz.';
  }
  return true;
}

/** The supply panel: without a fuse in it, the room is dead. */
function clickFusePanel(state) {
  if (state.power) {
    state.message = 'The supply is live. The lamp hums, the radio warms up.';
    return true;
  }
  if (!hasItem(state, 'fuse')) {
    state.message = 'One holder is empty. Nothing in this room will draw power until it holds a fuse.';
    return true;
  }
  state.fuseInstalled = true;
  state.power = true;
  state.message = 'The fuse seats with a click. The room comes up: lamp, radio, the lot.';
  return true;
}

/** The desk drawer, and the fuse in it. */
function clickDrawer(state) {
  state.drawerOpen = !state.drawerOpen;
  if (state.drawerOpen && !hasItem(state, 'fuse')) {
    addItem(state, 'fuse');
    state.hasFuse = true;
    state.message = 'Under the odds and ends: a glass fuse, 2 amp, wrapped in a handkerchief.';
  } else if (state.drawerOpen) {
    state.message = 'The drawer, open. Nothing else in it but dust and a dead bulb.';
  } else {
    state.message = 'You push the drawer shut.';
  }
  return true;
}

/** The duty ledger, with the brass key folded into its spine. */
function clickLedger(state) {
  if (!hasItem(state, 'key')) {
    addItem(state, 'key');
    state.hasKey = true;
    state.message = 'A short brass key was folded into the spine of the ledger.';
  } else {
    state.message = 'WATCH LOG - nights of nothing much, in a careful hand.';
  }
  return true;
}

/** The tuning dial: turn it up and down, one detent at a time. */
function turnDial(state, spot) {
  if (!state.power) {
    state.message = 'The dial turns freely, but there is no supply behind it.';
    return true;
  }
  const right = spot.mx >= DIAL_CENTER.x;
  state.dialIndex = Math.max(0, Math.min(11, state.dialIndex + (right ? 1 : -1)));
  if (dialFrequency(state) === DIAL_TARGET) {
    state.tuned = true;
    state.message = 'A voice through the static: "TIDEWATER RELAY. STATION CODE SEVEN, TWO, ONE, FOUR."';
  } else {
    state.message = `${dialFrequency(state)} kHz. Only noise and the sea.`;
  }
  return true;
}

function lookRadio(state) {
  if (!state.power) {
    state.message = 'A valve radio, cold. The tuning dial waits for power.';
    return true;
  }
  state.message = state.tuned
    ? 'The relay is still talking: code seven two one four.'
    : 'The dial is set to ' + dialFrequency(state) + ' kHz. The chart says 425.';
  return true;
}

/** A keypad digit, the clear key, or the enter key. */
export function pressKey(state, label) {
  if (state.codeSolved) {
    state.message = 'The keypad has already answered. The door wants the key.';
    return true;
  }
  if (label === 'C') {
    state.code = '';
    state.codeEndsWith = '';
    state.message = 'You wipe the keypad clean.';
    return true;
  }
  if (label === 'OK') {
    if (state.code === STATION_CODE) {
      state.codeSolved = true;
      state.message = 'The keypad takes the code. A bolt shifts inside the door, and the keyhole waits.';
    } else {
      state.error = 1;
      state.message = 'The keypad hums and refuses it.';
      state.code = '';
      state.codeEndsWith = '';
    }
    return true;
  }
  if (state.code.length >= 4) {
    state.message = 'Four digits are all it takes. Wipe it with C.';
    return true;
  }
  state.code += label;
  state.codeEndsWith = label;
  state.message = 'You press ' + label + '.';
  return true;
}

/** The keyhole: the last lock, and the last thing you have to find. */
function turnKey(state) {
  if (!state.codeSolved) {
    state.message = 'The key turns, but the bolt on the other side is still held.';
    return true;
  }
  if (!hasItem(state, 'key')) {
    state.message = 'Nothing in your pockets fits this keyhole.';
    return true;
  }
  state.doorOpen = true;
  state.solved = true;
  state.message = 'The brass key turns and the door swings out onto the corridor. You are out.';
  return true;
}

/** Which keypad button a click landed on, if any. */
export function keypadLabelAt(state, mx, my) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const b = keyButtonRect(r, c);
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        return [
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
          ['C', '0', 'OK'],
        ][r][c];
      }
    }
  }
  return null;
}
