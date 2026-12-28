const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function assetUrl(path: string) {
  return `${base}/${path.replace(/^\//, '')}`;
}

export const siteBackground = assetUrl('ui/end-credits.svg');
export const bubbleFrames = assetUrl('ui/bubble-wipe-frames.avif');
export const bubbleSound = assetUrl('ui/bubble-wipe.mp3');

export const frameTiles = [
  'top-left', 'top', 'top-right',
  'left', 'right',
  'bottom-left', 'bottom', 'bottom-right',
].map((area) => ({ area, url: assetUrl(`ui/bamboo-border/${area}.webp`) }));
