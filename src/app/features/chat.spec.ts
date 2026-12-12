import { TestBed } from '@angular/core/testing';
import { Chat } from './chat';

class FakeRecorder {
  static instances: FakeRecorder[] = [];
  static isTypeSupported = () => false;
  mimeType = 'audio/webm';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  started = false;
  constructor(readonly stream: MediaStream) {
    FakeRecorder.instances.push(this);
  }
  start(): void {
    this.started = true;
  }
  stop(): void {
    this.started = false;
    this.onstop?.();
  }
}

function fakeStream() {
  const track = { stop: vi.fn() };
  return { track, stream: { getTracks: () => [track] } as unknown as MediaStream };
}

/** getUserMedia that resolves only when the test says so, like a slow mic or a permission prompt. */
function slowMic() {
  const { track, stream } = fakeStream();
  const pending: (() => void)[] = [];
  const getUserMedia = vi.fn(() => new Promise<MediaStream>((resolve) => pending.push(() => resolve(stream))));
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
  return { track, getUserMedia, open: () => pending.splice(0).forEach((open) => open()) };
}

describe('Chat push to talk', () => {
  let chat: Chat;
  const recording = () => (chat as unknown as { recording: () => boolean }).recording();

  beforeEach(() => {
    FakeRecorder.instances = [];
    vi.stubGlobal('MediaRecorder', FakeRecorder);
    chat = TestBed.createComponent(Chat).componentInstance;
  });

  afterEach(() => vi.unstubAllGlobals());

  it('records while held and stops the mic on release', async () => {
    const mic = slowMic();
    const started = chat.startRecording();
    mic.open();
    await started;
    expect(recording()).toBe(true);
    expect(FakeRecorder.instances[0].started).toBe(true);

    chat.stopRecording();
    expect(recording()).toBe(false);
    expect(mic.track.stop).toHaveBeenCalled();
  });

  it('does not start recording when released before the mic opens', async () => {
    const mic = slowMic();
    const started = chat.startRecording();
    chat.stopRecording();
    mic.open();
    await started;

    expect(recording()).toBe(false);
    expect(FakeRecorder.instances).toHaveLength(0);
    expect(mic.track.stop).toHaveBeenCalled();
  });

  it('opens the mic once while a press is still opening it', async () => {
    const mic = slowMic();
    const first = chat.startRecording();
    const repeat = chat.startRecording(); // e.g. space bar auto-repeat
    mic.open();
    await Promise.all([first, repeat]);

    expect(mic.getUserMedia).toHaveBeenCalledTimes(1);
    expect(FakeRecorder.instances).toHaveLength(1);
    chat.stopRecording();
  });
});
