const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Two bands of stereo noise drift independently, like wind in distant trees. */
function breeze(ctx: AudioContext, output: AudioNode) {
  const buffer = ctx.createBuffer(2, 6 * ctx.sampleRate, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] = between(-1, 1);
  }
  const noise = new AudioBufferSourceNode(ctx, { buffer, loop: true });
  const air = new BiquadFilterNode(ctx, { type: "highpass", frequency: 105 });
  noise.connect(air);
  for (const [center, rate, level] of [[350, 0.053, 0.3], [2600, 0.093, 0.025]]) {
    const band = new BiquadFilterNode(ctx, { type: "bandpass", frequency: center, Q: 0.85 });
    const volume = new GainNode(ctx, { gain: level });
    const softness = new BiquadFilterNode(ctx, { frequency: center * 2.5, Q: -3 });
    air.connect(band).connect(softness).connect(volume).connect(output);

    const gust = new OscillatorNode(ctx, { frequency: rate });
    gust.connect(new GainNode(ctx, { gain: level * 0.39 })).connect(volume.gain);
    gust.connect(new GainNode(ctx, { gain: center * 0.27 })).connect(band.frequency);
    gust.start();
  }
  noise.start();
}

function calls(ctx: AudioContext, output: AudioNode) {
  // A soft, filtered reflection keeps the whistles and bells in the distance.
  const field = new GainNode(ctx, { gain: 1 });
  const echo = new DelayNode(ctx, { delayTime: 0.165 });
  const reflection = new GainNode(ctx, { gain: 0.2 });
  field.connect(output);
  field.connect(echo).connect(new BiquadFilterNode(ctx, { frequency: 2600 })).connect(reflection);
  reflection.connect(output);
  reflection.connect(echo);

  function note(time: number, pitch: number, pan: number, peak: number, length: number, hold = 0) {
    const tone = new OscillatorNode(ctx, { frequency: pitch });
    const envelope = new GainNode(ctx);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(peak, time + length * 0.08);
    envelope.gain.setValueAtTime(peak, time + length * 0.08 + hold);
    envelope.gain.exponentialRampToValueAtTime(0.00001, time + length);
    tone.connect(envelope).connect(new StereoPannerNode(ctx, { pan })).connect(field);
    tone.start(time);
    tone.stop(time + length);
    return tone.frequency;
  }

  let bird = ctx.currentTime + 2.6;
  let chime = ctx.currentTime + 0.25;
  return () => {
    // Schedule against the audio clock so the scene freezes when the tab is hidden.
    const horizon = ctx.currentTime + 6;
    if (bird < horizon) {
      const pan = between(-0.85, 0.85);
      const pitch = between(1750, 2620);
      const count = Math.floor(between(2, 5));
      for (let i = 0; i < count; i++) {
        const start = pitch * between(0.91, 1.1);
        const frequency = note(bird, start, pan, between(0.034, 0.064), 0.28, between(0.02, 0.055));
        frequency.setValueAtTime(start, bird);
        frequency.exponentialRampToValueAtTime(start * between(1.13, 1.34), bird + 0.047);
        frequency.exponentialRampToValueAtTime(start * between(0.87, 1.1), bird + 0.13);
        bird += between(0.14, 0.27);
      }
      bird += between(8, 18);
    }
    if (chime < horizon) {
      const pitch = [392, 440, 587.33, 659.25, 783.99][Math.floor(Math.random() * 5)];
      const pan = between(-0.4, 0.4);
      note(chime, pitch, pan, 0.066, 4.8);
      note(chime, pitch * 2.006, -pan, 0.014, 2.1);
      note(chime, pitch * 3.02, pan, 0.006, 0.8);
      chime += between(32, 58);
    }
  };
}

/** Call only inside a user gesture. Returns the teardown for this playback session. */
export function playWoodland(onError: () => void) {
  const ctx = new AudioContext({ latencyHint: "playback" });
  const master = new GainNode(ctx, { gain: 0 });
  master.connect(ctx.destination);
  breeze(ctx, master);
  const schedule = calls(ctx, master);
  let timer: number | undefined;
  let stopped = false;

  function syncVisibility() {
    window.clearInterval(timer);
    if (document.hidden) {
      master.gain.setValueAtTime(0, ctx.currentTime);
      void ctx.suspend();
      return;
    }
    void ctx.resume().catch(() => {
      if (!stopped) onError();
    });
    master.gain.setTargetAtTime(0.25, ctx.currentTime, 0.16);
    schedule();
    timer = window.setInterval(schedule, 4000);
  }

  document.addEventListener("visibilitychange", syncVisibility);
  syncVisibility();
  return () => {
    stopped = true;
    document.removeEventListener("visibilitychange", syncVisibility);
    window.clearInterval(timer);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.024);
    window.setTimeout(() => void ctx.close(), 165);
  };
}
