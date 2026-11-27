import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = [
  'public/profile/mit-portrait-suit.png',
  'public/profile/mit-portrait-turtleneck.png',
  'public/profile/mit-portrait-smile.png',
  'public/profile/mit-portrait-formal.png',
  'public/profile/mit-studio-full.jpg',
  'public/projects/askify.jpg',
  'public/projects/devvspark.jpg',
  'public/projects/music4u.jpg',
  'public/projects/caption_generator.jpg',
  'public/Logo.png',
];

for (const rel of targets) {
  const input = path.join(root, rel);
  if (!fs.existsSync(input)) continue;
  const out = input.replace(/\.(png|jpe?g)$/i, '.webp');
  const meta = await sharp(input).metadata();
  await sharp(input)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(out);
  const before = fs.statSync(input).size;
  const after = fs.statSync(out).size;
  console.log(
    `${rel} -> ${path.relative(root, out)}  ${meta.width}x${meta.height}  ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`
  );
}
