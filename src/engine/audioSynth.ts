/**
 * Web Audio API Synth Engine for Real-Time Photonic SDR Audio Monitoring
 */

export function safeCloseAudioContext(ctx: AudioContext | null | undefined): void {
  if (!ctx || ctx.state === 'closed') return;
  try {
    Promise.resolve(ctx.close()).catch(() => {});
  } catch {
    // Ignore synchronous InvalidStateError if already closed
  }
}

export class AudioSynthEngine {
  private ctx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;

  private initCtx() {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public playBuffer(
    samples: Float32Array,
    sampleRate: number = 44100,
    volume: number = 0.5,
    loop: boolean = false,
    onEnded?: () => void
  ) {
    this.initCtx();
    if (!this.ctx) return;

    this.stop();

    // Create AudioBuffer
    const audioBuf = this.ctx.createBuffer(1, samples.length, sampleRate);
    const channelData = audioBuf.getChannelData(0);

    // Normalize samples to prevent clipping
    let maxAbs = 0;
    for (let i = 0; i < samples.length; i++) {
      const a = Math.abs(samples[i]);
      if (a > maxAbs) maxAbs = a;
    }
    const scale = maxAbs > 0 ? 0.9 / maxAbs : 1.0;

    for (let i = 0; i < samples.length; i++) {
      channelData[i] = samples[i] * scale;
    }

    // Source & Gain
    const source = this.ctx.createBufferSource();
    source.buffer = audioBuf;
    source.loop = loop;

    const gain = this.ctx.createGain();
    gain.gain.value = volume;

    source.connect(gain);
    gain.connect(this.ctx.destination);

    source.onended = () => {
      this.isPlaying = false;
      if (onEnded) onEnded();
    };

    source.start(0);
    this.currentSource = source;
    this.gainNode = gain;
    this.isPlaying = true;
  }

  public setVolume(volume: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
    }
  }

  public stop() {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.currentSource = null;
    }
    this.isPlaying = false;
  }

  public getPlayingState(): boolean {
    return this.isPlaying;
  }
}

export const globalAudioSynth = new AudioSynthEngine();
