import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';

export const ATLAS_SIDE = 6;
export const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CELL = 128;

export const createAtlas = async () => {
  await document.fonts.load('600 80px "JetBrains Mono"', GLYPHS).catch(() => []);
  const canvas = document.createElement('canvas');
  canvas.width = CELL * ATLAS_SIDE;
  canvas.height = CELL * ATLAS_SIDE;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  context.font = '600 92px "JetBrains Mono", ui-monospace, monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  [...GLYPHS].forEach((glyph, i) => {
    const x = (i % ATLAS_SIDE) * CELL + CELL / 2;
    const y = Math.floor(i / ATLAS_SIDE) * CELL + CELL / 2;
    context.fillText(glyph, x, y + 5);
  });
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.flipY = false;
  return texture;
};
