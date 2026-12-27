// Gera os flyers dos serviços: node render.js [ficheiro...]
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const dados = JSON.parse(fs.readFileSync(path.join(__dirname, '../../kingdom-company/fonte/flyers.json'), 'utf8')).flyers;
const saida = path.join(__dirname, '../../kingdom-company/img/flyers');
const so = process.argv.slice(2);
(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const br = await chromium.launch();
  fs.mkdirSync(path.join(saida, 'og'), { recursive: true });
  // Flyer 4:3 (1600 x 1200) para o Google Meu Negócio e versão de partilha 1200 x 630 (og:image)
  const flyer = await br.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 4 / 3 });
  const og = await br.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const d of dados) {
    if (so.length && !so.includes(d.ficheiro)) continue;
    for (const [p, e, destino] of [[flyer, false, d.ficheiro + '.jpg'], [og, true, 'og/' + d.ficheiro + '.jpg']]) {
      await p.goto('file://' + path.join(__dirname, 'modelo.html'));
      const r = await p.evaluate(([x, o]) => window.preencher(x, o), [d, e]);
      await p.waitForTimeout(150);
      await p.screenshot({ path: path.join(saida, destino), type: 'jpeg', quality: 88 });
      console.log(destino, JSON.stringify(r));
    }
  }
  await br.close();
})();
