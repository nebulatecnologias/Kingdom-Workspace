// GET /api/listas → leads já contactados e clientes (via Apps Script, ?listas=1).
// Traz nome, telefone, email e dados da compra. Nunca fica em cache na Vercel.
const { provisorio, mapaNomes } = require('./_nomes');

// nomesEquipa: nomes completos da equipa (vindos de /dados), para "Maria" → "Maria Matavele"
// mesmo quando nenhum contacto já trabalhado tem o nome completo.
function responsaveisCompletos(d, nomesEquipa = []) {
  const todos = [...(d.leads || []), ...(d.clientes || [])].map((p) => String(p.resp || '').trim()).concat(nomesEquipa);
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
  const urlEquipa = new URL(base);
  if (process.env.CHAVE_DASHBOARD) {
    url.searchParams.set('chave', process.env.CHAVE_DASHBOARD);
    urlEquipa.searchParams.set('chave', process.env.CHAVE_DASHBOARD);
  }

  const controlo = new AbortController();
  const limite = setTimeout(() => controlo.abort(), 25000);
  try {
    // Os números agregados só servem para os nomes da equipa; se falharem, as listas seguem na mesma.
    const equipa = fetch(urlEquipa, { redirect: 'follow', signal: controlo.signal })
      .then((r) => r.json())
      .then((j) => (j.equipa || []).map((p) => String(p.nome || '').trim()))
      .catch(() => []);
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
    return res.status(200).send(JSON.stringify(responsaveisCompletos(dados, await equipa)));
  } catch (err) {
    return res.status(502).send(JSON.stringify({ erro: String((err && err.message) || err) }));
  } finally {
    clearTimeout(limite);
  }
};
