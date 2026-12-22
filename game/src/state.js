// Everything the station remembers: what is broken, what you hold, what each lock
// has answered. One plain object, so a screenshot can set it up exactly.

export const ITEMS = {
  fuse: { name: 'Glass fuse, 2 amp', note: 'A glass cartridge fuse, 2 amp.' },
  card: { name: 'Tuning card', note: 'RELAY CHECK - 425 kHz.' },
  key: { name: 'Brass key', note: 'A short brass key, oiled.' },
  ledger: { name: 'Duty ledger', note: 'The night-watch page, torn out.' },
};

export const DIAL_START = 350; // kHz at the first detent of the tuning dial
export const DIAL_STEP = 25; // kHz per detent
export const DIAL_TARGET = 425; // the relay's own frequency

/** The station code, read out of the radio only once it is tuned. */
export const STATION_CODE = '7214';

export function createState() {
  return {
    started: false,
    solved: false,
    elapsed: 0,
    power: false,
    fuseInstalled: false,
    drawerOpen: false,
    codeEndsWith: '',
    hasFuse: false,
    hasCard: false,
    hasKey: false,
    dialIndex: 0, // detents turned from the first
    tuned: false,
    code: '',
    codeSolved: false,
    doorOpen: false,
    zoom: null, // 'chart' while a close-up is open
    inventory: [],
    message: 'The relay hums. Something in this room has to answer first.',
    hint: '',
    hintShown: false,
    error: 0,
    flash: 0,
    mouse: { x: -1, y: -1 },
    hover: null,
    hoverItem: null,
    shot: null,
  };
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** The frequency the radio is tuned to, in kHz. */
export function dialFrequency(state) {
  return DIAL_START + state.dialIndex * DIAL_STEP;
}
