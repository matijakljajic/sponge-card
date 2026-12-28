import { bubbleSound } from '../assets/asset-urls';
import { createBubbleSound, startBubbleSound } from './bubble-sound';

const duration = 1100;
const cutTime = 500;
const fadeTime = 110;
const maxLoadWait = 400;
const fps = 30;
const emptyFrame = 32;
const tilesPerSide = 4;
const frameStarts = [0, 2, 5, 7, 10, 12, 15, 17, 20, 22, 25, 27, 30];

export function createBubbleWipe(
  overlay: HTMLCanvasElement,
  stage: HTMLElement,
) {
  const context = overlay.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sound = createBubbleSound(bubbleSound);
  const frames = new Image();
  let loading: Promise<boolean> | undefined;
  let decoded = false;
  let active = false;

  const prepare = () => {
    if (!context || reducedMotion.matches) return Promise.resolve(false);
    if (!loading) {
      frames.src = overlay.dataset.frames!;
      loading = frames.decode().then(
        () => {
          decoded = true;
          return decoded;
        },
        () => {
          loading = undefined;
          return false;
        },
      );
    }
    return loading;
  };

  const play = async (switchView: () => void) => {
    if (active) return;
    if (!context || reducedMotion.matches) {
      switchView();
      return;
    }

    active = true;
    const audioReady = sound.ready();
    if (!decoded) {
      let timeout: number | undefined;
      const expired = new Promise<false>((resolve) => {
        timeout = window.setTimeout(() => resolve(false), maxLoadWait);
      });
      const ready = await Promise.race([prepare(), expired]);
      window.clearTimeout(timeout);
      if (!ready) {
        active = false;
        switchView();
        return;
      }
    }

    const audio = await audioReady;
    if (reducedMotion.matches || document.hidden) {
      active = false;
      switchView();
      return;
    }

    const viewport = window.visualViewport;
    const frameWidth = frames.naturalWidth / tilesPerSide;
    const frameHeight = frames.naturalHeight / tilesPerSide;
    let width = 0;
    let height = 0;
    let density = 0;
    let left: number | undefined;
    let top: number | undefined;
    let displayedTile = -1;

    const fitViewport = () => {
      const nextWidth = viewport?.width || document.documentElement.clientWidth;
      const nextHeight = viewport?.height || document.documentElement.clientHeight;
      if (!nextWidth || !nextHeight) return;

      const nextLeft = viewport?.offsetLeft ?? 0;
      const nextTop = viewport?.offsetTop ?? 0;
      if (nextLeft !== left || nextTop !== top) {
        left = nextLeft;
        top = nextTop;
        overlay.style.left = `${left}px`;
        overlay.style.top = `${top}px`;
      }

      const nextDensity = Math.min(window.devicePixelRatio, frameWidth / nextWidth, frameHeight / nextHeight);
      if (nextWidth === width && nextHeight === height && nextDensity === density) return;
      width = nextWidth;
      height = nextHeight;
      density = nextDensity;
      overlay.style.width = `${width}px`;
      overlay.style.height = `${height}px`;
      overlay.width = Math.ceil(width * density);
      overlay.height = Math.ceil(height * density);
      context.setTransform(overlay.width / width, 0, 0, overlay.height / height, 0, 0);
      displayedTile = -1;
    };

    fitViewport();
    if (!width || !height) {
      active = false;
      switchView();
      return;
    }
    overlay.hidden = false;
    const playback = audio ? startBubbleSound(audio) : null;
    let started = playback?.startsAt;
    let switched = false;
    const initialOpacity = stage.style.opacity;

    const finishWipe = () => {
      stage.style.opacity = initialOpacity;
      overlay.hidden = true;
      overlay.width = overlay.height = 0;
      active = false;
    };

    const paintFrame = (now: number) => {
      started ??= now;
      if (now < started) {
        requestAnimationFrame(paintFrame);
        return;
      }
      const elapsed = Math.min(duration, now - started);
      const cut = !switched && elapsed >= cutTime;
      const time = cut ? cutTime : elapsed;

      const opacity = Math.min(1, Math.abs(time - cutTime) / fadeTime);
      stage.style.opacity = opacity < 1 ? String(opacity) : initialOpacity;
      if (cut) {
        switched = true;
        try {
          switchView();
        } catch (error) {
          playback?.stop();
          finishWipe();
          throw error;
        }
      }
      fitViewport();

      const frame = Math.floor(time * fps / 1000);
      const tile = frame < emptyFrame ? frameStarts.findLastIndex(start => start <= frame) : -1;
      if (tile !== displayedTile) {
        context.clearRect(0, 0, width, height);
        displayedTile = tile;
        if (tile >= 0) {
          const scale = Math.max(width / frameWidth, height / frameHeight);
          const drawWidth = frameWidth * scale;
          const drawHeight = frameHeight * scale;

          context.drawImage(
            frames,
            (tile % tilesPerSide) * frameWidth,
            Math.floor(tile / tilesPerSide) * frameHeight,
            frameWidth,
            frameHeight,
            (width - drawWidth) / 2,
            (height - drawHeight) / 2,
            drawWidth,
            drawHeight,
          );
        }
      }

      if (time < duration) requestAnimationFrame(paintFrame);
      else finishWipe();
    };

    requestAnimationFrame(paintFrame);
  };

  void prepare();
  if (context && !reducedMotion.matches) void sound.preload();
  return play;
}
