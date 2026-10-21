/** Helpers to turn the API's base64 audio into something the browser can play. */

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** Parse "audio/l16;codec=pcm;rate=24000" style mime types. */
export function parseMime(mime: string | undefined): { type: string; rate: number } {
  const [type, ...params] = (mime ?? 'audio/wav').split(';').map((s) => s.trim().toLowerCase());
  const rateParam = params.find((p) => p.startsWith('rate='));
  const rate = rateParam ? Number(rateParam.slice(5)) : 24000;
  return { type, rate: Number.isFinite(rate) && rate > 0 ? rate : 24000 };
}

/** Wrap headerless 16-bit mono PCM in a RIFF/WAV container. */
export function pcm16ToWav(pcm: Uint8Array, sampleRate: number, channels = 1): Uint8Array {
  const header = new ArrayBuffer(44);
  const v = new DataView(header);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
  };
  const byteRate = sampleRate * channels * 2;
  writeStr(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, byteRate, true);
  v.setUint16(32, channels * 2, true);
  v.setUint16(34, 16, true);
  writeStr(36, 'data');
  v.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length);
  out.set(new Uint8Array(header), 0);
  out.set(pcm, 44);
  return out;
}

/** Normalise whatever the model returned (WAV or raw L16) into a playable WAV blob. */
export function toWavBlob(data: Uint8Array, mime: string | undefined): { blob: Blob; sampleRate: number; seconds: number } {
  const { type, rate } = parseMime(mime);
  const isWav = type === 'audio/wav' || type === 'audio/x-wav' || (data.length > 4 && String.fromCharCode(...data.slice(0, 4)) === 'RIFF');
  const bytes = isWav ? data : pcm16ToWav(data, rate);
  const sampleRate = isWav ? readWavRate(bytes) ?? rate : rate;
  const pcmBytes = isWav ? Math.max(0, bytes.length - 44) : data.length;
  return {
    blob: new Blob([bytes as BlobPart], { type: 'audio/wav' }),
    sampleRate,
    seconds: pcmBytes / (sampleRate * 2),
  };
}

function readWavRate(bytes: Uint8Array): number | undefined {
  if (bytes.length < 28) return undefined;
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(24, true);
}

/**
 * Plays raw 16-bit PCM chunks as they arrive, gap-free, using the Web Audio API.
 * Used for the streaming demo.
 */
export class PcmStreamPlayer {
  private ctx: AudioContext;
  private nextTime = 0;
  private pending: Uint8Array | null = null;

  constructor(private readonly sampleRate = 24000) {
    this.ctx = new AudioContext({ sampleRate });
  }

  push(chunk: Uint8Array): void {
    let bytes = chunk;
    if (this.pending) {
      const merged = new Uint8Array(this.pending.length + chunk.length);
      merged.set(this.pending);
      merged.set(chunk, this.pending.length);
      bytes = merged;
      this.pending = null;
    }
    // Keep an odd trailing byte for the next chunk so samples stay aligned.
    if (bytes.length % 2 === 1) {
      this.pending = bytes.slice(bytes.length - 1);
      bytes = bytes.slice(0, bytes.length - 1);
    }
    const samples = bytes.length / 2;
    if (samples === 0) return;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const buffer = this.ctx.createBuffer(1, samples, this.sampleRate);
    const ch = buffer.getChannelData(0);
    for (let i = 0; i < samples; i++) ch[i] = view.getInt16(i * 2, true) / 32768;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.ctx.destination);
    const start = Math.max(this.ctx.currentTime + 0.05, this.nextTime);
    src.start(start);
    this.nextTime = start + buffer.duration;
  }

  /** Seconds until the scheduled audio finishes. */
  remaining(): number {
    return Math.max(0, this.nextTime - this.ctx.currentTime);
  }

  async close(): Promise<void> {
    await this.ctx.close();
  }
}
