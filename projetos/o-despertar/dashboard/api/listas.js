// GET /api/listas → leads já contactados e clientes (via Apps Script, ?listas=1).
// Traz nome, telefone, email e dados da compra. Nunca fica em cache na Vercel.
const { provisorio, mapaNomes } = require('./_nomes');

function responsaveisCompletos(d) {
  const todos = [...(d.leads || []), ...(d.clientes || [])].map((p) => String(p.resp || '').trim());
  const destino = mapaNomes(todos);
  const nome = (r) => {
    r = String(r || '').trim();
    if (!r || provisorio(r)) return 'Sem responsável';
    return destino[r] || r;
  };
  (d.leads || []).forEach((p) => { p.resp = nome(p.resp); });
  (d.clientes || []).forEach((p) => { p.resp = nome(p.resp); });
  return d;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const base = process.env.APPS_SCRIPT_URL;
  if (!base) return res.status(503).send(JSON.stringify({ erro: 'A planilha ainda não está ligada ao dashboard.' }));

  const url = new URL(base);
  url.searchParams.set('listas', '1');
  if (process.env.CHAVE_DASHBOARD) url.searchParams.set('chave', process.env.CHAVE_DASHBOARD);

  const controlo = new AbortController();
  const limite = setTimeout(() => controlo.abort(), 25000);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: controlo.signal });
    let dados;
    try {
      dados = JSON.parse(await r.text());
    } catch {
      throw new Error('A planilha respondeu com algo que não é JSON.');
    }
    if (dados.erro) throw new Error(dados.erro);
    if (!Array.isArray(dados.leads)) {
      throw new Error('O script da planilha ainda não tem as listas. Cole o Code.gs novo no Apps Script e publique uma nova versão.');
    }
    return res.status(200).send(JSON.stringify(responsaveisCompletos(dados)));
  } catch (err) {
    return res.status(502).send(JSON.stringify({ erro: String((err && err.message) || err) }));
  } finally {
    clearTimeout(limite);
  }
};
