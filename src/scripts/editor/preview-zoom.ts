interface BoardSize {
  maxCardWidth: number;
  maxCardHeight: number;
  artUnit: number;
  inset: number;
}

export function preserveBoardSizeOnZoom(canvas: HTMLCanvasElement, previewBoard: HTMLElement) {
  const page = previewBoard.closest<HTMLElement>('main')!;
  const preview = previewBoard.closest<HTMLElement>('.preview')!;
  const face = previewBoard.querySelector<HTMLElement>('.board-face')!;
  const corner = previewBoard.querySelector<HTMLElement>('.board-frame .board-tile')!;
  const startingDensity = window.devicePixelRatio;
  let reference: BoardSize | undefined;

  function measure() {
    if (window.devicePixelRatio !== startingDensity) return;

    const card = canvas.getBoundingClientRect();
    if (!card.width || !card.height) return;

    const inset = (face.getBoundingClientRect().width - card.width) / 2;
    const maxHeight = Number.parseFloat(window.getComputedStyle(canvas).maxBlockSize);
    reference = {
      maxCardWidth: Math.max(card.width, preview.getBoundingClientRect().width - 2 * inset),
      maxCardHeight: Math.max(card.height, maxHeight || 0),
      artUnit: corner.getBoundingClientRect().width / 30,
      inset,
    };
  }

  function apply() {
    const scale = startingDensity / window.devicePixelRatio;
    if (scale === 1) {
      clearCompensation();
      return;
    }

    if (!reference || !canvas.width || !canvas.height) return;

    const ratio = canvas.width / canvas.height;
    const width = Math.min(reference.maxCardWidth, reference.maxCardHeight * ratio, canvas.width);
    page.style.setProperty('--board-zoom-scale', String(scale));
    previewBoard.style.setProperty('--zoom-card-width', `${width * scale}px`);
    previewBoard.style.setProperty('--zoom-art-unit', `${reference.artUnit * scale}px`);
    previewBoard.style.setProperty('--zoom-frame-inset', `${reference.inset * scale}px`);
  }

  function clearCompensation() {
    page.style.removeProperty('--board-zoom-scale');
    previewBoard.style.removeProperty('--zoom-card-width');
    previewBoard.style.removeProperty('--zoom-art-unit');
    previewBoard.style.removeProperty('--zoom-frame-inset');
  }

  function watchResolution() {
    const resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    resolution.addEventListener('change', () => {
      apply();
      watchResolution();
    }, { once: true });
  }

  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(canvas);
  observer.observe(preview);
  watchResolution();
  window.addEventListener('resize', apply);
  return apply;
}
