import { assetUrl } from '../assets/asset-urls';
import { timecardPresets, type TimecardPreset } from '../presets';
import { cardFont, paintTimecard } from './render';

export function createCardImages() {
  const images = new Map<string, Promise<HTMLImageElement>>();
  const thumbnails = new Map<string, Promise<string>>();
  const presetsById = new Map(timecardPresets.map((preset) => [preset.id, preset]));

  function loadBackground(path: string) {
    const url = assetUrl(path);
    const cached = images.get(url);
    if (cached) return cached;

    const image = new Image();
    image.src = url;
    const request = image.decode().then(() => image).catch(() => {
      images.delete(url);
      throw new Error('Could not load this background.');
    });
    images.set(url, request);
    return request;
  }

  async function loadCardImage({ background, text }: TimecardPreset, value: string) {
    const [image] = await Promise.all([
      'image' in background ? loadBackground(background.image) : null,
      document.fonts.load(cardFont(text), value.trim() || 'A')
        .catch(() => { throw new Error('Could not load the card font.'); }),
    ]);
    return image;
  }

  async function makeThumbnail(preset: TimecardPreset) {
    const thumbnail = document.createElement('canvas').getContext('2d');
    if (!thumbnail) return '';

    const value = preset.name;
    const image = await loadCardImage(preset, value);
    paintTimecard(thumbnail, preset, value, image, 320);
    return thumbnail.canvas.toDataURL('image/png');
  }

  function showTemplateThumbnails(container: HTMLElement) {
    for (const image of container.querySelectorAll<HTMLImageElement>('[data-template-preview]')) {
      if (!image.hidden) continue;
      const preset = presetsById.get(image.dataset.templatePreview ?? '');
      if (!preset) continue;

      let preview = thumbnails.get(preset.id);
      if (!preview) {
        preview = makeThumbnail(preset).catch(() => {
          thumbnails.delete(preset.id);
          return '';
        });
        thumbnails.set(preset.id, preview);
      }

      void preview.then((url) => {
        if (!url) return;
        image.src = url;
        image.hidden = false;
      });
    }
  }

  return { loadCardImage, showTemplateThumbnails };
}
