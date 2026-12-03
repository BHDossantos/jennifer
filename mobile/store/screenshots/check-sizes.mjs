// Fails if any store screenshot has the wrong pixel size for its store slot.
//   node store/screenshots/check-sizes.mjs store-screenshots [folder...]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SIZES = {
  'ios-6.9': [[1320, 2868]],
  'ios-6.5': [[1284, 2778], [1242, 2688]],
  'ipad-13': [[2064, 2752]],
  'play-phone': [[1080, 1920]],
};
const root = process.argv[2] ?? 'store-screenshots';
const only = process.argv.slice(3);
let bad = 0;
for (const [folder, sizes] of Object.entries(SIZES)) {
  if (only.length && !only.includes(folder)) continue;
  const dir = join(root, folder);
  if (!existsSync(dir)) { console.error(`missing ${dir}`); bad++; continue; }
  const files = readdirSync(dir).filter((f) => f.endsWith('.png'));
  if (files.length < 3) { console.error(`${dir}: ${files.length} screenshots, need at least 3`); bad++; }
  for (const f of files) {
    const png = readFileSync(join(dir, f));
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    const ok = png.subarray(1, 4).toString() === 'PNG' && sizes.some(([sw, sh]) => sw === w && sh === h);
    console.log(`${ok ? 'ok ' : 'BAD'} ${folder}/${f} ${w}x${h}`);
    if (!ok) bad++;
  }
}
process.exitCode = bad ? 1 : 0;
