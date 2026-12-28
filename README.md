# Sponge Card

[![Website](https://img.shields.io/badge/Website-2ea44f?style=for-the-badge)](https://matijakljajic.github.io/sponge-card/) [![Developer](https://img.shields.io/badge/Developer-2ea44f?style=for-the-badge)](https://matijakljajic.github.io/) [![Views](https://img.shields.io/endpoint?style=for-the-badge&color=2ea44f&label=Views&url=https%3A%2F%2Fhits.dwyl.com%2Fmatijakljajic%2Fsponge-card.json)](https://github.com/matijakljajic/sponge-card) [![Stars](https://img.shields.io/github/stars/matijakljajic/sponge-card?style=for-the-badge&color=2ea44f&label=Stars&cacheSeconds=60)](https://github.com/matijakljajic/sponge-card/stargazers)

Sponge Card is a browser-based maker for SpongeBob-inspired time cards. Pick a template, write your own text, and download the finished card as a PNG.

Found this project useful or fun? Consider giving it a ⭐!

## Template Gallery

<img src="public/textless/3_Days_Later_BLANK.webp" width="145" alt="3 Days Later background"> <img src="public/textless/Day_Two_BLANK.webp" width="145" alt="Day Two background"> <img src="public/textless/One_Eternity_Later_BLANK.webp" width="145" alt="One Eternity Later background"> <img src="public/textless/UHHH_BLANK.webp" width="145" alt="UHHH background"> <img src="public/textless/Please_Stand_By_BLANK.webp" width="145" alt="Please Stand By background">

## How to

### Choose a template

- Browse template previews after you click the `Edit text` button.
- Each template has its own typeface, colors, text placement, and optional shadows or per-letter changes.

### Edit and export

- Enter text on one or more lines and optionally adjust the font size.
- Select `Confirm` to update the preview or `Cancel` to discard your draft.
- Click `Download PNG` to save the card at the background image's original resolution.

## Status

This repo is primarily a proof of concept for personal UI/UX experimentation, but I'll continue updating its content if I find (or make) more textless time cards.

## Add a Template

1. Put your textless image in [`public/textless/`](public/textless/).
2. Copy an entry in [`src/scripts/presets.ts`](src/scripts/presets.ts), give it a unique `id`, and set `background: { image: 'textless/your-card.webp' }`.
3. Set `name` to the default text shown on the card. Use `\n` for line breaks. The first entry in the list is selected when the app opens.
4. Set `text.fontFamily`, `text.fontSize`, and `text.color`. To use another local font, add its `@font-face` in [`src/styles/editor.css`](src/styles/editor.css).

The `x` and `y` values position the center of the text block as fractions of the canvas. The renderer fits the text within `maxWidth` and `maxHeight` before applying the editor's font size adjustment.

`fontSize`, `letterSpacing`, `lineHeight`, and `offsetY` use pixels at the background's native resolution before fit scaling. Positive `offsetY` moves a letter down, and positive `rotation` turns it clockwise in degrees. `glyphTransforms` repeats across visible characters in reading order, skipping spaces. Use `{}` for an unshifted letter or omit the array for uniform placement.

## Notes

- The editor and PNG export require JavaScript and run in the browser.
- Increasing the font size can push long text beyond the template's usual text area. Add a line break or reduce the font size if the text is clipped.

## License

This project is licensed under the GPLv3 License - see the [LICENSE](LICENSE) file for details.

### Bundled fonts

These bundled fonts are distributed under the SIL Open Font License 1.1.

- [Some Time Later](https://github.com/ctrlcctrlv/some-time-later/blob/master/LICENSE)
- [Bowlby One](https://github.com/google/fonts/blob/main/ofl/bowlbyone/OFL.txt)
