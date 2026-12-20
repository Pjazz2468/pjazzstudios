/* pjazzstudios stem player
 * Plays several stem tracks in sync, with per-track mute / solo / volume and
 * master speed (tempo) and key (semitones) that change independently.
 * Key shifting runs SoundTouch in an AudioWorklet (MPL-2.0, js/vendor/).
 * Tracks stream through <audio> elements, so long stems start without a full download.
 */
import { SoundTouchNode } from './vendor/soundtouch-node.js';

const DRIFT = 0.045; // seconds a track may wander from the lead before it is pulled back

export class StemPlayer extends EventTarget {
  constructor({ previewSeconds = 0 } = {}) {
    super();
    this.tracks = [];
    this.tempo = 1;
    this.semitones = 0;
    this.previewSeconds = previewSeconds; // 0 = no limit
    this.ctx = null;
    this.st = null;
    this.keyShift = false; // true once the worklet is running
    this.playing = false;
    this._tick = this._tick.bind(this);
  }

  /** tracks: [{ name, url }] — url may be a remote file or a blob: URL from the visitor's phone */
  load(list) {
    this.stop();
    this.tracks.forEach((t) => { t.el.src = ''; t.el.remove?.(); if (t.url?.startsWith('blob:')) URL.revokeObjectURL(t.url); });
    this.tracks = list.map((t, i) => {
      const el = new Audio();
      el.preload = 'auto';
      if (!t.url.startsWith('blob:')) el.crossOrigin = 'anonymous';
      // with the key-shift engine the browser must not correct pitch itself; without it, it should
      const keep = !!this.ctx && !this.keyShift;
      el.preservesPitch = keep; el.mozPreservesPitch = keep; el.webkitPreservesPitch = keep;
      el.src = t.url;
      const track = { id: i, name: t.name, url: t.url, el, gain: null, volume: 1, muted: false, solo: false, ready: false, error: false };
      el.addEventListener('canplay', () => { track.ready = true; this._emit('tracks'); }, { once: true });
      el.addEventListener('error', () => { track.error = true; this._emit('tracks'); });
      el.addEventListener('loadedmetadata', () => this._emit('time'));
      if (i === 0) el.addEventListener('ended', () => { this.pause(true); this._emit('ended'); });
      return track;
    });
    if (this.ctx) { this.tracks.forEach((t) => this._wire(t)); this._applyRate(); }
    this._emit('tracks'); this._emit('time');
  }

  get lead() { return this.tracks.find((t) => !t.error)?.el || null; }
  get duration() {
    const d = Math.max(0, ...this.tracks.map((t) => (isFinite(t.el.duration) ? t.el.duration : 0)));
    return this.previewSeconds ? Math.min(d, this.previewSeconds) : d;
  }
  get currentTime() { return this.lead ? this.lead.currentTime : 0; }

  async _ensureContext() {
    if (this.ctx) { if (this.ctx.state === 'suspended') await this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'playback' });
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    try {
      if (!this.ctx.audioWorklet) throw new Error('no worklet');
      await SoundTouchNode.register(this.ctx, new URL('./vendor/soundtouch-processor.js', import.meta.url).href);
      this.st = new SoundTouchNode({ context: this.ctx });
      this.st.connect(this.master);
      this.keyShift = true;
    } catch {
      // Without AudioWorklet: speed still works (browser keeps the pitch), key change is unavailable.
      this.st = null; this.keyShift = false;
      this.tracks.forEach((t) => { t.el.preservesPitch = true; t.el.webkitPreservesPitch = true; });
    }
    this.tracks.forEach((t) => this._wire(t));
    this._applyRate();
    this._emit('engine');
  }

  _wire(t) {
    if (t.gain) return;
    try {
      const src = this.ctx.createMediaElementSource(t.el);
      t.gain = this.ctx.createGain();
      src.connect(t.gain).connect(this.st || this.master);
    } catch { /* already wired */ }
    this._applyGains();
  }

  _applyGains() {
    const anySolo = this.tracks.some((t) => t.solo);
    this.tracks.forEach((t) => {
      const audible = !t.muted && (!anySolo || t.solo);
      const v = audible ? t.volume : 0;
      if (t.gain) t.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.015);
      else t.el.volume = v;
    });
  }

  _applyRate() {
    this.tracks.forEach((t) => { t.el.playbackRate = this.tempo; });
    if (this.st) {
      this.st.playbackRate.value = this.tempo;
      this.st.pitchSemitones.value = this.semitones;
    }
  }

  async play() {
    if (!this.tracks.length) return;
    await this._ensureContext();
    let t = this.currentTime;
    if (this.previewSeconds && t >= this.previewSeconds - 0.05) t = 0;
    this.tracks.forEach((tr) => { if (!tr.error) tr.el.currentTime = t; });
    await Promise.allSettled(this.tracks.filter((tr) => !tr.error).map((tr) => tr.el.play()));
    this.playing = true;
    this._emit('state');
    requestAnimationFrame(this._tick);
  }

  pause(ended = false) {
    this.tracks.forEach((t) => t.el.pause());
    this.playing = false;
    if (ended) this.seek(0);
    this._emit('state');
  }
  stop() { this.pause(); }
  toggle() { return this.playing ? this.pause() : this.play(); }

  seek(seconds) {
    const t = Math.max(0, Math.min(seconds, this.duration || 0));
    this.tracks.forEach((tr) => { if (!tr.error) tr.el.currentTime = t; });
    this._emit('time');
  }

  setTempo(x) { this.tempo = Math.max(0.5, Math.min(1.5, x)); this._applyRate(); this._emit('settings'); }
  setSemitones(n) { this.semitones = Math.max(-12, Math.min(12, Math.round(n))); this._applyRate(); this._emit('settings'); }
  setVolume(i, v) { this.tracks[i].volume = v; this._applyGains(); }
  setMuted(i, m) { this.tracks[i].muted = m; this._applyGains(); this._emit('tracks'); }
  setSolo(i, s) { this.tracks[i].solo = s; this._applyGains(); this._emit('tracks'); }

  _tick() {
    if (!this.playing) return;
    const lead = this.lead;
    if (lead) {
      const t = lead.currentTime;
      for (const tr of this.tracks) {
        if (tr.el === lead || tr.error || tr.el.ended) continue;
        if (Math.abs(tr.el.currentTime - t) > DRIFT * this.tempo) tr.el.currentTime = t;
      }
      if (this.previewSeconds && t >= this.previewSeconds) { this.pause(); this.seek(0); this._emit('preview-end'); }
    }
    this._emit('time');
    requestAnimationFrame(this._tick);
  }

  _emit(type) { this.dispatchEvent(new Event(type)); }
}

/* Key names, so a +2 shift on a song in G reads "A". */
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const INDEX = { C: 0, 'B#': 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, F: 5, 'E#': 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11 };

export function transposeKey(key, semitones) {
  const m = String(key || '').trim().match(/^([A-Ga-g])([#b♯♭]?)(.*)$/);
  if (!m) return '';
  const root = m[1].toUpperCase() + m[2].replace('♯', '#').replace('♭', 'b');
  const i = INDEX[root];
  if (i === undefined) return '';
  const n = (((i + semitones) % 12) + 12) % 12;
  const useFlats = /b/.test(root) || ['F'].includes(root);
  return (useFlats ? FLATS : SHARPS)[n] + m[3];
}

/* Keep the screen on while stems play, so the phone doesn't lock mid-song on stage. */
export function keepAwake(player) {
  if (!('wakeLock' in navigator)) return;
  let lock = null;
  const take = async () => { try { if (!lock && player.playing && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => (lock = null)); } } catch {} };
  const drop = () => { if (lock) { lock.release().catch(() => {}); lock = null; } };
  player.addEventListener('state', () => (player.playing ? take() : drop()));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') take(); });
}
