// node gerar.js <produto>   →  saida/<produto>-{venda,exibicao,angulos}.png  (2160×2700)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), modelos = require('./modelos');
const id = process.argv[2], dir = path.join(__dirname, 'produtos', id || '');
if (!id || !fs.existsSync(path.join(dir, 'produto.json'))) { console.error('Uso: node gerar.js <produto>. Existem: ' + fs.readdirSync(path.join(__dirname, 'produtos')).join(', ')); process.exit(1); }
const p = JSON.parse(fs.readFileSync(path.join(dir, 'produto.json'), 'utf8'));
if (!/^\d{1,2}\.\d{3}$/.test(p.preco)) { console.error('O preço tem de ter milhares, no formato "2.800".'); process.exit(1); }
if (p.paineis.length !== 3 || p.descricao.length !== 3) { console.error('São precisos 3 painéis e 3 linhas de descrição.'); process.exit(1); }
const foto = n => { const f = path.join(dir, n + '.webp'); if (!fs.existsSync(f)) throw Error('Falta a foto ' + f + ' (ver preparar.py)'); return 'file://' + f; };
(async () => {
  const saida = path.join(__dirname, 'saida'); fs.mkdirSync(saida, { recursive: true });
  const b = await chromium.launch();
  try {
    await Promise.all(Object.entries(modelos).map(async ([nome, modelo]) => {
      const html = path.join(saida, `.${id}-${nome}.html`), png = path.join(saida, `${id}-${nome}.png`);
      fs.writeFileSync(html, modelo(p, foto));
      const pg = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
      await pg.goto('file://' + html);
      const avisos = await pg.evaluate(async () => { const a = await window.pronto; await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready; return a || []; });
      avisos.forEach(a => console.warn('AVISO', a));
      await pg.screenshot({ path: png }); fs.unlinkSync(html); console.log(png);
    }));
  } finally { await b.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
