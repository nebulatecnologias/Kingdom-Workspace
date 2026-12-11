// Funções partilhadas por /api/dados e /api/listas.
// A equipa não mostra os nomes provisórios "Pessoa 1, 2, 3…" (mantém nomes reais e "Sem responsável").
const provisorio = (nome) => /^pessoa\s*\d+$/i.test(String(nome || '').trim());
// Junta nomes curtos ao nome completo da mesma pessoa ("Mayra" → "Mayra Capitine"),
// quando há um só nome completo que começa por esse nome. Soma todos os números.
function mapaNomes(nomes) {
  const destino = {};
  nomes.forEach((n) => {
    if (!n || n.includes(' ')) return;
    const completos = [...new Set(nomes.filter((m) => m.toLowerCase().startsWith(n.toLowerCase() + ' ')))];
    if (completos.length === 1) destino[n] = completos[0];
  });
  return destino;
}

function juntarNomes(lista, destino) {
  const porNome = {};
  const saida = [];
  lista.forEach((p) => {
    const nome = destino[String(p.nome || '').trim()] || p.nome;
    if (!porNome[nome]) { porNome[nome] = { ...p, nome }; saida.push(porNome[nome]); return; }
    const alvo = porNome[nome];
    Object.keys(p).forEach((k) => { if (typeof p[k] === 'number') alvo[k] = (alvo[k] || 0) + p[k]; });
  });
  return saida;
}

module.exports = { provisorio, mapaNomes, juntarNomes };
