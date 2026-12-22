// A walk through the room's logic, without a browser: click the same things a player
// would and check that the night watch's chain of answers still holds.
import { createState } from './game/src/state.js';
import { clickHotspot, pressKey, keypadLabelAt } from './game/src/puzzles.js';
import { DIAL_CENTER } from './game/src/props.js';

const state = createState();
state.started = true;

function click(id, mx = 0, my = 0) {
  clickHotspot(state, { id, mx, my });
}

click('drawer');
if (!state.hasFuse) throw new Error('the drawer gave nothing');
click('fusePanel');
if (!state.power) throw new Error('the fuse did not bring the room up');
click('chart');
if (!state.hasCard) throw new Error('the chart gave no frequency');
for (let i = 0; i < 3; i++) click('dial', DIAL_CENTER.x + 10, DIAL_CENTER.y);
if (!state.tuned) throw new Error('the dial did not find 425 kHz');
for (const d of ['7', '2', '1', '4']) pressKey(state, d);
pressKey(state, 'OK');
if (!state.codeSolved) throw new Error('the keypad refused the code');
click('logbook');
if (!state.hasKey) throw new Error('the ledger held no key');
click('keyhole');
if (!state.solved || !state.doorOpen) throw new Error('the door did not open');

if (keypadLabelAt(state, 1050, 150) === null) throw new Error('the keypad cannot be read');
console.log('the chain holds: fuse -> power -> 425 kHz -> code 7214 -> key -> out');
console.log('inventory:', state.inventory.join(', '));
