import type { TimecardPreset } from '../presets';

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

export function cardFont({ fontSize, fontFamily }: TimecardPreset['text']) {
  return `${fontSize}px ${fontFamily}`;
}

interface PlacedGlyph {
  text: string;
  x: number;
  y: number;
  centerX: number;
  centerY: number;
  angle: number;
}

function drawTimecardText(
  context: CanvasRenderingContext2D,
  value: string,
  style: TimecardPreset['text'],
  { width, height }: { width: number; height: number } = context.canvas,
) {
  if (!value.trim()) return;

  context.font = cardFont(style);
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.fillStyle = style.color;

  const glyphs: PlacedGlyph[] = [];
  const transforms = style.glyphTransforms ?? [];
  const bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };

  for (const [lineIndex, line] of value.trim().split(/\r?\n/).entries()) {
    const characters = Array.from(segmenter.segment(line.trim()), ({ segment }) => ({
      text: segment,
      metrics: context.measureText(segment),
    }));
    const lineWidth = characters.reduce((width, { metrics }) => width + metrics.width, 0)
      + Math.max(0, characters.length - 1) * style.letterSpacing;
    let penX = -lineWidth / 2;

    for (const { text, metrics } of characters) {
      const left = -metrics.actualBoundingBoxLeft;
      const right = metrics.actualBoundingBoxRight;
      const top = -metrics.actualBoundingBoxAscent;
      const bottom = metrics.actualBoundingBoxDescent;
      const glyphX = penX;
      penX += metrics.width + style.letterSpacing;
      if (!text.trim()) continue;

      const transform = transforms.length ? transforms[glyphs.length % transforms.length] : undefined;
      const angle = (transform?.rotation ?? 0) * Math.PI / 180;
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      const x = glyphX + centerX;
      const y = lineIndex * style.lineHeight + centerY + (transform?.offsetY ?? 0);
      glyphs.push({ text, x, y, centerX, centerY, angle });

      const cosine = Math.abs(Math.cos(angle));
      const sine = Math.abs(Math.sin(angle));
      const halfWidth = (right - left) / 2;
      const halfHeight = (bottom - top) / 2;
      const rotatedHalfWidth = halfWidth * cosine + halfHeight * sine;
      const rotatedHalfHeight = halfWidth * sine + halfHeight * cosine;
      bounds.left = Math.min(bounds.left, x - rotatedHalfWidth);
      bounds.right = Math.max(bounds.right, x + rotatedHalfWidth);
      bounds.top = Math.min(bounds.top, y - rotatedHalfHeight);
      bounds.bottom = Math.max(bounds.bottom, y + rotatedHalfHeight);
    }
  }

  const fitScale = Math.min(
    1,
    (width * style.maxWidth) / (bounds.right - bounds.left),
    (height * style.maxHeight) / (bounds.bottom - bounds.top),
  );
  const fontScale = style.fontScale ?? 1;
  const scale = fitScale * fontScale;

  context.save();
  context.translate(width * style.x, height * style.y);
  context.scale(scale, scale);
  context.translate(-(bounds.left + bounds.right) / 2, -(bounds.top + bounds.bottom) / 2);
  if (style.shadow) {
    context.shadowColor = style.shadow.color;
    context.shadowOffsetX = style.shadow.offsetX * fontScale;
    context.shadowOffsetY = style.shadow.offsetY * fontScale;
    context.shadowBlur = style.shadow.blur * fontScale;
  }

  for (const glyph of glyphs) {
    context.save();
    context.translate(glyph.x, glyph.y);
    context.rotate(glyph.angle);
    if (style.outline) {
      context.lineJoin = 'round';
      context.lineWidth = style.outline.width;
      context.strokeStyle = style.outline.color;
      context.strokeText(glyph.text, -glyph.centerX, -glyph.centerY);
    }
    context.fillText(glyph.text, -glyph.centerX, -glyph.centerY);
    context.restore();
  }

  context.restore();
}

export function paintTimecard(
  context: CanvasRenderingContext2D,
  { background, text }: TimecardPreset,
  value: string,
  image: HTMLImageElement | null,
  maxEdge = Infinity,
) {
  const size = image
    ? { width: image.naturalWidth, height: image.naturalHeight }
    : 'color' in background ? background : null;
  if (!size || !size.width || !size.height) throw new Error('This background has no usable size.');

  const scale = Math.min(1, maxEdge / Math.max(size.width, size.height));
  const canvas = context.canvas;
  canvas.width = Math.max(1, Math.round(size.width * scale));
  canvas.height = Math.max(1, Math.round(size.height * scale));

  if (image) {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  } else if ('color' in background) {
    context.fillStyle = background.color;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  context.save();
  context.scale(canvas.width / size.width, canvas.height / size.height);
  drawTimecardText(context, value, text, size);
  context.restore();
}
