/**
 * Royal Wedding Web Audio Engine
 * Synthesizes soothing, realistic Indian classical wedding melodies (dummy music tracks)
 * using Web Audio API: Tanpura drone, Temple Brass Bells, Bansuri/Flute & Shehnai/Veena voices,
 * with warm convolution-free algorithmic feedback reverb. Zero external MP3 dependencies!
 */
class RoyalAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.isPlaying = false;
    this.trackIndex = 0;
    this.melodyTimer = null;
    this.droneOscs = [];
    this.step = 0;
    this.tracks = [
      {
        name: "Mangala Dhun",
        subtitle: "Bansuri & Tanpura",
        // Raga Yaman inspired (Sa, Re, Ga, Ma#, Pa, Dha, Ni, Sa') in C4
        root: 261.63,
        tempo: 620,
        wave: "sine",
        filterFreq: 1450,
        attack: 0.14,
        release: 1.25,
        pattern: [
          0, 2, 4, 6, 7, null, 6, 4,
          4, 5, 6, 7, 9, null, 7, 6,
          4, 2, 0, null, 2, 4, 6, 4,
          2, 1, 0, null, -1, 0, null, null
        ],
        ratios: {
          "-1": 246.94 / 261.63,
          0: 1,
          1: 1.1225,
          2: 1.2599,
          4: 1.4983,
          5: 1.4142, // tivra Ma
          6: 1.6818,
          7: 1.8877,
          9: 2.0
        }
      },
      {
        name: "Shehnai Sunrise",
        subtitle: "Royal Wedding Raga",
        // Raga Bhupali pentatonic (Sa, Re, Ga, Pa, Dha, Sa') in D4
        root: 293.66,
        tempo: 500,
        wave: "triangle",
        filterFreq: 1800,
        attack: 0.08,
        release: 0.85,
        pattern: [
          0, 1, 2, 4, 5, 4, 2, 1,
          2, 4, 5, 7, 5, null, 4, 2,
          4, 5, 7, 5, 4, 2, 1, 0,
          1, 2, 4, 2, 1, 0, null, null
        ],
        ratios: {
          0: 1,
          1: 1.1225,
          2: 1.2599,
          4: 1.4983,
          5: 1.6818,
          7: 2.0
        }
      },
      {
        name: "Temple Evening",
        subtitle: "Veena & Chimes",
        // Raga Hamsadhwani (Sa, Re, Ga, Pa, Ni, Sa') in F4
        root: 349.23,
        tempo: 720,
        wave: "triangle",
        filterFreq: 1200,
        attack: 0.03,
        release: 1.6,
        pattern: [
          0, null, 2, 4, 6, null, 7, null,
          6, 4, 2, null, 1, 2, 4, null,
          0, 1, 2, 4, 2, 1, 0, null,
          -1, 0, 1, 0, null, null, null, null
        ],
        ratios: {
          "-1": 0.9438,
          0: 1,
          1: 1.1225,
          2: 1.2599,
          4: 1.4983,
          6: 1.8877,
          7: 2.0
        }
      }
    ];
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.28;

    // Gentle warm low-pass for lush acoustic smoothness
    const masterFilter = this.ctx.createBiquadFilter();
    masterFilter.type = "lowpass";
    masterFilter.frequency.value = 2600;
    masterFilter.Q.value = 0.7;

    // Simple silky delay-feedback reverb
    this.reverb = this.ctx.createDelay(1.0);
    this.reverb.delayTime.value = 0.34;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.38;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.32;
    const damp = this.ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 1500;

    this.master.connect(masterFilter);
    masterFilter.connect(this.ctx.destination);

    this.reverb.connect(damp);
    damp.connect(fb);
    fb.connect(this.reverb);
    damp.connect(wet);
    wet.connect(masterFilter);
  }

  ringTempleBell(intensity = 0.5) {
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const partials = [
        { freq: 523.25, gain: 0.24, decay: 2.9 },
        { freq: 1046.5, gain: 0.14, decay: 2.1 },
        { freq: 1567.98, gain: 0.09, decay: 1.5 },
        { freq: 2093.0, gain: 0.05, decay: 1.1 },
        { freq: 2793.8, gain: 0.025, decay: 0.75 }
      ];
      partials.forEach((p) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(p.freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(p.gain * intensity, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
        osc.connect(g);
        g.connect(this.master);
        g.connect(this.reverb);
        osc.start(now);
        osc.stop(now + p.decay + 0.05);
      });
    } catch (_) {}
  }

  playSparkleChime() {
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        const t = now + idx * 0.06;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.075, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(g);
        g.connect(this.reverb);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    } catch (_) {}
  }

  startDrone(rootFreq) {
    this.stopDrone();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Warm Tanpura Sa-Pa-Sa drone
    const freqs = [rootFreq / 2, rootFreq * 0.74915, rootFreq];
    freqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const g = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = i === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now);

      lfo.type = "sine";
      lfo.frequency.value = 0.25 + i * 0.12;
      lfoGain.gain.value = 0.012;
      lfo.connect(lfoGain);

      filter.type = "lowpass";
      filter.frequency.value = 420 + i * 160;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.045 : 0.032, now + 1.2);
      lfoGain.connect(g.gain);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.master);

      osc.start(now);
      lfo.start(now);
      this.droneOscs.push({ osc, lfo, gain: g });
    });
  }

  stopDrone() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.droneOscs.forEach(({ osc, lfo, gain }) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.2);
        osc.stop(now + 0.7);
        lfo.stop(now + 0.7);
      } catch (_) {}
    });
    this.droneOscs = [];
  }

  playNote(track, ratioKey) {
    if (!this.ctx || !this.isPlaying) return;
    const ratio = track.ratios[String(ratioKey)];
    if (!ratio) return;
    const now = this.ctx.currentTime;
    const freq = track.root * ratio;

    const osc = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = track.wave;
    osc.frequency.setValueAtTime(freq, now);

    vibrato.type = "sine";
    vibrato.frequency.value = 4.6;
    vibGain.gain.setValueAtTime(0.0, now);
    vibGain.gain.linearRampToValueAtTime(freq * 0.006, now + 0.18);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(track.filterFreq, now);
    filter.Q.value = 1.2;

    const dur = track.tempo / 1000;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + track.attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + track.release);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);

    osc.start(now);
    vibrato.start(now);
    const stopAt = now + dur + track.release + 0.1;
    osc.stop(stopAt);
    vibrato.stop(stopAt);
  }

  start() {
    this.ensureContext();
    if (!this.ctx) return false;
    if (this.isPlaying) return true;
    this.isPlaying = true;
    const track = this.tracks[this.trackIndex];
    this.startDrone(track.root);
    this.step = 0;

    const tick = () => {
      if (!this.isPlaying) return;
      const t = this.tracks[this.trackIndex];
      const note = t.pattern[this.step % t.pattern.length];
      if (note !== null && note !== undefined) {
        this.playNote(t, note);
      }
      // Subtle soft ghungroo/bell accent on phrase start
      if (this.step % 16 === 0 && this.step > 0) {
        this.ringTempleBell(0.16);
      }
      this.step++;
      this.melodyTimer = setTimeout(tick, t.tempo);
    };
    tick();
    return true;
  }

  stop() {
    this.isPlaying = false;
    if (this.melodyTimer) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    this.stopDrone();
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  setTrack(index) {
    this.trackIndex = (index + this.tracks.length) % this.tracks.length;
    if (this.isPlaying) {
      this.stop();
      this.start();
    }
    return this.tracks[this.trackIndex];
  }

  getCurrentTrack() {
    return this.tracks[this.trackIndex];
  }
}

window.royalAudio = new RoyalAudioEngine();
