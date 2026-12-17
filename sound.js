(() => {
  // Four bars of 6/8. Each note is [eighth, MIDI pitch, length, level].
  // The pickup and the answering notes overlap on the same clock.
  const keys = [
    [0,43,7,.105],[0,59,6,.065],[0,62,5,.16],[1,66,4,.13],[2,69,6,.15],
    [4,71,5,.14],[5,69,4,.105],[6,45,7,.11],[6,61,5,.07],[6,64,6,.15],
    [8,69,5,.15],[9,71,4,.12],[11,73,4,.12],[12,74,6,.14],[14,69,4,.12]
  ];
  const winds = [
    [8,52,4,.06],[8,66,3,.095],[10,64,2.5,.11],
    [12,50,7,.085],[12,57,6,.05],[12,69,3,.12],[14,66,3,.11],
    [16,64,2,.10],[17,61,1.5,.075],[18,38,6,.09],[18,57,6,.055],
    [18,62,3,.12],[20,66,2,.085],[21,62,3,.115]
  ];

  function score(ctx, start, seconds) {
    const curve = Float32Array.from({ length: 129 }, (_, i) => Math.sin(i * Math.PI / 256));
    const mid = start + 3;
    let last;
    for (const notes of [keys, winds]) {
      const airy = notes === winds;
      const bus = ctx.createGain();
      bus.connect(ctx.destination);
      bus.gain.setValueAtTime(airy ? 0 : 1, start);
      if (seconds) {
        bus.gain.setValueCurveAtTime(airy ? curve : curve.slice().reverse(), mid - seconds / 2, seconds);
      } else {
        // A few milliseconds on each side of the cut prevent clicks without overlapping.
        bus.gain.setValueAtTime(airy ? 0 : 1, airy ? mid : mid - .004);
        bus.gain.linearRampToValueAtTime(airy ? 1 : 0, airy ? mid + .004 : mid);
      }
      const partials = airy ? [0,1,.06,.18,.02] : [0,1,.37,.07,.095];
      const wave = ctx.createPeriodicWave(new Float32Array(5), new Float32Array(partials));
      for (const [beat, pitch, length, level] of notes) {
        const tone = ctx.createOscillator();
        const env = ctx.createGain();
        const at = start + beat / 4;
        const end = at + length / 4;
        tone.setPeriodicWave(wave);
        tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(level, at + (airy ? .054 : .008));
        env.gain.exponentialRampToValueAtTime(level * (airy ? .65 : .012), end - (airy ? .23 : .04));
        env.gain.linearRampToValueAtTime(0, end);
        tone.connect(env).connect(bus);
        tone.start(at);
        tone.stop(end);
        last = tone;
      }
    }
    return last;
  }

  let active;
  function stop() {
    if (!active) return;
    const { ctx, frame, cancel } = active;
    active = null;
    cancelAnimationFrame(frame);
    cancel();
    ctx.close().catch(() => {});
  }

  async function play(seconds, onTick, onEnd) {
    stop();
    if (![0, 1, 2].includes(seconds)) throw new RangeError('淡化时间应为 0、1 或 2 秒');
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const run = active = { ctx };
    let timer;
    try {
      const guard = new Promise((resolve, reject) => {
        run.cancel = resolve;
        timer = setTimeout(() => reject(new Error('无法启动音频')), 3000);
      });
      await Promise.race([ctx.resume(), guard]);
      if (active !== run) return;
      const start = ctx.currentTime + .025;
      const tail = score(ctx, start, seconds);
      tail.onended = () => {
        if (active !== run) return;
        onTick?.(1);
        if (active !== run) return;
        stop();
        onEnd?.();
      };
      function tick() {
        if (active !== run || ctx.currentTime >= start + 6) return;
        run.frame = requestAnimationFrame(tick);
        onTick?.(Math.max(0, (ctx.currentTime - start) / 6));
      }
      tick();
    } catch (error) {
      if (active !== run) return;
      stop();
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  window.phraseAudio = { play, stop };
  window.addEventListener('pagehide', stop);
})();
