import fs from 'fs';
import path from 'path';

const root = path.resolve('src');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.name.endsWith('.css')) files.push(p);
  }
}
walk(root);

let count = 0;
for (const file of files) {
  const before = fs.readFileSync(file, 'utf8');
  const after = before.replace(
    /hsla\(var\((--[\w-]+)\)\s*,\s*([\d.]+)\)/g,
    'hsl(var($1) / $2)'
  );
  if (before !== after) {
    fs.writeFileSync(file, after);
    const n = (before.match(/hsla\(var\(/g) || []).length;
    count += n;
    console.log(`${path.relative(process.cwd(), file)}: ${n} fixed`);
  }
}
console.log(`Total: ${count}`);
