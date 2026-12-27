// Renderiza o vídeo a partir de index.html, quadro a quadro, com o Chromium do Playwright.
//
//   node render.cjs quadros <pasta> t1 t2 ...        fotografias PNG nos instantes dados (segundos)
//   node render.cjs video <saida.mp4> [--escala 2] [--de 0] [--ate 84.2]
//
// --escala 2 fotografa a 3840×2160 (4K) com deviceScaleFactor 2. O vídeo sai sem som;
// scripts/finalizar.sh junta a trilha.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const AQUI = __dirname, FPS = 30;

const args = process.argv.slice(2);
const opcao = (nome, def) => { const i = args.indexOf(nome); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return parseFloat(v); };
const escala = opcao('--escala', 1), de = opcao('--de', 0), ate = opcao('--ate', null);
const [modo, saida, ...ts] = args;

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-gpu-vsync'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: escala });
  p.on('pageerror', (e) => { console.error('ERRO NA PÁGINA:', e.message); process.exitCode = 1; });
  p.on('console', (m) => { if (m.type() === 'error') console.error('consola:', m.text()); });
  await p.goto('file://' + path.join(AQUI, 'index.html'));
  await p.evaluate(() => window.pronto);
  const quadro = async (T, opts) => { await p.evaluate((t) => window.render(t), T); return p.screenshot(opts); };

  if (modo === 'quadros') {
    fs.mkdirSync(saida, { recursive: true });
    for (const t of ts) await quadro(parseFloat(t), { path: path.join(saida, `t${parseFloat(t).toFixed(2).padStart(6, '0')}.png`) });
    console.log(`${ts.length} quadros em ${saida}`);
  } else if (modo === 'video') {
    const dur = ate ?? (await p.evaluate(() => DUR));
    const f0 = Math.round(de * FPS), f1 = Math.round(dur * FPS);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', escala > 1 ? '18' : '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', saida],
      { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = f0; f < f1; f++) {
      const buf = await quadro(f / FPS, { type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f - f0) % 150 === 0) console.log(`quadro ${f}/${f1} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('feito', saida);
  } else {
    console.error('modo: quadros | video');
    process.exitCode = 2;
  }
  await b.close();
})();
