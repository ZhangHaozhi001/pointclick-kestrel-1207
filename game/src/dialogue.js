/* Kestrel-9: Dead Air — dialogue and clues.
   One job: every line anyone says or anything the player reads.
   BOLT the repair robot remembers what the player has already done:
   his lines change as the repair progresses, so talking to him twice
   is never the same conversation. */

'use strict';

/* BOLT's lines, picked by progress. Each entry is a function of the
   state so the robot can react to what the player has done. */
function k9BoltLine() {
  var f = K9State.flags;
  if (K9State.scene === 'command' && f.commsOn) {
    return 'BOLT: Signal out! Kestrel Prime heard us! I knew we would make it, Mara.';
  }
  if (K9State.scene === 'command' && f.dishAligned && f.relayFixed) {
    return 'BOLT: Dish aligned, relay patched. One press on that console and we are talking to home again.';
  }
  if (K9State.scene === 'command' && f.relayFixed) {
    return 'BOLT: Relay is live. Now the dish — it took a hit too. A wrench should nudge it back true.';
  }
  if (K9State.scene === 'command' && f.powerOn && f.reactorCool) {
    return 'BOLT: Power and coolant are back. The comms relay in here is still dead, though. Its cable is frayed clean through.';
  }
  if (K9State.scene === 'command') {
    return 'BOLT: I rolled up here ahead of you. The command deck has no power yet — fix the reactor first, then we talk comms.';
  }
  if (f.powerOn && f.reactorCool) {
    return 'BOLT: Reactor is cool and the lights are on. Command deck next — the comms relay needs a new cable and a steady hand.';
  }
  if (f.powerOn) {
    return 'BOLT: Power is back! But the reactor is still running hot. Find coolant before it cooks itself again.';
  }
  if (f.fuseRemoved) {
    return 'BOLT: Good pull — that fuse was cooked. There is a spare in the parts cabinet, right over there.';
  }
  if (f.insulatedMade) {
    return 'BOLT: Tape on a wrench. Classic. Now you can pull that blown fuse without getting zapped.';
  }
  if (f.wrenchTaken && f.tapeTaken) {
    return 'BOLT: Wrench and tape... wrap the handle, Mara. That fuse box is live and it bites.';
  }
  if (f.talkedBolt) {
    return 'BOLT: The storm fried three things: the fuse box, the coolant loop, and the comms relay. Grab a wrench and some tape — the locker and the crate are right here.';
  }
  return 'BOLT: Mara! You are awake! The storm knocked out power, coolant and comms. I cannot reach the fuse box — my arms are too short. Will you help me fix our home?';
}

/* What the player learns by examining a clue hotspot. */
var K9Clues = {
  panel: function () {
    if (k9Flag('powerOn') && k9Flag('reactorCool')) {
      return 'Damage panel: POWER OK — COOLANT OK — COMMS OFFLINE. Only the comms relay is still red.';
    }
    if (k9Flag('powerOn')) {
      return 'Damage panel: POWER OK — COOLANT LOOP HOT — COMMS OFFLINE. The reactor still needs coolant.';
    }
    return 'Damage panel: FUSE BOX — BLOWN. COOLANT LOOP — LEAKING. COMMS RELAY — DEAD. Three jobs, one engineer: you.';
  },
  window: function () {
    return 'Through the star window: Kestrel Prime hangs below, blue and silent. Nobody down there knows we are dark. Yet.';
  },
  core: function () {
    if (k9Flag('reactorCool')) {
      return 'Reactor core: temperature falling, hum steady. It sounds almost content.';
    }
    return 'Reactor core: the temperature gauge is climbing into the red. It needs coolant, soon.';
  },
  viewport: function () {
    if (k9Flag('commsOn')) {
      return 'Viewport: a rescue shuttle is already burning toward us. Home is coming.';
    }
    return 'Viewport: Kestrel Prime turns slowly below. Beautiful — and completely unaware that we are up here, dark and quiet.';
  },
};

function k9ClueText(hotspotId) {
  var fn = K9Clues[hotspotId];
  return fn ? fn() : 'Nothing new here.';
}

/* Talk to BOLT: returns his line and marks that the first meeting happened. */
function k9TalkToBolt() {
  var line = k9BoltLine();
  k9SetFlag('talkedBolt');
  return line;
}

/* Mara's own muttered thoughts when the player clicks empty bulkhead.
   They rotate, so a misclick never repeats the same line twice in a row. */
var K9EmptyThoughts = [
  'Just bulkhead and conduit there. The glowing markers are what you can use.',
  'Nothing to fix on that panel — at least, nothing a wrench would help.',
  'Mara files that under "later, maybe". The glowing markers are the real leads.',
];
var K9EmptyThoughtIndex = 0;

function k9EmptyClickLine() {
  var line = K9EmptyThoughts[K9EmptyThoughtIndex % K9EmptyThoughts.length];
  K9EmptyThoughtIndex++;
  return line;
}
