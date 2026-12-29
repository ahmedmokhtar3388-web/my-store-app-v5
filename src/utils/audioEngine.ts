// Gentle procedural Web Audio API ambient museum pad (Hijaz-inspired harmonic drone)
class MuseumAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  private isPlaying = false;

  public start(): boolean {
    if (this.isPlaying) return true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 2.2);

      // Soft warm low-pass filter so sound feels like a serene cathedral/museum atrium
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, this.ctx.currentTime);
      filter.Q.setValueAtTime(0.8, this.ctx.currentTime);

      filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // D Hijaz / Phrygian-inspired serene chord drone (D2, A2, D3, F#3 softly detuned)
      const freqs = [73.42, 110.0, 146.83, 185.0];
      const types: OscillatorType[] = ['sine', 'triangle', 'sine', 'sine'];
      const vols = [0.42, 0.22, 0.2, 0.08];

      this.oscs = freqs.map((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const oscGain = this.ctx!.createGain();
        osc.type = types[idx];
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, this.ctx!.currentTime);

        // Very slow breathing modulation
        const lfo = this.ctx!.createOscillator();
        const lfoGain = this.ctx!.createGain();
        lfo.frequency.setValueAtTime(0.06 + idx * 0.017, this.ctx!.currentTime);
        lfoGain.gain.setValueAtTime(0.03 * vols[idx], this.ctx!.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(oscGain.gain);
        lfo.start();
        this.oscs.push(lfo);

        oscGain.gain.setValueAtTime(vols[idx], this.ctx!.currentTime);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      this.isPlaying = true;
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) {
      this.isPlaying = false;
      return;
    }
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      const oldCtx = this.ctx;
      const oldOscs = this.oscs;
      setTimeout(() => {
        oldOscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // already stopped
          }
        });
        oldCtx.close().catch(() => {});
      }, 650);
    } catch {
      // ignore teardown errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.oscs = [];
    this.isPlaying = false;
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const ambientAudio = new MuseumAmbientAudio();
