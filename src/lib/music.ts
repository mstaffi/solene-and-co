import type { MusicConfig } from "./types";

function frequency(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AmbientPlayer {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private nextBarTime = 0;
  private bar = 0;
  private config: MusicConfig | null = null;

  get playing() {
    return this.timer !== null;
  }

  start(config: MusicConfig) {
    if (this.timer !== null) return;
    this.config = config;
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);
    }
    const context = this.context;
    const master = this.master!;
    void context.resume();
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0.55, context.currentTime, 0.6);
    this.nextBarTime = context.currentTime + 0.1;
    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 250);
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.25);
    }
  }

  dispose() {
    this.stop();
    const context = this.context;
    this.context = null;
    this.master = null;
    if (context) window.setTimeout(() => void context.close(), 800);
  }

  private schedule() {
    const context = this.context;
    const config = this.config;
    if (!context || !config) return;
    const barLength = (60 / config.bpm) * 4;
    while (this.nextBarTime < context.currentTime + 1.5) {
      const chord = config.chords[this.bar % config.chords.length];
      this.playBar(chord, this.nextBarTime, barLength, config.wave, config.bell ?? false);
      this.nextBarTime += barLength;
      this.bar += 1;
    }
  }

  private voice(midi: number, start: number, length: number, peak: number, wave: OscillatorType, attack: number) {
    const context = this.context!;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency(midi);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain);
    gain.connect(this.master!);
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
  }

  private playBar(chord: number[], start: number, length: number, wave: OscillatorType, bell: boolean) {
    for (const note of chord) {
      this.voice(note, start, length * 1.05, bell ? 0.02 : 0.035, "sine", 0.8);
    }
    const step = length / 8;
    const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
    pattern.forEach((index, i) => {
      const note = chord[index % chord.length] + 12;
      this.voice(note, start + i * step, step * 3, 0.05, wave, 0.01);
    });
    if (bell) {
      [3, 2, 3, 1].forEach((index, i) => {
        this.voice(chord[index % chord.length] + 24, start + i * step * 2 + step, step * 2.5, 0.03, "sine", 0.005);
      });
    }
  }
}
