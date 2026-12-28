import { timecardPresets, type TimecardPreset } from '../presets';
import { createBubbleWipe } from '../transitions/bubble-wipe';
import { preserveBoardSizeOnZoom } from './preview-zoom';
import { createCardImages } from '../rendering/card-images';
import { paintTimecard } from '../rendering/render';

const canvas = document.querySelector<HTMLCanvasElement>('#card')!;
const previewPanel = document.querySelector<HTMLElement>('#preview-panel')!;
const previewBoard = canvas.closest<HTMLElement>('.preview-board')!;
const context = canvas.getContext('2d');
const draftTemplates = document.querySelector<HTMLElement>('#draft-templates')!;
const draftChoices = [...draftTemplates.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
const textEditor = document.querySelector<HTMLFormElement>('#text-editor')!;
const textInput = document.querySelector<HTMLTextAreaElement>('#card-text')!;
const fontSizeInput = document.querySelector<HTMLInputElement>('#font-size')!;
const fontSizeValue = document.querySelector<HTMLOutputElement>('#font-size-value')!;
const editButton = document.querySelector<HTMLButtonElement>('#edit-text')!;
const resetButton = document.querySelector<HTMLButtonElement>('#reset-edit')!;
const cancelButton = document.querySelector<HTMLButtonElement>('#cancel-edit')!;
const downloadButton = document.querySelector<HTMLButtonElement>('#download')!;
const status = document.querySelector<HTMLParagraphElement>('#status')!;
const switchScreen = createBubbleWipe(
  document.querySelector<HTMLCanvasElement>('#bubble-wipe')!,
  document.querySelector<HTMLElement>('.editor')!,
);
const applyPreviewZoom = preserveBoardSizeOnZoom(canvas, previewBoard);
const cardImages = createCardImages();
const presetsById = new Map(timecardPresets.map((preset) => [preset.id, preset]));
const visualViewport = window.visualViewport;
let renderVersion = 0;
let confirmedPreset = timecardPresets[0];
let confirmedText = confirmedPreset.name;
let confirmedFontScale = 1;
let previewReady = false;

function presetWithFontScale(preset: TimecardPreset, scale: number): TimecardPreset {
  return { ...preset, text: { ...preset.text, fontScale: scale } };
}

function updateFontSizeValue() {
  fontSizeValue.value = `${fontSizeInput.value}%`;
  fontSizeValue.textContent = fontSizeValue.value;
}

function updateDownloadButton() {
  downloadButton.disabled = !previewReady || !textEditor.hidden;
}

function updateEditorViewport() {
  document.documentElement.style.setProperty(
    '--visible-viewport-height',
    `${visualViewport?.height ?? window.innerHeight}px`,
  );
  centerTextInput();
}

async function render() {
  if (!context) {
    status.textContent = 'This browser cannot render the timecard preview.';
    return;
  }

  const version = ++renderVersion;
  const preset = presetWithFontScale(confirmedPreset, confirmedFontScale);
  const value = confirmedText;
  previewReady = false;
  updateDownloadButton();
  status.textContent = '';

  try {
    const image = await cardImages.loadCardImage(preset, value);
    if (version !== renderVersion) return;

    paintTimecard(context, preset, value, image);
    previewBoard.style.setProperty('--card-ratio', String(canvas.width / canvas.height));
    applyPreviewZoom();
    previewReady = true;
    updateDownloadButton();
  } catch (error) {
    if (version !== renderVersion) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    status.textContent = error instanceof Error ? error.message : 'Could not render the timecard.';
  }
}

function centerTextInput() {
  if (textEditor.hidden) return;
  const fieldHeight = textInput.clientHeight;
  if (!fieldHeight) return;

  const { scrollTop } = textInput;
  
  textInput.style.blockSize = '0';
  textInput.style.paddingBlock = '0';
  textInput.style.overflow = 'hidden';
  const textHeight = textInput.scrollHeight;
  textInput.style.removeProperty('block-size');
  textInput.style.removeProperty('padding-block');
  textInput.style.removeProperty('overflow');
  textInput.style.setProperty('--card-text-inset', `${(fieldHeight - textHeight) / 2}px`);
  textInput.scrollTop = scrollTop;
}

function openTextEditor() {
  for (const choice of draftChoices) choice.checked = choice.value === confirmedPreset.id;
  textInput.value = confirmedText;
  fontSizeInput.value = String(confirmedFontScale * 100);
  updateFontSizeValue();
  previewPanel.hidden = true;
  textEditor.hidden = false;
  centerTextInput();
  editButton.setAttribute('aria-expanded', 'true');
  editButton.disabled = true;
  updateDownloadButton();
  draftTemplates.focus({ preventScroll: true });
  cardImages.showTemplateThumbnails(draftTemplates);
}

fontSizeInput.addEventListener('input', updateFontSizeValue);
resetButton.addEventListener('click', () => {
  const choice = draftChoices.find((input) => input.checked);
  const preset = choice ? presetsById.get(choice.value) : undefined;
  if (!preset) return;

  textInput.value = preset.name;
  fontSizeInput.value = '100';
  updateFontSizeValue();
  centerTextInput();
});

function closeTextEditor() {
  textEditor.hidden = true;
  previewPanel.hidden = false;
  editButton.setAttribute('aria-expanded', 'false');
  editButton.disabled = false;
  updateDownloadButton();
  editButton.focus();
}

textInput.addEventListener('input', centerTextInput);
visualViewport?.addEventListener('resize', updateEditorViewport);
visualViewport?.addEventListener('scroll', updateEditorViewport);
window.addEventListener('resize', updateEditorViewport);
new ResizeObserver(centerTextInput).observe(textInput, { box: 'border-box' });
document.fonts.addEventListener('loadingdone', centerTextInput);
editButton.addEventListener('click', () => void switchScreen(openTextEditor));
cancelButton.addEventListener('click', () => void switchScreen(closeTextEditor));
textEditor.addEventListener('submit', (event) => {
  event.preventDefault();
  void switchScreen(() => {
    confirmedText = textInput.value;
    confirmedFontScale = Number(fontSizeInput.value) / 100;
    const choice = draftChoices.find((input) => input.checked);
    if (choice) confirmedPreset = presetsById.get(choice.value) ?? confirmedPreset;
    closeTextEditor();
    void render();
  });
});
textEditor.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || event.isComposing) return;
  event.preventDefault();
  void switchScreen(closeTextEditor);
});
downloadButton.addEventListener('click', () => {
  if (downloadButton.disabled) return;
  const filename = `${confirmedPreset.id}-timecard.png`;
  const version = renderVersion;
  canvas.toBlob((blob) => {
    if (!blob) {
      if (version === renderVersion) status.textContent = 'Could not create the PNG.';
      return;
    }

    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
});

editButton.disabled = false;
void render().then(() => cardImages.showTemplateThumbnails(draftTemplates));
