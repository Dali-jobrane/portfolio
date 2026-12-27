/* Paper and paint noises, made on the fly. Nothing plays before the visitor touches the page. */
let ac = null, out = null, ear = null, talking = null, noise = null, on = true;
try { on = localStorage.getItem('sound') !== 'off'; } catch {}

function boot() {
  if (ac || !on) return ac;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  ac = new C(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
  ear = ac.createAnalyser(); ear.fftSize = 512; ear.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ac;
}
function burst(when, len, freq, q, vol, type = 'bandpass', rate = 1) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; s.playbackRate.value = rate; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + Math.min(.006, len * .3)); g.gain.exponentialRampToValueAtTime(.0004, when + len);
  s.connect(f); f.connect(g); g.connect(out); s.start(when, Math.random() * 1.5, len + .02);
}
const ready = () => on && boot() && (ac.state === 'running' || (ac.resume(), true));

export const sound = {
  get on() { return on; },
  toggle() { on = !on; try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {} if (!on && ac) { this.hush(); ac.close(); ac = null; } return on; },
  wake() { if (on && navigator.userActivation?.hasBeenActive !== false) boot(); },
  /* a rip: many tiny snaps over a rising hiss */
  tear(len = .55, vol = .5) {
    if (!ready()) return; const t = ac.currentTime;
    burst(t, len * 1.1, 3200, .5, .10 * vol, 'highpass');
    const n = Math.round(len * 90);
    for (let i = 0; i < n; i++) { const k = Math.random(); burst(t + k * len, .008 + Math.random() * .02, 1500 + 4200 * k + Math.random() * 1800, 1.2, (.12 + Math.random() * .35) * vol, 'bandpass', .8 + Math.random() * .6); }
  },
  crackle(v) { if (ac && on && ac.state === 'running') burst(ac.currentTime, .012 + Math.random() * .02, 1800 + Math.random() * 4200, 1.1, Math.min(.35, .06 + v * .3)); },
  slap(vol = .5) { if (!ready()) return; const t = ac.currentTime; burst(t, .09, 260, .8, .8 * vol, 'lowpass'); burst(t, .05, 2400, .7, .16 * vol); },
  roll(len = .5, vol = .3) { if (!ready()) return; const t = ac.currentTime; for (let i = 0; i < 9; i++) burst(t + i / 9 * len, len / 6, 700 + i * 150, .7, .16 * vol); },
  brush(v) { if (ac && on && ac.state === 'running') burst(ac.currentTime, .07, 900 + v * 1400, .6, Math.min(.10, .02 + v * .05)); },
  /* the cat's voice; needs the touch that starts the tour */
  unlock() { if (!on) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} if (boot()) ac.resume(); },
  async load(url) {
    if (!on || !boot()) return null; const a = ac;
    const b = await (await fetch(url)).arrayBuffer(); return new Promise((ok, no) => a.decodeAudioData(b, ok, no));
  },
  speak(buffer) { this.hush(); if (!on || !ac || !buffer) return false; talking = ac.createBufferSource(); talking.buffer = buffer; talking.connect(ear); talking.start(); return true; },
  hush() { try { talking?.stop(); } catch {} talking = null; },
  level() { if (!ac || !talking) return 0; const d = new Uint8Array(512); ear.getByteTimeDomainData(d); let s = 0; for (const v of d) s += (v - 128) ** 2; return Math.min(1, Math.sqrt(s / 512) / 26); },
  sleep(v) { if (ac) v ? ac.suspend() : ac.resume(); }
};
