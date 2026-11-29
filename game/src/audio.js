// Ember Clash — audio.js
// One job: synthesized sound effects with WebAudio — no audio files,
// no network. A tiny helper builds short blips and noise bursts.
// Everything is guarded: no AudioContext, no sound, no crash.

export function createAudio() {
  const api = {
    ctx: null,
    muted: false,
    ensure() {
      if (!api.ctx) {
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) api.ctx = new Ctx();
        } catch {
          api.ctx = null;
        }
      }
      if (api.ctx && api.ctx.state === 'suspended') api.ctx.resume().catch(() => {});
      return api.ctx;
    },
    toggleMute() {
      api.muted = !api.muted;
      return api.muted;
    },
  };

  function tone(freq, dur, type, vol, slideTo) {
    if (api.muted) return;
    const ctx = api.ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // Sound is garnish: never let it break the fight.
    }
  }

  function noise(dur, vol, lowpass) {
    if (api.muted) return;
    const ctx = api.ensure();
    if (!ctx) return;
    try {
      const len = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass || 1800;
      const gain = ctx.createGain();
      gain.gain.value = vol || 0.2;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
    } catch {
      // See above.
    }
  }

  // play(name) — the one call combat.js and main.js use.
  api.play = function play(name) {
    if (api.muted) return;
    switch (name) {
      case 'swing':
        noise(0.09, 0.10, 2600);
        break;
      case 'hit':
        noise(0.10, 0.22, 1400);
        tone(160, 0.09, 'square', 0.14, 70);
        break;
      case 'heavyHit':
        noise(0.16, 0.30, 900);
        tone(110, 0.16, 'sawtooth', 0.16, 45);
        break;
      case 'block':
        tone(520, 0.06, 'square', 0.08, 380);
        noise(0.05, 0.08, 3200);
        break;
      case 'special':
        tone(320, 0.22, 'sawtooth', 0.10, 980);
        noise(0.18, 0.08, 4000);
        break;
      case 'deny':
        tone(140, 0.08, 'square', 0.08, 110);
        break;
      case 'bell':
        tone(880, 0.5, 'sine', 0.14, 880);
        tone(1320, 0.4, 'sine', 0.07);
        break;
      case 'ko':
        noise(0.5, 0.34, 500);
        tone(70, 0.5, 'sawtooth', 0.2, 30);
        break;
      case 'click':
        tone(700, 0.05, 'square', 0.08, 900);
        break;
      case 'taunt':
        tone(440, 0.12, 'triangle', 0.10, 660);
        break;
      default:
        break;
    }
  };

  return api;
}
