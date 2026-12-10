// Regenerates PNG icons from the SVGs in /brand. Requires: npm i -D sharp
import fs from 'node:fs';
import sharp from 'sharp';

const mark = fs.readFileSync('brand/logo-mark.svg');
const mask = fs.readFileSync('brand/maskable.svg');
const r = (svg, size, file, bg) => {
  let s = sharp(svg, { density: 1200 }).resize(size, size);
  if (bg) s = s.flatten({ background: bg });
  return s.png().toFile(file);
};
await r(mark, 192, 'public/icons/icon-192.png');
await r(mark, 512, 'public/icons/icon-512.png');
await r(mask, 512, 'public/icons/maskable-512.png');
await r(mask, 180, 'public/icons/apple-touch-icon.png', '#0E9F5C');
await r(mark, 32, 'public/favicon-32.png');
console.log('Icons written to public/');
