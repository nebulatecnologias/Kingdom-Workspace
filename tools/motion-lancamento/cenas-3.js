// Cenas 9 e 10: a colagem final (as cenas do vídeo em painéis verticais, vivos, que deslizam)
// e o logótipo a fechar.

const PW = 500, PH = 820;

/** Painel vertical, claro ou escuro, com a etiqueta da cena. Devolve { root, set(tl) }. */
function painel(pai, tema, rotulo) {
  const escuro = tema === 'escuro';
  const root = caixa(pai, 0, 0, PW, PH, {
    borderRadius: '26px', overflow: 'hidden', background: escuro ? COR.cartaoEscuro : COR.fundoClaro,
    border: `1px solid ${escuro ? 'rgba(255,255,255,0.08)' : 'rgba(43,40,80,0.08)'}`, boxShadow: '0 40px 80px rgba(0,0,0,0.45)',
  });
  const r = el('div', { position: 'absolute', left: '32px', top: '34px', fontFamily: MONO, fontSize: '12px', letterSpacing: '0.08em', color: escuro ? 'rgba(255,255,255,0.45)' : TINTA_CLARA, textTransform: 'uppercase' }, root);
  r.textContent = rotulo;
  return root;
}
const tituloPainel = (pai, txt, cor = '#fff', y = 70, tamanho = 40) => {
  const e = el('div', { position: 'absolute', left: '32px', top: `${y}px`, fontFamily: LETRA, fontWeight: 300, fontSize: `${tamanho}px`, lineHeight: 1.08, letterSpacing: '-0.025em', color: cor, whiteSpace: 'pre' }, pai);
  e.innerHTML = txt.replace(/\[([^\]]+)\]/g, `<span style="color:${COR.laranja};font-weight:500">$1</span>`);
  return e;
};

function painelMetodo(pai) {
  const root = painel(pai, 'claro', '02 / O método');
  tituloPainel(root, 'O caminho\nfica claro[.]', COR.tinta);
  caixa(root, 46, 250, 2, 470, { background: 'rgba(43,40,80,0.12)' });
  const NOMES = ['Primeiro contacto', 'Diagnosticar', 'Definir soluções', 'Implementar', 'Acompanhar'];
  const linhas = NOMES.map((n, k) => {
    const l = caixa(root, 70, 236 + k * 96, 398, 76, { borderRadius: '14px', background: COR.cartaoClaro, border: '1px solid rgba(43,40,80,0.08)' });
    const t = el('div', { position: 'absolute', right: '22px', top: '24px', fontFamily: LETRA, fontWeight: 300, fontSize: '22px' }, l);
    t.textContent = n;
    const r = el('div', { position: 'absolute', left: '20px', top: '30px', fontFamily: MONO, fontSize: '11px', letterSpacing: '0.08em' }, l);
    r.textContent = k === 0 ? 'PEDIDO' : k === 4 ? 'FIM' : `PASSO ${k}`;
    return { l, t, r };
  });
  return (tl) => {
    const a = Math.floor(tl / 0.5) % 5;
    linhas.forEach((o, k) => {
      const at = k === a;
      o.l.style.background = at ? COR.tinta : COR.cartaoClaro;
      o.t.style.color = at ? '#fff' : COR.tinta;
      o.r.style.color = at ? 'rgba(255,255,255,0.5)' : TINTA_CLARA;
    });
  };
}

function painelConversa(pai) {
  const root = painel(pai, 'escuro', '01 / Fale connosco');
  tituloPainel(root, 'Diga-nos onde\nquer chegar[.]');
  const bx = caixa(root, 32, 250, 436, 190, { borderRadius: '16px', background: '#0C0B17', border: '1px solid rgba(255,255,255,0.08)' });
  const PEDIDO = 'Preciso de um plano de negócios para apresentar ao banco.';
  const tx = el('div', { position: 'absolute', left: '22px', top: '22px', width: '390px', fontFamily: MONO, fontSize: '17px', lineHeight: 1.5, color: '#fff' }, bx);
  const env = caixa(bx, 436 - 22 - 44, 190 - 22 - 44, 44, 44, { borderRadius: '11px', background: COR.laranja, display: 'flex', alignItems: 'center', justifyContent: 'center' });
  iconeLinha(env, { nome: 'cima', tamanho: 20, cor: '#fff', espessura: 2.4 });
  const resp = el('div', { position: 'absolute', left: '32px', top: '480px', width: '430px', fontFamily: LETRA, fontWeight: 300, fontSize: '22px', lineHeight: 1.4, color: 'rgba(255,255,255,0.7)' }, root);
  resp.innerHTML = 'Recebido. Começamos pelo <span style="color:#fff;font-weight:500">diagnóstico</span> e enviamos a proposta.';
  return (tl) => {
    const c = tl % 4;
    tx.textContent = PEDIDO.slice(0, Math.round(PEDIDO.length * prog(c, 0.2, 2)));
    resp.style.opacity = prog(c, 2.3, 2.8);
  };
}

function painelServicos(pai) {
  const root = painel(pai, 'claro', '05 / Serviços');
  const d = caixa(root, 32, 70, 436, 330, { borderRadius: '18px', background: COR.cartaoEscuro, overflow: 'hidden' });
  el('div', { position: 'absolute', left: '-20%', right: '-20%', bottom: '-40%', height: '90%', background: 'radial-gradient(closest-side, rgba(91,82,201,0.5), transparent)' }, d);
  tituloPainel(d, 'Soluções\nintegradas[.]', '#fff', 30, 38);
  const numero = (x, valor, txt) => {
    const c = caixa(root, x, 416, 212, 190, { borderRadius: '18px', background: COR.cartaoClaro, border: '1px solid rgba(43,40,80,0.08)' });
    const n = el('div', { position: 'absolute', left: '22px', top: '22px', fontFamily: LETRA, fontWeight: 300, fontSize: '62px', letterSpacing: '-0.04em', color: COR.tinta }, c);
    n.innerHTML = valor;
    const l = el('div', { position: 'absolute', left: '22px', top: '120px', width: '170px', fontFamily: LETRA, fontWeight: 300, fontSize: '18px', lineHeight: 1.25, color: COR.tinta }, c);
    l.textContent = txt;
  };
  numero(32, '4', 'Áreas de serviço');
  numero(256, `<span style="color:${COR.laranja};font-weight:500">+</span>5`, 'Certificações internacionais');
  const L = caixa(root, 32, 622, 436, 166, { borderRadius: '18px', background: COR.lilas });
  const lt = el('div', { position: 'absolute', left: '22px', top: '22px', fontFamily: LETRA, fontWeight: 300, fontSize: '24px', lineHeight: 1.15, color: COR.tinta, whiteSpace: 'pre' }, L);
  lt.textContent = 'Kingdom Sales\nPerformance';
  const qs = [0, 1, 2, 3].map((k) => caixa(L, 22 + k * 56, 104, 44, 44, { borderRadius: '11px', background: k === 3 ? COR.laranja : '#fff' }));
  return (tl) => {
    const c = tl % 2;
    qs.forEach((q, k) => { q.style.transform = `scale(${(0.6 + 0.4 * ease.outBack(prog(c, k * 0.15, k * 0.15 + 0.35), 2)).toFixed(4)})`; });
  };
}

function painelEquipa(pai) {
  const root = painel(pai, 'escuro', '03 / Uma só equipa');
  const PAL = ['Editorial', 'Estratégia', 'Assessoria', 'Tecnologia', 'Vendas'];
  const lista = caixa(root, 32, 0, 440, 400);
  const ps = PAL.map((p, i) => {
    const e = el('div', { position: 'absolute', left: '0', top: `${i * 74}px`, fontFamily: LETRA, fontSize: '62px', letterSpacing: '-0.035em', whiteSpace: 'nowrap' }, lista);
    e.textContent = p;
    return e;
  });
  root.style.background = `radial-gradient(80% 50% at 20% 55%, rgba(91,82,201,0.28), transparent), ${COR.cartaoEscuro}`;
  return (tl) => {
    const a = (tl / 0.75) % 5;
    const i0 = Math.floor(a), f = ease.inOutCubic(clamp((a - i0) / 0.4));
    const pos = i0 + f;
    lista.style.top = `${(410 - pos * 74).toFixed(1)}px`;
    ps.forEach((e, i) => {
      const d = Math.abs(i - pos);
      e.style.color = d < 0.5 ? COR.laranja : `rgba(255,255,255,${clamp(0.3 - d * 0.06, 0.06, 0.3)})`;
      e.style.fontWeight = d < 0.5 ? 500 : 300;
    });
  };
}

function painelTecnologia(pai) {
  const root = painel(pai, 'escuro', '06 / Tecnologia');
  tituloPainel(root, 'Os números\nnum só lugar[.]', '#fff', 70, 38);
  const d = caixa(root, 32, 250, 436, 530, { borderRadius: '16px', background: '#0C0B17', border: '1px solid rgba(255,255,255,0.08)' });
  const ola = el('div', { position: 'absolute', left: '24px', top: '24px', fontFamily: LETRA, fontWeight: 300, fontSize: '24px', color: '#fff' }, d);
  ola.textContent = 'Bom dia';
  [0, 1].forEach((k) => caixa(d, 24 + k * 200, 76, 186, 84, { borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }));
  const AL = [90, 130, 110, 160, 140, 230];
  const bs = AL.map((h, k) => caixa(d, 24 + k * 66, 500 - h, 52, h, { borderRadius: '6px', background: k === 5 ? COR.laranja : 'rgba(255,255,255,0.08)', transformOrigin: '50% 100%' }));
  return (tl) => {
    const c = tl % 3;
    bs.forEach((b, k) => { b.style.transform = `scaleY(${ease.outCubic(prog(c, k * 0.08, k * 0.08 + 0.6)).toFixed(4)})`; });
  };
}

function painelNumeros(pai) {
  const root = painel(pai, 'escuro', '07 / Em números');
  const DADOS = [[50, '', 'negócios atendidos'], [6, '', 'anos de mercado'], [13, ' mil', 'alunos formados']];
  const ns = DADOS.map(([v, suf, l], k) => {
    const n = el('div', { position: 'absolute', left: '32px', top: `${110 + k * 225}px`, fontFamily: LETRA, fontWeight: 300, fontSize: '96px', lineHeight: 1, letterSpacing: '-0.04em', color: '#fff', fontVariantNumeric: 'tabular-nums' }, root);
    const r = el('div', { position: 'absolute', left: '34px', top: `${222 + k * 225}px`, fontFamily: LETRA, fontWeight: 300, fontSize: '22px', color: 'rgba(255,255,255,0.6)' }, root);
    r.textContent = l;
    return { n, v, suf };
  });
  return (tl) => {
    ns.forEach((o, k) => {
      const p = ease.outCubic(prog(tl % 4, k * 0.2, k * 0.2 + 1.1));
      o.n.innerHTML = `<span style="color:${COR.laranja};font-weight:500">+</span>${Math.round(o.v * p)}${o.suf}`;
    });
  };
}

/* ================================================================== 9 · colagem (40 a 48 s) */
// Seis painéis numa fila; a câmara passa por eles em três degraus, nas batidas fortes.
function cenaColagem(palco) {
  const ini = CORTES.colagem, fim = CORTES.final;
  const { root, ativa } = cena(palco, ini, fim, { duracaoSaida: 0.45 });
  const fila = camada(root);
  const FAB = [painelMetodo, painelConversa, painelServicos, painelEquipa, painelTecnologia, painelNumeros];
  const paineis = FAB.map((f) => {
    const w = caixa(fila, 0, 130, PW, PH, { transformOrigin: '50% 50%' });
    return { w, set: f(w) };
  });
  const PASSO = PW + 34;
  const DEGRAUS = [[batida(84), 2], [batida(88), 3], [batida(92), 4]];
  return (T) => {
    if (!ativa(T)) return;
    let c = 1;
    DEGRAUS.forEach(([em, alvo]) => { c = mix(c, alvo, ease.inOutQuint(prog(T, em - 0.35, em + 0.35))); });
    paineis.forEach((p, k) => {
      const d = k - c;
      const vis = Math.abs(d) < 2.2;
      mostrar(p.w, vis);
      if (!vis) return;
      const chega = mola(T, ini + Math.max(0, k - 0) * 0.08, 15, 120);
      const perto = clamp(1 - Math.abs(d));
      p.w.style.left = `${(960 - PW / 2 + d * PASSO).toFixed(1)}px`;
      p.w.style.zIndex = String(10 - Math.round(Math.abs(d) * 2));
      p.w.style.transform = `translateY(${((1 - chega) * 420).toFixed(1)}px) scale(${mix(0.9, 1, perto).toFixed(4)})`;
      p.w.style.opacity = clamp(chega * 2) * mix(0.55, 1, perto);
      p.set(Math.max(0, T - ini));
    });
  };
}

/* ================================================================== 10 · logótipo final (48 a 50 s) */
function cenaFinal(palco) {
  const ini = CORTES.final;
  const root = camada(palco);
  const LARG = 560, ALT = (LARG * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  const janela = caixa(root, 960 - LARG / 2, 300, LARG, ALT);
  logotipo(janela, { largura: LARG });
  const site = etiqueta(root, { texto: MARCA.website, y: 700, largura: 1920, alinhamento: 'center', maiusculas: false, cor: 'rgba(255,255,255,0.6)', tamanho: 18 });
  return (T) => {
    const sim = T >= ini - 0.02;
    mostrar(root, sim);
    if (!sim) return;
    const r = ease.outExpo(prog(T, ini, ini + 0.9));
    janela.style.clipPath = `inset(-20px ${((1 - r) * 100).toFixed(2)}% -20px -20px)`;
    desfocar(janela, (1 - r) * 16);
    janela.style.transform = `scale(${mix(1.05, 1, ease.outCubic(prog(T, ini, DUR))).toFixed(4)})`;
    site.set(T, ini + 0.5, 0.7);
    root.style.opacity = 1 - prog(T, DUR - 0.6, DUR - 0.05);
  };
}
