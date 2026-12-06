/* Kestrel-9: Dead Air — scene definitions.
   One job: describe the three rooms of station Kestrel-9 (airlock,
   reactor, command deck) as data: their title, the hotspots a player
   can click, and where each hotspot sits on the 1280x560 stage.
   No logic lives here; puzzles.js decides what a click does. */

'use strict';

/* A hotspot: id, rect on the 1280x560 stage, label, kind.
   kind: 'take' | 'talk' | 'examine' | 'use' | 'move' | 'action' */
var K9Scenes = {
  airlock: {
    title: 'Docking Bay — Airlock',
    blurb: 'The storm is over. The station is dark, cold, and yours to fix.',
    hotspots: [
      { id: 'locker',  x: 70,  y: 110, w: 150, h: 280, label: 'Tool Locker',   kind: 'take' },
      { id: 'crate',   x: 260, y: 380, w: 170, h: 120, label: 'Supply Crate', kind: 'take' },
      { id: 'bolt',    x: 560, y: 170, w: 170, h: 320, label: 'BOLT the Robot', kind: 'talk' },
      { id: 'panel',   x: 900, y: 110, w: 150, h: 150, label: 'Damage Panel', kind: 'examine' },
      { id: 'window',  x: 790, y: 60,  w: 130, h: 90,  label: 'Star Window',  kind: 'examine' },
      { id: 'door-reactor', x: 1090, y: 120, w: 150, h: 360, label: 'To Reactor Bay', kind: 'move', target: 'reactor' },
    ],
  },
  reactor: {
    title: 'Reactor Bay',
    blurb: 'The reactor hums low and unhappy. Something in here blew.',
    hotspots: [
      { id: 'cabinet', x: 80,  y: 140, w: 160, h: 260, label: 'Parts Cabinet', kind: 'take' },
      { id: 'core',    x: 470, y: 70,  w: 320, h: 230, label: 'Reactor Core', kind: 'examine' },
      { id: 'fusebox', x: 950, y: 120, w: 200, h: 220, label: 'Fuse Box',     kind: 'use' },
      { id: 'valve',   x: 560, y: 330, w: 160, h: 130, label: 'Coolant Valve', kind: 'use' },
      { id: 'hatch-command', x: 1120, y: 380, w: 130, h: 130, label: 'To Command Deck', kind: 'move', target: 'command' },
      { id: 'door-airlock',  x: 20,   y: 380, w: 120, h: 130, label: 'Back to Docking Bay', kind: 'move', target: 'airlock' },
    ],
  },
  command: {
    title: 'Command Deck',
    blurb: 'Dead consoles, one blinking light, and the whole sky outside.',
    hotspots: [
      { id: 'storage', x: 80,  y: 140, w: 170, h: 240, label: 'Storage Locker', kind: 'take' },
      { id: 'viewport', x: 460, y: 50, w: 340, h: 210, label: 'Viewport — Kestrel Prime', kind: 'examine' },
      { id: 'relay',   x: 900, y: 130, w: 180, h: 190, label: 'Comms Relay',  kind: 'use' },
      { id: 'dish',    x: 1100, y: 60, w: 150, h: 200, label: 'Antenna Dish', kind: 'use' },
      { id: 'console', x: 470, y: 300, w: 330, h: 180, label: 'Comms Console', kind: 'action' },
      { id: 'bolt',    x: 250, y: 330, w: 150, h: 180, label: 'BOLT the Robot', kind: 'talk' },
      { id: 'door-reactor', x: 20, y: 380, w: 120, h: 130, label: 'Back to Reactor Bay', kind: 'move', target: 'reactor' },
    ],
  },
};

/* Look up one hotspot of one scene by id. */
function k9HotspotById(sceneId, hotspotId) {
  var list = K9Scenes[sceneId].hotspots;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === hotspotId) return list[i];
  }
  return null;
}

function k9Scene() {
  return K9Scenes[K9State.scene];
}

/* Find the hotspot under a stage point, or null. Later hotspots in the
   list sit "on top" of earlier ones, so scan from the end. */
function k9HotspotAt(px, py) {
  var list = k9Scene().hotspots;
  for (var i = list.length - 1; i >= 0; i--) {
    var h = list[i];
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}

/* Move the player to another scene (with a small transition note). */
function k9GoTo(sceneId) {
  K9State.scene = sceneId;
  K9State.hover = null;
  K9State.selected = null;
  k9Say(K9Scenes[sceneId].blurb);
}
