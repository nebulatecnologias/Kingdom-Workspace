// Renderiza vários quadros de uma composição com um só bundle (para storyboards e verificações).
// Uso: node scripts/quadros.mjs <composição> <pasta de saída> <segundos...> [--escala=0.5]
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const escalaArg = args.find((a) => a.startsWith('--escala='));
const escala = escalaArg ? Number(escalaArg.split('=')[1]) : 0.5;
const [id, saida, ...tempos] = args.filter((a) => !a.startsWith('--'));
fs.mkdirSync(saida, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const browserExecutable = process.env.REMOTION_CHROME || null;
const composition = await selectComposition({ serveUrl, id, browserExecutable });
for (const s of tempos) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
  const ficheiro = path.join(saida, `${id}-${String(s).replace('.', '_')}.png`);
  await renderStill({ serveUrl, composition, frame, output: ficheiro, scale: escala, browserExecutable });
  console.log(ficheiro);
}
