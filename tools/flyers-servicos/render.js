// Gera os flyers dos serviços: node render.js [ficheiro...]
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const dados = JSON.parse(fs.readFileSync(path.join(__dirname, '../../kingdom-company/fonte/flyers.json'), 'utf8')).flyers;
const saida = path.join(__dirname, '../../kingdom-company/img/flyers');
const so = process.argv.slice(2);
(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 4 / 3 });
  for (const d of dados) {
    if (so.length && !so.includes(d.ficheiro)) continue;
    await p.goto('file://' + path.join(__dirname, 'modelo.html'));
    const r = await p.evaluate(x => window.preencher(x), d);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(saida, d.ficheiro + '.jpg'), type: 'jpeg', quality: 88 });
    console.log(d.ficheiro, JSON.stringify(r));
  }
  await br.close();
})();
