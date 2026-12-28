const maxAudioWait = 300;
const audioLead = 0.12;

interface ReadySound {
  context: AudioContext;
  buffer: AudioBuffer;
}

export function createBubbleSound(url: string) {
  let buffer: Promise<AudioBuffer | null> | undefined;
  let context: AudioContext | undefined;

  const preload = () => {
    buffer ??= fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load the bubble sound.');
        return response.arrayBuffer();
      })
      .then((data) => new OfflineAudioContext(1, 1, 48000).decodeAudioData(data))
      .catch(() => {
        buffer = undefined;
        return null;
      });
    return buffer;
  };

  const ready = async (): Promise<ReadySound | null> => {
    let timeout: number | undefined;

    try {
      if (!context || context.state === 'closed') context = new AudioContext();
      const output = context;
      const loading = Promise.all([preload(), output.resume()]);
      const expired = new Promise<null>((resolve) => {
        timeout = window.setTimeout(() => resolve(null), maxAudioWait);
      });
      const result = await Promise.race([loading, expired]);
      if (!result?.[0] || output.state !== 'running') return null;
      return { context: output, buffer: result[0] };
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  };

  return { preload, ready };
}

export function startBubbleSound({ context, buffer }: ReadySound) {
  if (context.state !== 'running' || document.hidden || !document.hasFocus()) return null;

  try {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);

    const when = context.currentTime + audioLead;
    const now = performance.now();
    const { contextTime, performanceTime } = context.getOutputTimestamp?.() ?? {};
    const recentTimestamp = performanceTime && Math.abs(now - performanceTime) < maxAudioWait;
    const estimatedStart = contextTime !== undefined && performanceTime && recentTimestamp
      ? performanceTime + (when - contextTime) * 1000
      : now + (audioLead + context.baseLatency + (context.outputLatency ?? 0)) * 1000;
    const startsAt = Math.max(now + audioLead * 1000, estimatedStart);

    let ended = false;
    const stop = () => {
      if (ended) return;
      ended = true;
      source.stop();
    };
    const stopWhenHidden = () => {
      if (document.hidden) stop();
    };
    source.onended = () => {
      ended = true;
      source.disconnect();
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', stopWhenHidden);
    };

    source.start(when, 0);
    window.addEventListener('blur', stop, { once: true });
    document.addEventListener('visibilitychange', stopWhenHidden);
    return { startsAt, stop };
  } catch {
    return null;
  }
}
