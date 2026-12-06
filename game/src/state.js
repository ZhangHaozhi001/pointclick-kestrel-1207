/* Kestrel-9: Dead Air — game state.
   One job: hold the whole mutable state of a play session (scene, flags,
   inventory, dialogue line, click count, timers) and offer tiny helpers
   to read and reset it. No rendering, no puzzle rules here. */

'use strict';

/* The single game state object. Every other module reads or mutates it
   through the helpers below, never by rebuilding it. */
var K9State = {
  scene: 'airlock',          // 'airlock' | 'reactor' | 'command'
  startedAt: 0,              // Date.now() at first player action
  clicks: 0,                 // every canvas click, for the ending stats
  ended: false,              // true once the ending overlay shows
  won: false,
  inventory: [],             // item ids, in pickup order
  collected: 0,              // distinct items ever picked up (ending stat)
  selected: null,            // item id the player is holding to use
  flags: {
    talkedBolt: false,
    wrenchTaken: false,
    tapeTaken: false,
    insulatedMade: false,
    fuseRemoved: false,
    powerOn: false,
    coolantTaken: false,
    fuseTaken: false,
    reactorCool: false,
    cableTaken: false,
    connectorTaken: false,
    patchedMade: false,
    relayFixed: false,
    dishAligned: false,
    commsOn: false,
    lockerOpen: false,
    crateOpen: false,
    cabinetOpen: false,
    storageOpen: false,
  },
  dialogue: '',              // current line in the dialogue bar
  hint: '',                  // short objective hint shown under the scene
  hover: null,               // hotspot id under the mouse, or null
  shotMode: null,            // 'cover' | 'mid' | 'end' when ?shot= is set
  selftest: false,           // true when ?selftest=1
};

/* Item catalogue: id -> display name, short description, icon kind. */
var K9Items = {
  wrench:    { name: 'Wrench',        desc: 'A sturdy spanner. Fits most bolts on the station.', icon: 'wrench' },
  tape:      { name: 'Duct Tape',     desc: 'Silver, sticky, and good for almost anything.', icon: 'tape' },
  insulated: { name: 'Insulated Wrench', desc: 'Wrench wrapped in duct tape. Safe against live current.', icon: 'wrenchTaped' },
  fuse:      { name: 'Spare Fuse',    desc: 'A fresh 40-amp fuse, still in its wrapper.', icon: 'fuse' },
  blownfuse: { name: 'Blown Fuse',    desc: 'Blackened and dead. Proof of what the storm did.', icon: 'fuseBlown' },
  coolant:   { name: 'Coolant Cell',  desc: 'A sealed cell of reactor coolant, cold to the touch.', icon: 'coolant' },
  cable:     { name: 'Frayed Cable',  desc: 'A comms cable, frayed down to bare copper.', icon: 'cable' },
  connector: { name: 'Connector',     desc: 'A brass connector plug, slightly scorched.', icon: 'connector' },
  patched:   { name: 'Patched Cable', desc: 'Cable spliced with a fresh connector. Ready to plug in.', icon: 'cablePatched' },
};

function k9Has(itemId) {
  return K9State.inventory.indexOf(itemId) !== -1;
}

function k9Give(itemId) {
  if (!k9Has(itemId)) {
    K9State.inventory.push(itemId);
    K9State.collected++;
  }
}

function k9Take(itemId) {
  var i = K9State.inventory.indexOf(itemId);
  if (i !== -1) K9State.inventory.splice(i, 1);
  if (K9State.selected === itemId) K9State.selected = null;
}

function k9Flag(name) {
  return !!K9State.flags[name];
}

function k9SetFlag(name, value) {
  K9State.flags[name] = value === undefined ? true : value;
}

function k9Say(text) {
  K9State.dialogue = text;
}

function k9Hint(text) {
  K9State.hint = text;
}

/* Reset everything to a fresh game (used by the self-test and by
   the "Play again" button on the ending screen). */
function k9Reset() {
  K9State.scene = 'airlock';
  K9State.clicks = 0;
  K9State.ended = false;
  K9State.won = false;
  K9State.inventory = [];
  K9State.collected = 0;
  K9State.selected = null;
  K9State.startedAt = Date.now();
  var f = K9State.flags;
  for (var k in f) f[k] = false;
  K9State.dialogue = '';
  K9State.hint = '';
  K9State.hover = null;
}

/* Elapsed play time in seconds, for the ending screen. */
function k9ElapsedSeconds() {
  if (!K9State.startedAt) return 0;
  return Math.max(0, Math.floor((Date.now() - K9State.startedAt) / 1000));
}
