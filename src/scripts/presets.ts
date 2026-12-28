export interface GlyphTransform {
  offsetY?: number;
  rotation?: number;
}

export interface TimecardPreset {
  id: string;
  name: string;
  background: { image: string } | { color: string; width: number; height: number };
  text: {
    fontFamily: string;
    fontSize: number;
    color: string;
    x: number;
    y: number;
    maxWidth: number;
    maxHeight: number;
    letterSpacing: number;
    lineHeight: number;
    fontScale?: number;
    glyphTransforms?: readonly GlyphTransform[];
    shadow?: { color: string; offsetX: number; offsetY: number; blur: number };
    outline?: { color: string; width: number };
  };
}

export const timecardPresets: readonly [TimecardPreset, ...TimecardPreset[]] = [
  {
    id: 'three-days-later',
    name: '3 Days Later...',
    background: { image: 'textless/3_Days_Later_BLANK.webp' },
    text: {
      fontFamily: '"Some Time Later", serif',
      fontSize: 72,
      color: '#982f83',
      x: 0.5,
      y: 0.5,
      maxWidth: 0.88,
      maxHeight: 0.7,
      letterSpacing: 0,
      lineHeight: 80,
      shadow: { color: '#512044', offsetX: 2.5, offsetY: 1, blur: 1 },
      glyphTransforms: [
        { offsetY: 1, rotation: -1 },
        { offsetY: -1, rotation: 0.5 },
        { offsetY: 1, rotation: -0.5 },
        { offsetY: -1, rotation: 1 },
        { offsetY: 0, rotation: -0.5 },
      ],
    },
  },
  {
    id: 'day-two',
    name: 'DAY TWO',
    background: { image: 'textless/Day_Two_BLANK.webp' },
    text: {
      fontFamily: '"Some Time Later", serif',
      fontSize: 200,
      color: '#e8e64b',
      x: 0.5,
      y: 0.5,
      maxWidth: 0.92,
      maxHeight: 0.45,
      letterSpacing: 5,
      lineHeight: 220,
    },
  },
  {
    id: 'one-eternity-later',
    name: 'One\nEternity\nLater',
    background: { image: 'textless/One_Eternity_Later_BLANK.webp' },
    text: {
      fontFamily: '"Some Time Later", serif',
      fontSize: 160,
      color: '#07143b',
      x: 0.5,
      y: 0.49,
      maxWidth: 0.9,
      maxHeight: 0.84,
      letterSpacing: 1,
      lineHeight: 150,
      glyphTransforms: [
        { offsetY: 2, rotation: -2 },
        { offsetY: -2, rotation: 1 },
        { offsetY: 1, rotation: -1 },
        { offsetY: 3, rotation: 1.5 },
        { offsetY: -1, rotation: -0.5 },
      ],
    },
  },
  {
    id: 'uhhh',
    name: 'UHHH...',
    background: { image: 'textless/UHHH_BLANK.webp' },
    text: {
      fontFamily: '"Some Time Later", serif',
      fontSize: 190,
      color: '#080a10',
      x: 0.53,
      y: 0.5,
      maxWidth: 0.86,
      maxHeight: 0.44,
      letterSpacing: 7,
      lineHeight: 190,
      glyphTransforms: [
        { offsetY: -5, rotation: -2 },
        { offsetY: -25, rotation: 1 },
        { offsetY: 0, rotation: -1 },
        { offsetY: 25, rotation: 2 },
        { offsetY: 0, rotation: 3 },
        { offsetY: 1, rotation: 1 },
        { offsetY: -1, rotation: -1 },
      ],
    },
  },
  {
    id: 'please-stand-by',
    name: 'PLEASE\nSTAND BY',
    background: { image: 'textless/Please_Stand_By_BLANK.webp' },
    text: {
      fontFamily: '"Bowlby One", "Arial Black", sans-serif',
      fontSize: 140,
      color: '#dcf434',
      x: 0.5,
      y: 0.49,
      maxWidth: 0.66,
      maxHeight: 0.66,
      letterSpacing: 3,
      lineHeight: 164,
      shadow: { color: '#263714', offsetX: 6, offsetY: 10, blur: 5 },
    },
  },
];
