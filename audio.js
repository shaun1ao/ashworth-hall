// All sound is synthesised live with Web Audio: no sound files to load.
const Sound = (() => {
  let ctx, master, sfxBus, musBus, ambBus, noiseBuf, musicTimer, tense = false, crackleTimer;
  const set = { sfx: true, music: true };

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .8;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = gain(set.sfx ? .9 : 0); musBus = gain(set.music ? .5 : 0); ambBus = gain(set.sfx ? .5 : 0);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    wind(); music();
  }
  function gain(v, to = master) { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }

  function tone(f, t = 0, dur = .3, vol = .2, type = 'sine', bus = sfxBus, slide = 0, att = .005) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), s + dur);
    g.gain.setValueAtTime(.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + att);
    g.gain.exponentialRampToValueAtTime(.0001, s + dur);
    o.connect(g); g.connect(bus); o.start(s); o.stop(s + dur + .05);
  }
  function hiss(t = 0, dur = .2, vol = .2, freq = 1500, q = 1, type = 'bandpass', slide = 0, bus = sfxBus) {
    if (!ctx) return;
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), s = ctx.currentTime + t;
    n.buffer = noiseBuf; n.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, s);
    if (slide) f.frequency.exponentialRampToValueAtTime(slide, s + dur);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + Math.min(.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(.0001, s + dur);
    n.connect(f); f.connect(g); g.connect(bus); n.start(s, Math.random()); n.stop(s + dur + .05);
  }
  function piano(f, t = 0, vol = .22, dur = 1.6, bus = sfxBus) {
    tone(f, t, dur, vol, 'triangle', bus); tone(f * 2, t, dur * .6, vol * .3, 'sine', bus);
    tone(f * 3.01, t, dur * .3, vol * .12, 'sine', bus);
  }
  function bell(f, t = 0, vol = .2, dur = 2.5) {
    [1, 2.01, 2.8, 4.1].forEach((m, i) => tone(f * m, t, dur / (i + 1), vol / (i + 1), 'sine'));
  }

  function wind() {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(.16, ambBus), l = ctx.createOscillator(), lg = ctx.createGain();
    n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.6;
    l.frequency.value = .09; lg.gain.value = 190; l.connect(lg); lg.connect(f.frequency);
    n.connect(f); f.connect(g); n.start(); l.start();
  }
  function ambience(room) {
    clearInterval(crackleTimer);
    if (!ctx) return;
    if (['drawing', 'study', 'kitchen'].includes(room))
      crackleTimer = setInterval(() => { if (Math.random() < .5) hiss(0, .03 + Math.random() * .04, .25, 2200 + Math.random() * 2500, 3, 'bandpass', 0, ambBus); }, 170);
    else if (room === 'hall') { let k = 0; crackleTimer = setInterval(() => tone(k++ % 2 ? 900 : 1150, 0, .03, .05, 'square', ambBus), 1000); }
    else if (['conservatory', 'cellar'].includes(room))
      crackleTimer = setInterval(() => { if (Math.random() < .5) tone(900 + Math.random() * 500, 0, .14, .12, 'sine', ambBus, 1900); }, 900);
  }

  // A slow generative waltz in D minor; it darkens during confrontations.
  const calm = [[146.8, 349.2, 440], [116.5, 293.7, 349.2], [98, 293.7, 392], [110, 277.2, 329.6]];
  const dark = [[73.4, 233.1, 293.7], [77.8, 233.1, 311.1], [69.3, 220, 277.2], [73.4, 207.7, 293.7]];
  const tune = [587.3, 698.5, 659.3, 587.3, 880, 784, 698.5, 659.3, 554.4, 587.3];
  let bar = 0;
  function music() {
    const step = () => {
      if (!ctx || ctx.state !== 'running' || !set.music) return;
      const c = (tense ? dark : calm)[(bar >> 1) % 4], b = tense ? .5 : .72;
      piano(c[0], 0, .2, 2.4, musBus);
      piano(c[1], b, .08, 1.4, musBus); piano(c[2], b, .08, 1.4, musBus);
      piano(c[1], b * 2, .06, 1.2, musBus); piano(c[2], b * 2, .06, 1.2, musBus);
      if (!tense && Math.random() < .55) {
        const i = Math.floor(Math.random() * tune.length);
        piano(tune[i], Math.random() < .5 ? 0 : b, .1, 2, musBus);
        if (Math.random() < .5) piano(tune[(i + 1) % tune.length], b * 2, .08, 2, musBus);
      }
      if (tense) tone(c[0] / 2, 0, 1.6, .2, 'sawtooth', musBus, 0, .3);
      bar++;
    };
    const loop = () => { step(); musicTimer = setTimeout(loop, (tense ? .5 : .72) * 3000); };
    loop();
  }

  const fx = {
    click: () => { tone(520, 0, .05, .1, 'triangle'); hiss(0, .02, .08, 3000); },
    page: () => { hiss(0, .22, .22, 2600, .7, 'bandpass', 900); hiss(.12, .14, .12, 4200, .7); },
    door: () => { [0, .09, .2, .28].forEach((t, i) => tone(170 + i * 26, t, .13, .07, 'sawtooth', sfxBus, 120)); hiss(.42, .14, .5, 160, 1, 'lowpass'); },
    steps: () => [0, .3, .6].forEach(t => hiss(t, .08, .4, 190, 1, 'lowpass')),
    clue: () => { [587.3, 740, 880, 1174.7].forEach((f, i) => piano(f, i * .1, .16, 1.4)); },
    win: () => { [293.7, 370, 440, 587.3, 740, 880].forEach((f, i) => piano(f, i * .11, .2, 2)); hiss(.6, .7, .04, 7000); },
    bad: () => { tone(150, 0, .32, .3, 'triangle', sfxBus, 90); tone(158, 0, .32, .14, 'sawtooth', sfxBus, 84); },
    lock: () => { hiss(0, .03, .4, 2500, 4); hiss(.12, .05, .5, 900, 4); tone(200, .12, .1, .2, 'square'); },
    tick: () => { hiss(0, .018, .3, 3200, 5); },
    glass: () => { bell(1760, 0, .13, 1.6); },
    smash: () => { hiss(0, .45, .5, 5000, .6, 'highpass'); [2100, 2900, 3700, 2500, 4300].forEach((f, i) => tone(f, i * .05, .35, .09)); },
    match: () => { hiss(0, .5, .3, 3500, .7, 'bandpass', 900); },
    water: () => { for (let i = 0; i < 12; i++) tone(300 + Math.random() * 600, i * .07, .12, .09, 'sine', sfxBus, 900); hiss(0, 1, .14, 800, .6); },
    turn: () => { hiss(0, .07, .28, 700, 3); tone(110, 0, .08, .16, 'square'); },
    ring: () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { tone(1250, r * .9 + i * .05, .05, .12, 'square'); tone(1560, r * .9 + i * .05, .05, .08); } },
    dial: () => { for (let i = 0; i < 6; i++) hiss(i * .07, .025, .25, 2500, 5); },
    chime: () => { bell(330, 0, .25, 3); bell(262, .8, .25, 3); },
    toll: () => { bell(147, 0, .4, 5); },
    sting: () => { [73.4, 77.8, 110, 155.6].forEach(f => tone(f, 0, 2.2, .16, 'sawtooth', sfxBus, f * .97, .02)); hiss(0, .6, .3, 200, 1, 'lowpass'); },
    heart: () => { [0, .24, 1, 1.24].forEach(t => tone(62, t, .16, .6, 'sine', sfxBus, 40)); },
    paper: () => { hiss(0, .1, .25, 3500, .8); },
    scale: () => { bell(880, 0, .08, .8); hiss(0, .05, .15, 1200, 3); },
    blip: (p = 300) => tone(p, 0, .025, .022, 'triangle'),
  };
  const play = (n, a) => { if (ctx && set.sfx && fx[n]) fx[n](a); };
  return {
    start, play, ambience,
    note: f => { if (ctx && set.sfx) piano(f, 0, .32, 1.8); },
    tense: v => { tense = v; },
    set(k, v) {
      set[k] = v; if (!ctx) return;
      if (k === 'music') musBus.gain.value = v ? .5 : 0;
      else { sfxBus.gain.value = v ? .9 : 0; ambBus.gain.value = v ? .5 : 0; }
    },
    pause(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); },
  };
})();
