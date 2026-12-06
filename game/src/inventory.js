/* Kestrel-9: Dead Air — inventory and item combinations.
   One job: the inventory strip (what the player carries) and the two
   crafting rules that turn two carried items into one new item.
   Combination is only allowed when both items are in the bag and the
   pair is a real recipe; anything else gets a gentle refusal. */

'use strict';

/* Recipes: sorted pair key -> result item id + the line shown on success. */
var K9Recipes = {
  'tape+wrench': {
    result: 'insulated',
    line: 'You wrap the wrench handle in duct tape. Insulated wrench — safe against live current!',
  },
  'cable+connector': {
    result: 'patched',
    line: 'You splice the connector onto the frayed cable. Patched cable — ready to plug in!',
  },
};

function k9RecipeKey(a, b) {
  return [a, b].sort().join('+');
}

/* Try to combine two carried items. Returns a message for the dialogue bar. */
function k9Combine(a, b) {
  if (!a || !b || a === b) return 'Pick two different items to combine.';
  if (!k9Has(a) || !k9Has(b)) return 'You need both items in your bag first.';
  var recipe = K9Recipes[k9RecipeKey(a, b)];
  if (!recipe) {
    var na = K9Items[a].name, nb = K9Items[b].name;
    return 'The ' + na + ' and the ' + nb + " don't fit together. Try another pair.";
  }
  k9Take(a);
  k9Take(b);
  k9Give(recipe.result);
  k9SetFlag(recipe.result === 'insulated' ? 'insulatedMade' : 'patchedMade');
  return recipe.line;
}

/* Can this pair combine? Used by the UI to highlight valid partners. */
function k9CanCombine(a, b) {
  return !!K9Recipes[k9RecipeKey(a, b)];
}

/* Double-click an inventory item to examine it: show its description. */
function k9ExamineItem(itemId) {
  var item = K9Items[itemId];
  return item ? (item.name + ': ' + item.desc) : '';
}

/* What, if anything, combines with this item? Returns the partner's
   name, or '' — used to nudge the player in the dialogue bar. */
function k9CombinePartnerName(itemId) {
  for (var key in K9Recipes) {
    var pair = key.split('+');
    if (pair[0] === itemId && k9Has(pair[1])) return K9Items[pair[1]].name;
    if (pair[1] === itemId && k9Has(pair[0])) return K9Items[pair[0]].name;
  }
  return '';
}

/* Draw one item's icon onto a small canvas (48x48). Pure canvas paths,
   no images, so the game stays offline and self-contained. */
function k9DrawIcon(ctx, icon, size) {
  var s = size || 48;
  var u = s / 48; // unit scale
  ctx.save();
  ctx.scale(u, u);
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (icon === 'wrench') {
    ctx.strokeStyle = '#c8d2dc'; ctx.fillStyle = '#9fb0bf';
    ctx.beginPath(); ctx.arc(15, 14, 9, 0.6, 5.4); ctx.lineTo(24, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 24); ctx.lineTo(38, 38); ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(15, 14, 9, 0.6, 5.4); ctx.stroke();
  } else if (icon === 'wrenchTaped') {
    ctx.strokeStyle = '#c8d2dc';
    ctx.beginPath(); ctx.arc(15, 14, 9, 0.6, 5.4); ctx.lineTo(24, 24); ctx.stroke();
    ctx.strokeStyle = '#e8b23a'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(24, 24); ctx.lineTo(38, 38); ctx.stroke();
    ctx.strokeStyle = '#7a5a12'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(27, 29); ctx.lineTo(33, 23); ctx.moveTo(31, 33); ctx.lineTo(37, 27); ctx.stroke();
  } else if (icon === 'tape') {
    ctx.fillStyle = '#c9ced6'; ctx.strokeStyle = '#8a929e';
    ctx.beginPath(); ctx.arc(24, 24, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a6270';
    ctx.beginPath(); ctx.arc(24, 24, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b23a';
    ctx.fillRect(33, 18, 10, 8);
  } else if (icon === 'fuse') {
    ctx.fillStyle = '#dfe6ee'; ctx.strokeStyle = '#8a929e';
    ctx.beginPath(); ctx.arc(14, 24, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(34, 24, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7fd4ff';
    ctx.fillRect(14, 18, 20, 12);
    ctx.strokeStyle = '#3a6a86'; ctx.strokeRect(14, 18, 20, 12);
  } else if (icon === 'fuseBlown') {
    ctx.fillStyle = '#3a3f46'; ctx.strokeStyle = '#20242a';
    ctx.beginPath(); ctx.arc(14, 24, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(34, 24, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#22262c';
    ctx.fillRect(14, 18, 20, 12);
    ctx.strokeStyle = '#555c66'; ctx.strokeRect(14, 18, 20, 12);
  } else if (icon === 'coolant') {
    ctx.fillStyle = '#2f7fb8'; ctx.strokeStyle = '#9fd8ff';
    ctx.beginPath(); ctx.roundRect(14, 12, 20, 26, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9fd8ff';
    ctx.fillRect(19, 6, 10, 7);
    ctx.strokeStyle = '#dff3ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(19, 20); ctx.lineTo(19, 32); ctx.moveTo(24, 20); ctx.lineTo(24, 32); ctx.stroke();
  } else if (icon === 'cable') {
    ctx.strokeStyle = '#e05a4e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(10, 34); ctx.quadraticCurveTo(24, 10, 38, 30); ctx.stroke();
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(36, 27); ctx.lineTo(41, 33); ctx.moveTo(39, 25); ctx.lineTo(44, 31); ctx.stroke();
  } else if (icon === 'connector') {
    ctx.fillStyle = '#d9a441'; ctx.strokeStyle = '#8a5f14';
    ctx.fillRect(14, 16, 20, 16);
    ctx.strokeRect(14, 16, 20, 16);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(34, 20, 6, 8);
    ctx.fillStyle = '#5a6270';
    ctx.fillRect(10, 20, 4, 8);
  } else if (icon === 'cablePatched') {
    ctx.strokeStyle = '#e05a4e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(8, 34); ctx.quadraticCurveTo(22, 12, 34, 28); ctx.stroke();
    ctx.fillStyle = '#d9a441'; ctx.strokeStyle = '#8a5f14';
    ctx.fillRect(32, 20, 12, 12); ctx.strokeRect(32, 20, 12, 12);
  }
  ctx.restore();
}
