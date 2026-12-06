/* Kestrel-9: Dead Air — sound effects.
   One job: tiny synthesized blips from the Web Audio API. No audio
   files, no network — every sound is an oscillator shaped in code.
   All calls are safe when audio is unavailable or muted. */

'use strict';

var K9Audio = {
  ctx: null,
  enabled: true,
};

function k9AudioContext() {
  if (!K9Audio.ctx) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      K9Audio.ctx = new AC();
    } catch (e) {
      return null;
    }
  }
  if (K9Audio.ctx && K9Audio.ctx.state === 'suspended') {
    K9Audio.ctx.resume().catch(function () {});
  }
  return K9Audio.ctx;
}

/* Play one short tone: frequency in Hz, length in seconds, wave type,
   and a gentle volume (0..1). */
function k9Tone(freq, seconds, type, volume) {
  if (!K9Audio.enabled) return;
  var ctx = k9AudioContext();
  if (!ctx) return;
  try {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume || 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch (e) { /* sound is decoration; never break the game */ }
}

/* Named game sounds, each a tiny two-note figure. */
function k9Sound(name) {
  if (name === 'click') {
    k9Tone(660, 0.06, 'triangle', 0.06);
  } else if (name === 'pickup') {
    k9Tone(520, 0.08, 'sine', 0.09);
    setTimeout(function () { k9Tone(780, 0.1, 'sine', 0.09); }, 70);
  } else if (name === 'combine') {
    k9Tone(440, 0.09, 'square', 0.05);
    setTimeout(function () { k9Tone(660, 0.09, 'square', 0.05); }, 80);
    setTimeout(function () { k9Tone(880, 0.14, 'square', 0.05); }, 160);
  } else if (name === 'success') {
    k9Tone(523, 0.12, 'sine', 0.1);
    setTimeout(function () { k9Tone(659, 0.12, 'sine', 0.1); }, 110);
    setTimeout(function () { k9Tone(784, 0.2, 'sine', 0.1); }, 220);
  } else if (name === 'error') {
    k9Tone(180, 0.15, 'sawtooth', 0.05);
  } else if (name === 'talk') {
    k9Tone(880, 0.05, 'triangle', 0.05);
    setTimeout(function () { k9Tone(990, 0.05, 'triangle', 0.05); }, 60);
  } else if (name === 'win') {
    var notes = [523, 659, 784, 1047];
    notes.forEach(function (f, i) {
      setTimeout(function () { k9Tone(f, 0.25, 'sine', 0.1); }, i * 140);
    });
  }
}
