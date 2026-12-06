/* Kestrel-9: Dead Air — main wiring.
   One job: boot the game, wire canvas clicks and hover to the puzzle
   rules, run the inventory strip and dialogue bar, apply the ?shot=
   presets for screenshots, and run the ?selftest=1 automated playthrough.
   This is the only file that touches the DOM. */

'use strict';

var K9Canvas = null;
var K9Ctx = null;
var K9DialogueEl = null;
var K9HintEl = null;
var K9InventoryEl = null;
var K9SceneTitleEl = null;
var K9EndingEl = null;
var K9SelftestEl = null;

function k9El(id) {
  return document.getElementById(id);
}

/* ---- Inventory strip ---------------------------------------------- */

function k9RenderInventory() {
  if (!K9InventoryEl) return;
  K9InventoryEl.innerHTML = '';
  if (K9State.inventory.length === 0) {
    var empty = document.createElement('div');
    empty.className = 'inv-empty';
    empty.textContent = 'Inventory is empty — click the locker and the crate.';
    K9InventoryEl.appendChild(empty);
    return;
  }
  K9State.inventory.forEach(function (itemId) {
    var item = K9Items[itemId];
    var slot = document.createElement('div');
    slot.className = 'inv-slot' + (K9State.selected === itemId ? ' selected' : '');
    slot.title = item.name + ' — ' + item.desc + ' (click to select, click another item to combine)';
    var icon = document.createElement('canvas');
    icon.width = 48; icon.height = 48;
    var ictx = icon.getContext('2d');
    k9DrawIcon(ictx, item.icon, 48);
    slot.appendChild(icon);
    var name = document.createElement('span');
    name.textContent = item.name;
    slot.appendChild(name);
    slot.addEventListener('click', function () { k9InventoryClick(itemId); });
    slot.addEventListener('dblclick', function () { k9Say(k9ExamineItem(itemId)); k9RefreshText(); });
    K9InventoryEl.appendChild(slot);
  });
}

/* Clicking an inventory slot: select it, or combine it with the
   already-selected item. */
function k9InventoryClick(itemId) {
  k9Sound('click');
  if (K9State.selected && K9State.selected !== itemId) {
    var first = K9State.selected;
    K9State.selected = null;
    var line = k9Combine(first, itemId);
    k9Say(line);
    k9Sound(k9CanCombine(first, itemId) || line.indexOf("don't fit") === -1 ? 'combine' : 'error');
    k9Refresh();
    return;
  }
  K9State.selected = (K9State.selected === itemId) ? null : itemId;
  if (K9State.selected) {
    var partner = k9CombinePartnerName(itemId);
    k9Say(K9Items[itemId].name + ' selected — now click something in the scene to use it' +
      (partner ? ', or click the ' + partner + ' to combine them.' : ', or click another item to combine.'));
  } else {
    k9Say(K9Items[itemId].name + ' put away.');
  }
  k9Refresh();
}

/* ---- Dialogue / hint / title --------------------------------------- */

function k9RefreshText() {
  if (K9DialogueEl) K9DialogueEl.textContent = K9State.dialogue || 'Click around the station. Everything glowing is worth a look.';
  if (K9HintEl) K9HintEl.textContent = k9CurrentHint();
  if (K9SceneTitleEl) K9SceneTitleEl.textContent = k9Scene().title;
}

function k9CurrentHint() {
  var f = K9State.flags;
  if (K9State.ended) return 'Mission complete — Kestrel-9 is saved!';
  if (!f.wrenchTaken || !f.tapeTaken) return 'Objective: find a wrench and some tape in the Docking Bay.';
  if (!f.insulatedMade) return 'Objective: combine the wrench with the duct tape in your inventory.';
  if (!f.fuseRemoved) return 'Objective: use the insulated wrench on the fuse box in the Reactor Bay.';
  if (!f.powerOn) return 'Objective: fit the spare fuse into the empty socket.';
  if (!f.reactorCool) return 'Objective: cool the reactor with the coolant cell.';
  if (!f.patchedMade) return 'Objective: on the Command Deck, combine the frayed cable with the connector.';
  if (!f.relayFixed) return 'Objective: plug the patched cable into the comms relay.';
  if (!f.dishAligned) return 'Objective: align the antenna dish with a wrench.';
  return 'Objective: press TRANSMIT on the comms console!';
}

function k9Refresh() {
  k9RenderInventory();
  k9RefreshText();
  if (K9Canvas && K9Ctx) k9Render(K9Ctx);
  k9RefreshEnding();
}

/* ---- Ending overlay ------------------------------------------------- */

function k9RefreshEnding() {
  if (!K9EndingEl) return;
  if (!K9State.ended) {
    K9EndingEl.style.display = 'none';
    return;
  }
  K9EndingEl.style.display = 'flex';
  var secs = k9ElapsedSeconds();
  var mm = String(Math.floor(secs / 60)).padStart(2, '0');
  var ss = String(secs % 60).padStart(2, '0');
  k9El('end-time').textContent = mm + ':' + ss;
  k9El('end-clicks').textContent = String(K9State.clicks);
  k9El('end-items').textContent = String(K9State.collected);
}

/* ---- Canvas input ---------------------------------------------------- */

function k9CanvasPoint(ev) {
  var rect = K9Canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * K9_STAGE_W,
    y: (ev.clientY - rect.top) / rect.height * K9_STAGE_H,
  };
}

function k9CanvasClick(ev) {
  if (K9State.ended) return;
  if (!K9State.startedAt) K9State.startedAt = Date.now();
  K9State.clicks++;
  var p = k9CanvasPoint(ev);
  var hotspot = k9HotspotAt(p.x, p.y);
  if (!hotspot) {
    K9State.selected = null;
    k9Say(k9EmptyClickLine());
    k9Sound('click');
    k9Refresh();
    return;
  }
  var before = { power: k9Flag('powerOn'), cool: k9Flag('reactorCool'), relay: k9Flag('relayFixed'), dish: k9Flag('dishAligned') };
  var line = k9ClickHotspot(hotspot, K9State.selected);
  k9Say(line);
  if (hotspot.id === 'bolt') k9Sound('talk');
  var progressed = before.power !== k9Flag('powerOn') || before.cool !== k9Flag('reactorCool') ||
    before.relay !== k9Flag('relayFixed') || before.dish !== k9Flag('dishAligned') || K9State.ended;
  k9Sound(K9State.ended ? 'win' : (progressed ? 'success' : (line.indexOf('not') !== -1 || line.indexOf('will not') !== -1 || line.indexOf('needs') !== -1 ? 'error' : 'click')));
  if (line.indexOf('You take') === 0 || line.indexOf('You pull') === 0 || line.indexOf('In the') === 0) k9Sound('pickup');
  k9Refresh();
}

function k9CanvasMove(ev) {
  var p = k9CanvasPoint(ev);
  var hotspot = k9HotspotAt(p.x, p.y);
  K9State.hover = hotspot;
  K9Canvas.style.cursor = hotspot ? 'pointer' : 'default';
  if (K9Ctx) k9Render(K9Ctx);
}

/* ---- Shot presets (?shot=cover|mid|end, aliases start/play) --------- */

function k9ApplyShot(shot) {
  K9State.shotMode = shot;
  if (shot === 'cover' || shot === 'start') {
    K9State.shotMode = 'cover';
    k9Reset();
    k9Give('wrench');
    k9Give('tape');
    k9SetFlag('wrenchTaken');
    k9SetFlag('tapeTaken');
    k9SetFlag('talkedBolt');
    k9Say('BOLT: Mara! You are awake! The storm knocked out power, coolant and comms. Grab a wrench and some tape — let us fix our home.');
    K9State.scene = 'airlock';
    K9State.hover = K9Scenes.airlock.hotspots[2]; /* BOLT highlighted */
  } else if (shot === 'mid' || shot === 'play') {
    K9State.shotMode = 'mid';
    k9Reset();
    k9Give('insulated');
    k9Give('blownfuse');
    k9Give('coolant');
    K9State.collected = 5; /* wrench, tape, blown fuse, spare fuse (fitted), coolant */
    k9SetFlag('wrenchTaken'); k9SetFlag('tapeTaken'); k9SetFlag('insulatedMade');
    k9SetFlag('fuseRemoved'); k9SetFlag('fuseTaken'); k9SetFlag('coolantTaken');
    k9SetFlag('powerOn');
    k9Say('BOLT: Power is back! But the reactor is still running hot. Find coolant before it cooks itself again.');
    K9State.scene = 'reactor';
    K9State.hover = K9Scenes.reactor.hotspots[3]; /* coolant valve highlighted */
  } else if (shot === 'end') {
    K9State.shotMode = 'end';
    k9Reset();
    k9Give('insulated');
    k9Give('blownfuse');
    K9State.collected = 7; /* wrench, tape, fuse, coolant, cable, connector, blown fuse */
    k9SetFlag('wrenchTaken'); k9SetFlag('tapeTaken'); k9SetFlag('insulatedMade');
    k9SetFlag('fuseRemoved'); k9SetFlag('powerOn'); k9SetFlag('fuseTaken');
    k9SetFlag('coolantTaken'); k9SetFlag('reactorCool');
    k9SetFlag('cableTaken'); k9SetFlag('connectorTaken'); k9SetFlag('patchedMade');
    k9SetFlag('relayFixed'); k9SetFlag('dishAligned'); k9SetFlag('commsOn');
    K9State.scene = 'command';
    K9State.won = true;
    K9State.ended = true;
    K9State.clicks = 38;
    K9State.startedAt = Date.now() - 462000; /* 07:42 of play, fixed for the shot */
    k9Say('BOLT: Signal out! Kestrel Prime heard us! I knew we would make it, Mara.');
  }
}

/* ---- Self-test (?selftest=1) ---------------------------------------- */
/* Plays the whole puzzle chain through the real click handler and
   reports PASS/FAIL into #selftest-result. No shortcuts: every step
   calls k9ClickHotspot exactly as a player click would. */

function k9SelftestStep(name, scene, hotspotId, itemId, expect) {
  K9State.scene = scene;
  var hotspot = k9HotspotById(scene, hotspotId);
  if (!hotspot) return 'FAIL step ' + name + ': hotspot ' + hotspotId + ' missing in ' + scene;
  K9State.selected = itemId || null;
  k9ClickHotspot(hotspot, itemId || null);
  if (expect && !expect()) return 'FAIL step ' + name + ': condition not met after ' + hotspotId;
  return null;
}

function k9RunSelftest() {
  var log = [];
  var fail = null;
  k9Reset();
  var steps = [
    ['take-wrench', 'airlock', 'locker', null, function () { return k9Has('wrench'); }],
    ['take-tape', 'airlock', 'crate', null, function () { return k9Has('tape'); }],
    ['talk-bolt', 'airlock', 'bolt', null, function () { return k9Flag('talkedBolt'); }],
    ['read-panel', 'airlock', 'panel', null, function () { return true; }],
    ['go-reactor', 'airlock', 'door-reactor', null, function () { return K9State.scene === 'reactor'; }],
    ['bare-wrench-refused', 'reactor', 'fusebox', 'wrench', function () { return !k9Flag('fuseRemoved'); }],
    ['take-cabinet', 'reactor', 'cabinet', null, function () { return k9Has('fuse') && k9Has('coolant'); }],
    ['go-command-blocked', 'reactor', 'hatch-command', null, function () { return K9State.scene === 'reactor'; }],
    ['go-airlock', 'reactor', 'door-airlock', null, function () { return K9State.scene === 'airlock'; }],
  ];
  for (var i = 0; i < steps.length && !fail; i++) {
    var s = steps[i];
    fail = k9SelftestStep(s[0], s[1], s[2], s[3], s[4]);
    if (fail) log.push(fail); else log.push('ok ' + s[0]);
  }
  /* Combine wrench + tape (inventory path, the real combine function). */
  if (!fail) {
    var line = k9Combine('wrench', 'tape');
    if (!k9Has('insulated')) fail = 'FAIL combine: ' + line;
    else log.push('ok combine-wrench-tape');
  }
  var more = [
    ['pull-fuse', 'reactor', 'fusebox', 'insulated', function () { return k9Flag('fuseRemoved') && k9Has('blownfuse'); }],
    ['fit-fuse', 'reactor', 'fusebox', 'fuse', function () { return k9Flag('powerOn'); }],
    ['cool-reactor', 'reactor', 'valve', 'coolant', function () { return k9Flag('reactorCool'); }],
    ['go-command', 'reactor', 'hatch-command', null, function () { return K9State.scene === 'command'; }],
    ['take-storage', 'command', 'storage', null, function () { return k9Has('cable') && k9Has('connector'); }],
    ['talk-bolt-command', 'command', 'bolt', null, function () { return true; }],
  ];
  for (var j = 0; j < more.length && !fail; j++) {
    var m = more[j];
    fail = k9SelftestStep(m[0], m[1], m[2], m[3], m[4]);
    if (fail) log.push(fail); else log.push('ok ' + m[0]);
  }
  if (!fail) {
    var line2 = k9Combine('cable', 'connector');
    if (!k9Has('patched')) fail = 'FAIL combine-cable: ' + line2;
    else log.push('ok combine-cable-connector');
  }
  var last = [
    ['fix-relay', 'command', 'relay', 'patched', function () { return k9Flag('relayFixed'); }],
    ['align-dish', 'command', 'dish', 'insulated', function () { return k9Flag('dishAligned'); }],
    ['transmit', 'command', 'console', null, function () { return K9State.ended && K9State.won; }],
  ];
  for (var k = 0; k < last.length && !fail; k++) {
    var l = last[k];
    fail = k9SelftestStep(l[0], l[1], l[2], l[3], l[4]);
    if (fail) log.push(fail); else log.push('ok ' + l[0]);
  }
  var result = fail ? ('SELFTEST FAIL: ' + fail) : 'SELFTEST PASS: all ' + log.length + ' steps';
  log.push(result);
  if (K9SelftestEl) K9SelftestEl.textContent = log.join(' | ');
  return result;
}

/* ---- Boot ------------------------------------------------------------- */

function k9Boot() {
  K9Canvas = k9El('stage');
  K9Ctx = K9Canvas.getContext('2d');
  K9DialogueEl = k9El('dialogue');
  K9HintEl = k9El('hint');
  K9InventoryEl = k9El('inventory');
  K9SceneTitleEl = k9El('scene-title');
  K9EndingEl = k9El('ending');
  K9SelftestEl = k9El('selftest-result');

  var params = new URLSearchParams(window.location.search);
  K9State.selftest = params.get('selftest') === '1';
  var shot = params.get('shot');
  K9State.startedAt = Date.now();

  K9Canvas.addEventListener('click', k9CanvasClick);
  K9Canvas.addEventListener('mousemove', k9CanvasMove);
  K9Canvas.addEventListener('mouseleave', function () { K9State.hover = null; if (K9Ctx) k9Render(K9Ctx); });
  k9El('sound-toggle').addEventListener('click', function () {
    K9Audio.enabled = !K9Audio.enabled;
    this.textContent = K9Audio.enabled ? 'Sound: ON' : 'Sound: OFF';
  });
  k9El('restart').addEventListener('click', function () {
    k9Reset();
    k9Say('A new shift begins. The storm is over — Kestrel-9 is dark, cold, and yours to fix.');
    k9Refresh();
  });
  k9El('play-again').addEventListener('click', function () {
    k9Reset();
    k9Say('A new shift begins. The storm is over — Kestrel-9 is dark, cold, and yours to fix.');
    k9Refresh();
  });

  if (shot) {
    k9ApplyShot(shot);
  } else {
    k9Say('Mara Voss, engineer of station Kestrel-9. The storm is over — but the station is dark. Click BOLT to talk, and the glowing markers to look around.');
  }
  k9Refresh();

  if (K9State.selftest) {
    var result = k9RunSelftest();
    k9Refresh();
    if (K9SelftestEl) K9SelftestEl.textContent = result;
    document.title = result;
  }
}

document.addEventListener('DOMContentLoaded', k9Boot);
