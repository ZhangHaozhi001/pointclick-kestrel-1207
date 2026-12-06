/* Kestrel-9: Dead Air — puzzle rules.
   One job: decide what happens when the player clicks a hotspot,
   with or without an item selected. Every gate lives here: which
   item a hotspot wants, what it refuses, and what each success
   unlocks. The scene definitions only say where things are. */

'use strict';

/* Handle a click on a hotspot. `itemId` is the selected inventory item,
   or null for a bare click. Returns the line shown in the dialogue bar. */
function k9ClickHotspot(hotspot, itemId) {
  var f = K9State.flags;
  var id = hotspot.id;

  /* Moving between rooms never needs an item. */
  if (hotspot.kind === 'move') {
    if (id === 'hatch-command' && !f.powerOn) {
      return 'The hatch to the command deck is dead — its maglock has no power. Restore power in the reactor bay first.';
    }
    k9GoTo(hotspot.target);
    return K9Scenes[hotspot.target].blurb;
  }

  /* Talking to BOLT. */
  if (id === 'bolt') {
    K9State.selected = null;
    return k9TalkToBolt();
  }

  /* Reading a clue. */
  if (hotspot.kind === 'examine') {
    K9State.selected = null;
    return k9ClueText(id);
  }

  /* --- Pickups ---------------------------------------------------- */
  if (id === 'locker') {
    if (f.wrenchTaken) return 'The tool locker is empty now — just grease and old labels.';
    k9SetFlag('wrenchTaken');
    k9Give('wrench');
    return 'You take the wrench from the tool locker. Solid, a bit worn, yours now.';
  }
  if (id === 'crate') {
    if (f.tapeTaken) return 'The supply crate holds only packing foam now.';
    k9SetFlag('tapeTaken');
    k9Give('tape');
    return 'You pull a roll of duct tape from the supply crate. It sticks to everything, including your glove.';
  }
  if (id === 'cabinet') {
    if (f.fuseTaken && f.coolantTaken) return 'The parts cabinet is empty. You took the last of it.';
    var got = [];
    if (!f.fuseTaken) { k9SetFlag('fuseTaken'); k9Give('fuse'); got.push('a spare fuse'); }
    if (!f.coolantTaken) { k9SetFlag('coolantTaken'); k9Give('coolant'); got.push('a coolant cell'); }
    return 'In the parts cabinet you find ' + got.join(' and ') + '.';
  }
  if (id === 'storage') {
    if (f.cableTaken && f.connectorTaken) return 'The storage locker is empty now.';
    var found = [];
    if (!f.cableTaken) { k9SetFlag('cableTaken'); k9Give('cable'); found.push('a frayed cable'); }
    if (!f.connectorTaken) { k9SetFlag('connectorTaken'); k9Give('connector'); found.push('a brass connector'); }
    return 'In the storage locker: ' + found.join(' and ') + '. Both look useful for the comms relay.';
  }

  /* --- The fuse box: the heart of the power puzzle ---------------- */
  if (id === 'fusebox') {
    if (f.powerOn) return 'The fuse box hums happily. New fuse in, power flowing, job done.';
    if (!f.fuseRemoved) {
      if (itemId === 'insulated') {
        k9SetFlag('fuseRemoved');
        k9Give('blownfuse');
        K9State.selected = null;
        return 'With the taped handle you pull the blown fuse free — no shock, just a sad little pop. The socket is empty now.';
      }
      if (itemId === 'wrench') {
        return 'The fuse box is LIVE. A bare wrench would conduct straight into you. Insulate the handle first — tape, maybe?';
      }
      if (itemId) return 'That will not help with a live fuse box.';
      return 'The fuse box is scorched and live — the fuse inside is blown black. Touching it bare-handed would be a bad idea.';
    }
    /* Fuse removed, socket empty. */
    if (itemId === 'fuse') {
      k9Take('fuse');
      k9SetFlag('powerOn');
      K9State.selected = null;
      return 'The spare fuse clicks home. Lights stutter, fans spin up — POWER IS BACK on Kestrel-9!';
    }
    if (itemId) return 'The empty socket wants a fresh fuse, nothing else.';
    return 'The socket sits empty, waiting for a fresh fuse. The parts cabinet had one.';
  }

  /* --- Coolant valve ---------------------------------------------- */
  if (id === 'valve') {
    if (f.reactorCool) return 'The coolant valve is open and steady. The reactor purrs.';
    if (!f.powerOn) return 'The valve wheel will not budge — the pump has no power. Restore power first.';
    if (itemId === 'coolant') {
      k9Take('coolant');
      k9SetFlag('reactorCool');
      K9State.selected = null;
      return 'You slot the coolant cell into the valve and crank it open. Cold floods the loop — the reactor sighs and cools.';
    }
    if (itemId) return 'The valve needs coolant, not that.';
    return 'The coolant valve is dry and the loop is running hot. It needs a coolant cell.';
  }

  /* --- Comms relay ------------------------------------------------- */
  if (id === 'relay') {
    if (f.relayFixed) return 'The relay blinks green, patched cable snug in its socket.';
    if (itemId === 'patched') {
      k9Take('patched');
      k9SetFlag('relayFixed');
      K9State.selected = null;
      return 'You plug the patched cable into the relay. It wakes with a green blink — the relay lives again!';
    }
    if (itemId === 'cable') return 'The cable is frayed — it needs a connector spliced on before it will plug in anywhere.';
    if (itemId) return 'The relay will not take that.';
    return 'The comms relay is dead: its cable is frayed down to bare copper. It needs a spliced cable.';
  }

  /* --- Antenna dish ------------------------------------------------ */
  if (id === 'dish') {
    if (f.dishAligned) return 'The dish points true at Kestrel Prime, steady as a compass needle.';
    if (!f.relayFixed) return 'The dish is bent off true — but the relay is dead anyway. Fix the relay first, then align the dish.';
    if (itemId === 'insulated' || itemId === 'wrench') {
      k9SetFlag('dishAligned');
      K9State.selected = null;
      return 'You loosen the dish mount, nudge it until the signal needle peaks, and lock it down. The dish is aligned!';
    }
    if (itemId) return 'The dish mount needs a wrench to turn.';
    return 'The antenna dish is knocked off true. Its mount bolts need a wrench.';
  }

  /* --- Comms console: the ending ----------------------------------- */
  if (id === 'console') {
    if (f.commsOn) return 'The console shows the rescue reply, still scrolling. They are coming.';
    if (!f.powerOn) return 'The console is dark. No power, no comms.';
    if (!f.reactorCool) return 'The console flickers and dies — the reactor is too hot to hold a stable grid. Cool it first.';
    if (!f.relayFixed) return 'The console powers up, but the relay is dead. No signal gets out.';
    if (!f.dishAligned) return 'The console is live, but the dish points at empty sky. Align it first.';
    k9SetFlag('commsOn');
    k9Win();
    return 'You press TRANSMIT. The dish sings, the console floods with green — KESTREL PRIME ANSWERS. Rescue is on its way!';
  }

  return 'Nothing happens.';
}

/* Win: show the ending overlay with real play stats. */
function k9Win() {
  K9State.won = true;
  K9State.ended = true;
}
