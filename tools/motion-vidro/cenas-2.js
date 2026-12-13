// Cenas 4 a 6: serviços (cartões de vidro claro em sequência), método e fecho. Tudo direito nos eixos X e Y.

const SERVICOS = [
  { area: 'Área', titulo: 'Desenvolvimento Editorial', beneficio: 'Apresente-se ao nível do que já entrega.', itens: ['Identidade visual', 'Propostas técnicas', 'Perfis corporativos'], icone: 'editorial' },
  { area: 'Área', titulo: 'Consultoria Estratégica', beneficio: 'Decisões com base em dados, não em palpites.', itens: ['Plano de negócios', 'Planeamento estratégico', 'Advisory'], icone: 'estrategia' },
  { area: 'Área', titulo: 'Assessoria Estratégica', beneficio: 'Seja visto por quem decide.', itens: ['Produção audiovisual', 'Redes sociais', 'Campanhas'], icone: 'assessoria' },
  { area: 'Área', titulo: 'Desenvolvimento Tecnológico', beneficio: 'Venda e gira com sistemas, não com memória.', itens: ['Dashboards de gestão', 'Websites e aplicativos', 'CRM'], icone: 'tecnologia' },
  { area: 'Em destaque', titulo: 'Kingdom Sales Performance', beneficio: 'Uma equipa a vender os seus produtos e serviços.', itens: ['Processo', 'Sistema', 'Equipa comercial'], icone: 'vendas' },
];
const BENEFICIO_LINHAS = ['Apresente-se ao nível\ndo que já entrega.', 'Decisões com base em dados,\nnão em palpites.', 'Seja visto por quem decide.', 'Venda e gira com sistemas,\nnão com memória.', 'Uma equipa a vender os seus\nprodutos e serviços.'];
const ICONE_SERVICO = { editorial: 'editar', estrategia: 'bussola', assessoria: 'camara', tecnologia: 'engrenagem', vendas: 'grafico' };

/** Parte títulos longos em duas linhas equilibradas. */
const partirTitulo = (t) => {
  if (t.length <= 22) return t;
  const meio = t.length / 2;
  let melhor = -1;
  for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (melhor < 0 || Math.abs(i - meio) < Math.abs(melhor - meio))) melhor = i;
  return melhor < 0 ? t : t.slice(0, melhor) + '\n' + t.slice(melhor + 1);
};
const pastilha = (pai, estilo) => el('div', { position: 'absolute', ...estilo }, pai);

/* ------------------------------------------------------------------ visualizações de cada serviço */
// Cada uma devolve update(t, em). Sem números nem dados inventados: só a ideia do serviço.
function visServico(pai, icone, k) {
  const p = (t, em, a, d = 0.7) => ease.outCubic(prog(t, em + a, em + a + d));
  if (icone === 'editorial') {
    const paginas = [0, 1, 2].map(() => {
      const pg = painelVidro(pai, { w: 230, h: 300, raio: 18, tema: 'claro' });
      pastilha(pg.conteudo, { left: '22px', top: '26px', width: '110px', height: '12px', borderRadius: '6px', background: COR.laranja, opacity: 0.85 });
      const linhas = [0, 1, 2, 3, 4, 5].map((l) => pastilha(pg.conteudo, { left: '22px', top: `${62 + l * 30}px`, height: '8px', borderRadius: '4px', background: COR.indigo, opacity: 0.16 }));
      return { pg, linhas };
    });
    return (t, em) => paginas.forEach(({ pg, linhas }, i) => {
      pg.root.style.left = `${90 + i * 70 * p(t, em, 0.3 + i * 0.12)}px`;
      pg.root.style.top = `${80 - i * 18 * p(t, em, 0.3)}px`;
      linhas.forEach((l, j) => { l.style.width = `${(150 - (j % 3) * 30) * p(t, em, 0.5 + j * 0.06)}px`; });
    });
  }
  if (icone === 'estrategia') {
    const pn = painelVidro(pai, { w: 400, h: 330, raio: 26, tema: 'claro', x: 30, y: 50 });
    const s = sv('svg', { width: 400, height: 330, style: 'position:absolute;inset:0;overflow:visible' }, pn.conteudo);
    [0, 1, 2, 3].forEach((l) => sv('line', { x1: 30, x2: 370, y1: 70 + l * 62, y2: 70 + l * 62, stroke: COR.indigo, 'stroke-opacity': 0.14, 'stroke-dasharray': '4 6' }, s));
    const a = traco(s, { id: `sve${k}`, d: 'M30 270 C 120 260, 150 200, 210 180 S 300 90, 370 70', largura: 4, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [30, 0, 370, 0] });
    const b = traco(s, { id: `svf${k}`, d: 'M30 290 C 140 300, 190 250, 250 240 S 330 170, 370 150', largura: 3, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [30, 0, 370, 0] });
    return (t, em) => { a.set(p(t, em, 0.4, 1.1)); b.set(p(t, em, 0.7, 1.1), 0, null, 0.9); };
  }
  if (icone === 'assessoria') {
    const pn = painelVidro(pai, { w: 390, h: 240, raio: 26, tema: 'claro', x: 30, y: 50 });
    pastilha(pn.conteudo, { inset: '14px', borderRadius: '16px', background: `linear-gradient(130deg, ${COR.luz}, ${COR.lavanda} 50%, #FF8A57)`, opacity: 0.55 });
    const play = pastilha(pn.conteudo, { left: '163px', top: '74px', width: '64px', height: '64px', borderRadius: '32px', background: 'rgba(255,255,255,0.85)', boxShadow: '0 10px 30px rgba(43,40,80,0.25)' });
    play.innerHTML = `<svg width="64" height="64"><path d="M26 20 L46 32 L26 44 Z" fill="${COR.laranja}"/></svg>`;
    const barra = pastilha(pn.conteudo, { left: '30px', right: '30px', bottom: '26px', height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.6)' });
    const enche = el('div', { height: '6px', borderRadius: '3px', background: COR.laranja }, barra);
    const canais = ['conversa', 'sino', 'pessoa'].map((n, i) => {
      const w = pastilha(pai, { left: `${60 + i * 120}px`, top: '320px' });
      const c = painelVidro(w, { w: 96, h: 96, raio: 48, tema: 'claro' });
      iconeVidro(c.conteudo, { nome: n, tamanho: 72, x: 12, y: 12, paleta: i === 1 ? 'violeta' : 'laranja' });
      return w;
    });
    return (t, em) => {
      play.style.transform = `scale(${p(t, em, 0.4).toFixed(4)})`;
      enche.style.width = `${mix(0, 70, p(t, em, 0.6, 2.4))}%`;
      canais.forEach((w, i) => { w.style.transform = `scale(${ease.outBack(p(t, em, 0.6 + i * 0.15, 0.6)).toFixed(4)})`; });
    };
  }
  if (icone === 'tecnologia') {
    const pn = painelVidro(pai, { w: 420, h: 380, raio: 28, tema: 'claro', x: 20, y: 30 });
    const lado = pastilha(pn.conteudo, { left: '16px', top: '16px', bottom: '16px', width: '64px', borderRadius: '20px', background: COR.indigo, opacity: 0.92 });
    [0, 1, 2, 3].forEach((i) => pastilha(lado, { left: '18px', top: `${22 + i * 56}px`, width: '28px', height: '28px', borderRadius: '9px', background: i === 1 ? COR.laranja : 'rgba(255,255,255,0.25)' }));
    const linhas = [0, 1, 2].map((i) => {
      const l = pastilha(pn.conteudo, { left: '100px', top: `${26 + i * 70}px`, height: '50px', borderRadius: '14px', background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.9)', overflow: 'hidden' });
      pastilha(l, { left: '14px', top: '18px', width: `${120 - i * 25}px`, height: '12px', borderRadius: '6px', background: COR.indigo, opacity: 0.2 });
      const sw = pastilha(l, { right: '14px', top: '13px', width: '46px', height: '24px', borderRadius: '12px', background: 'rgba(43,40,80,0.15)' });
      const bola = pastilha(sw, { top: '3px', left: '3px', width: '18px', height: '18px', borderRadius: '9px', background: '#fff' });
      return { l, sw, bola };
    });
    const s = sv('svg', { width: 420, height: 380, style: 'position:absolute;inset:0;overflow:visible' }, pn.conteudo);
    const tb = traco(s, { id: `svt${k}`, d: 'M110 340 C 170 330, 200 260, 260 280 S 350 250, 395 236', largura: 3, cores: ['#FF8A57', COR.laranja, COR.luz], gradiente: [110, 0, 395, 0] });
    return (t, em) => {
      const liga = p(t, em, 1.0, 0.4);
      linhas.forEach(({ l, sw, bola }, i) => {
        l.style.width = `${290 * p(t, em, 0.3 + i * 0.12)}px`;
        if (i === 0) { sw.style.background = liga > 0.5 ? COR.laranja : 'rgba(43,40,80,0.15)'; bola.style.left = `${mix(3, 25, liga)}px`; }
      });
      tb.set(p(t, em, 0.8, 1.0));
    };
  }
  // vendas: três colunas (processo, sistema, equipa) com cartões a avançar
  [0, 1, 2].forEach((c) => {
    const col = painelVidro(pai, { w: 128, h: 330, raio: 22, tema: 'claro', x: 20 + c * 142, y: 50 });
    pastilha(col.conteudo, { left: '16px', top: '18px', width: '60px', height: '10px', borderRadius: '5px', background: c === 2 ? COR.laranja : COR.indigo, opacity: c === 2 ? 0.9 : 0.3 });
  });
  const fichas = [0, 1, 2, 3].map((i) => {
    const f = pastilha(pai, { top: `${110 + i * 62}px`, width: '100px', height: '46px', borderRadius: '12px', background: 'rgba(255,255,255,0.92)', boxShadow: '0 8px 20px rgba(43,40,80,0.14)' });
    const ponto = pastilha(f, { left: '10px', top: '17px', width: '12px', height: '12px', borderRadius: '6px' });
    pastilha(f, { left: '30px', top: '19px', width: '52px', height: '8px', borderRadius: '4px', background: COR.indigo, opacity: 0.2 });
    return { f, ponto };
  });
  return (t, em) => fichas.forEach(({ f, ponto }, i) => {
    const avanco = clamp(prog(t, em + 0.4 + i * BATIDA, em + 2.8 + i * BATIDA) * 2.2 - i * 0.15, 0, 2);
    f.style.left = `${34 + avanco * 142}px`;
    f.style.opacity = clamp(prog(t, em + 0.2 + i * 0.1, em + 0.6 + i * 0.1));
    ponto.style.background = avanco > 1.6 ? COR.laranja : COR.lavanda;
  });
}

/* ------------------------------------------------------------------ 4 · serviços (compassos 18–29) */
// Um cartão de vidro claro por cada dois compassos, a deslizar na horizontal. Cada cartão tem a
// estrutura da referência: ícone num quadrado de vidro, rótulo em maiúsculas, título, benefício,
// pílulas com os serviços e, à direita, a imagem do serviço. Por baixo, pontos que marcam o cartão
// ativo; à volta, peças de interface de vidro. No compasso 29 os cinco arrumam-se numa grelha.
function cenaServicos(palco) {
  const TITULO = compasso(18), ENTRADAS = [19, 21, 23, 25, 27].map(compasso), COLAGEM = compasso(29), FIM = compasso(30);
  const CW = 1280, CH = 600, CX = 960, CY = 560;
  // poses do cartão (centro e escala) em função de s: -1 à espera (direita), 0 ativo, 1 atrás à esquerda, 2 fora
  const POSES = [
    { x: 1500, y: 0, s: 0.92, o: 0, blur: 0 },
    { x: 0, y: 0, s: 1, o: 1, blur: 0 },
    { x: -1180, y: 0, s: 0.86, o: 0.5, blur: 6 },
    { x: -2300, y: 0, s: 0.8, o: 0, blur: 10 },
  ];
  const CHAVES = Object.keys(POSES[0]);
  const misturar = (a, b, f) => Object.fromEntries(CHAVES.map((c) => [c, mix(a[c], b[c], f)]));
  const poseCarrossel = (s) => { const v = clamp(s, -1, 2) + 1, i = Math.min(2, Math.floor(v)); return misturar(POSES[i], POSES[i + 1], v - i); };
  // grelha final: três em cima, dois em baixo, a 40 %
  const GS = 0.4, GW = CW * GS, GH = CH * GS, GG = 24;
  const GRELHA = [0, 1, 2].map((k) => [(1920 - 3 * GW - 2 * GG) / 2 + GW / 2 + k * (GW + GG), 250 + GH / 2])
    .concat([0, 1].map((k) => [(1920 - 2 * GW - GG) / 2 + GW / 2 + k * (GW + GG), 250 + GH + GG + GH / 2]));
  const poseGrelha = (k) => ({ x: GRELHA[k][0] - CX, y: GRELHA[k][1] - CY, s: GS, o: 1, blur: 0 });

  const root = camada(palco);
  const cab = el('div', { position: 'absolute', left: '0', width: '1920px' }, root);
  const titulo = texto(cab, { texto: 'Como podemos [ajudar]?', tamanho: 52, cor: COR.indigo, stagger: 0.07 });

  const palcoC = camada(root);
  const cartoes = SERVICOS.map((s, k) => {
    const w = el('div', { position: 'absolute', left: `${CX - CW / 2}px`, top: `${CY - CH / 2}px`, width: `${CW}px`, height: `${CH}px` }, palcoC);
    const pn = painelVidro(w, { w: CW, h: CH, raio: 44, tema: 'claro' });
    const caixa = el('div', { position: 'absolute', left: '64px', top: '64px', width: '120px', height: '120px' }, pn.conteudo);
    painelVidro(caixa, { w: 120, h: 120, raio: 32, tema: 'claro', desfoque: 12 });
    const ic = iconeVidro(caixa, { nome: ICONE_SERVICO[s.icone], tamanho: 92, x: 14, y: 14 });
    const destaque = s.icone === 'vendas';
    rotulo(pn.conteudo, { texto: destaque ? 'Em destaque' : `Serviço ${k + 1} de 5`, x: 64, y: 222, cor: destaque ? COR.brasa : COR.cinza });
    const tit = partirTitulo(s.titulo);
    const linhas = tit.split('\n').length;
    const tTitulo = texto(pn.conteudo, { texto: tit, tamanho: 52, cor: COR.indigo, alinhamento: 'left', stagger: 0.06, x: 64, y: 254, largura: 620 });
    const ben = BENEFICIO_LINHAS[k];
    const tBen = texto(pn.conteudo, { texto: ben, tamanho: 28, cor: COR.cinza, alinhamento: 'left', stagger: 0.03, x: 64, y: 254 + linhas * 52 * 1.12 + 16, largura: 620, entrelinha: 1.25 });
    const fila = el('div', { position: 'absolute', left: '64px', bottom: '60px', display: 'flex', gap: '12px' }, pn.conteudo);
    const chips = s.itens.map((item) => {
      const c = el('div', { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 22px 12px 16px', borderRadius: '30px', background: 'rgba(255,255,255,0.8)', border: '1px solid #fff', boxShadow: '0 8px 22px rgba(43,40,80,0.10)', fontFamily: LETRA, fontWeight: 400, fontSize: '21px', color: COR.indigo, whiteSpace: 'nowrap' }, fila);
      iconeLinha(c, { nome: 'check', tamanho: 22, cor: COR.laranja, espessura: 2.4 });
      c.appendChild(document.createTextNode(item));
      return c;
    });
    // a imagem do serviço, à direita, sobre um cartão empilhado
    const sc = subCartao(pn.conteudo, { x: 720, y: 48, w: 500, h: 410, raio: 30, desvio: 0, grelha: false });
    sc.tras.root.remove();
    const caixaV = el('div', { position: 'absolute', left: '30px', top: '-20px', width: '440px', height: '420px' }, sc.conteudo);
    const vis = visServico(caixaV, s.icone, k);
    const em = ENTRADAS[k];
    return {
      w,
      atualizar(t) {
        pn.reflexo(prog(t, em + 0.1, em + 1.1));
        ic.paralaxe(deriva(t, k) * 4, 3 + deriva(t, k + 2) * 2);
        tTitulo.set(t, em + 0.15);
        tBen.set(t, em + 0.55);
        chips.forEach((c, i) => {
          const em2 = em + (2 + i) * BATIDA;
          const q = ease.outBack(prog(t, em2, em2 + 0.45), 1.6);
          c.style.transform = `translateY(${((1 - q) * 30).toFixed(1)}px) scale(${mix(0.7, 1, q).toFixed(4)})`;
          c.style.opacity = clamp(q * 2);
        });
        vis(t, em);
      },
    };
  });

  // indicador de pontos (como os botões redondos da referência)
  const pontos = el('div', { position: 'absolute', left: '0', top: `${CY + CH / 2 + 40}px`, width: '1920px', display: 'flex', justifyContent: 'center', gap: '18px' }, root);
  const bolas = SERVICOS.map(() => el('div', { width: '18px', height: '18px', borderRadius: '50%', border: '1.5px solid rgba(43,40,80,0.25)', background: 'rgba(255,255,255,0.6)', boxSizing: 'border-box' }, pontos));

  // peças de interface de vidro à volta: navegação em pílula, quadrados de seleção e botão redondo
  const flut = camada(root);
  const nav = el('div', { position: 'absolute', left: '120px', top: '930px' }, flut);
  const navP = el('div', { position: 'relative', width: '300px', height: '96px', borderRadius: '48px', background: `linear-gradient(135deg, ${COR.luz}, ${COR.violeta} 60%, ${COR.indigo})`, boxShadow: '0 24px 50px rgba(43,40,80,0.3), inset 0 1px 0 rgba(255,255,255,0.45)' }, nav);
  ['grelha', 'documento', 'procurar'].forEach((n, j) => {
    if (j === 1) el('div', { position: 'absolute', left: `${22 + j * 92}px`, top: '12px', width: '72px', height: '72px', borderRadius: '36px', background: 'rgba(255,255,255,0.2)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)' }, navP);
    iconeLinha(navP, { nome: n, tamanho: 32, cor: '#fff', espessura: 1.8, x: 42 + j * 92, y: 32 });
  });
  const quadros = el('div', { position: 'absolute', left: '1730px', top: '200px' }, flut);
  quadradoVidro(quadros, { tamanho: 60, ativo: true, icone: 'chevE', x: 0, y: 0 });
  quadradoVidro(quadros, { tamanho: 60, icone: 'check', x: 0, y: 76 });
  quadradoVidro(quadros, { tamanho: 60, x: 0, y: 152 });
  const bot = el('div', { position: 'absolute', left: '1690px', top: '920px' }, flut);
  botaoRedondo(bot, { tamanho: 104, paleta: 'laranja', icone: 'seta' });
  const PECAS = [{ e: nav, em: TITULO + BATIDA }, { e: quadros, em: TITULO + 2 * BATIDA }, { e: bot, em: TITULO + 3 * BATIDA }];
  const flash = camada(root, { background: '#fff' });

  return (T) => {
    const ativo = T >= TITULO - 0.1 && T <= FIM + 0.02;
    mostrar(root, ativo);
    if (!ativo) return;
    const molas = ENTRADAS.map((em) => mola(T, em - 0.1, 17, 110));
    const colagem = ease.inOutQuint(prog(T, COLAGEM - 0.2, COLAGEM + 1.0));
    // o título fica ao centro enquanto está sozinho e sobe quando chega o primeiro cartão
    cab.style.top = `${mix(540 - 29, 104, ease.inOutQuint(prog(T, ENTRADAS[0] - 0.35, ENTRADAS[0] + 0.25)))}px`;
    titulo.set(T, TITULO + 0.1);

    palcoC.style.transform = `scale(${mix(1, 1.04, ease.outCubic(prog(T, COLAGEM + 0.8, FIM))).toFixed(4)})`;
    let ativoK = -1;
    cartoes.forEach((c, k) => {
      if (T < ENTRADAS[k] - 0.2) { mostrar(c.w, false); return; }
      ativoK = k;
      const s = -1 + molas[k] + molas.slice(k + 1).reduce((a, b) => a + b, 0);
      const q = misturar(poseCarrossel(s), poseGrelha(k), colagem);
      const o = Math.max(q.o, colagem);
      mostrar(c.w, o > 0.01);
      if (o <= 0.01) return;
      c.w.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) scale(${q.s.toFixed(4)})`;
      // opacidade abaixo de 1 corta o desfoque do vidro (backdrop-filter): o cartão ativo fica a 1
      c.w.style.opacity = o > 0.97 ? 1 : o;
      desfocar(c.w, q.blur);
      c.w.style.zIndex = Math.round(100 - Math.abs(s) * 10 + (colagem > 0.5 ? k : 0));
      c.atualizar(T);
    });
    pontos.style.opacity = 1 - colagem;
    bolas.forEach((b, k) => {
      const on = k === ativoK;
      b.style.background = on ? COR.laranja : 'rgba(255,255,255,0.6)';
      b.style.borderColor = on ? COR.laranja : 'rgba(43,40,80,0.25)';
      b.style.boxShadow = on ? '0 0 18px rgba(255,82,26,0.55)' : 'none';
    });
    pontos.style.display = T >= ENTRADAS[0] - 0.2 ? 'flex' : 'none';

    flut.style.opacity = 1 - colagem;
    PECAS.forEach(({ e, em }, i) => {
      mostrar(e, T >= em - 0.1);
      const m = mola(T, em - 0.05, 12, 150);
      e.style.transform = `translate(${(deriva(T * 0.6, i + 20) * 10).toFixed(1)}px, ${((1 - m) * 120 + deriva(T * 0.6, i + 30) * 8).toFixed(1)}px) scale(${mix(0.6, 1, m).toFixed(4)})`;
      e.style.opacity = clamp(m * 2);
    });
    flash.style.opacity = 0.35 * clarao(T, COLAGEM, 0.5);
  };
}

/* ------------------------------------------------------------------ 5 · método (compassos 30–36) */
// Na pausa da trilha, de volta ao escuro, a frase do método; na subida, os quatro passos batida a
// batida em linha; na queda encaixam numa lista de vidro (como a lista da referência), cada um com
// o seu visto. Ao lado, um cartão com o que muda, uma frase por compasso, e um cartão empilhado
// com as linhas a subir. Sem números.
function cenaMetodo(palco) {
  const PAUSA = compasso(30), SUBIDA = compasso(31), QUEDA = compasso(32), DEPOIS = [33, 34, 35].map(compasso), SAI = compasso(36), FIM = compasso(37);
  const PASSOS = ['Diagnosticar', 'Definir soluções', 'Implementar', 'Acompanhar'];
  const RESULTADO = ['Mais clareza.', 'Mais método.', 'Mais espaço para crescer.'];
  const L = { x: 200, y: 290, w: 640, h: 500 };
  const RC = { x: 880, y: 290, w: 840, h: 500 };
  const LINHA_H = 88, LINHA_P = 100;
  const root = camada(palco);

  const cab = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const frase = texto(cab, { texto: 'Do [diagnóstico] à autonomia.', tamanho: 60, modo: 'letras', stagger: 0.09, duracao: 0.9 });

  const lw = el('div', { position: 'absolute', left: `${L.x}px`, top: `${L.y}px` }, root);
  const lista = painelVidro(lw, { w: L.w, h: L.h, raio: 36 });
  rotulo(lista.conteudo, { texto: 'O método', x: 40, y: 34 });
  iconeLinha(lista.conteudo, { nome: 'chevD', tamanho: 24, cor: 'rgba(255,255,255,0.5)', espessura: 2, x: L.w - 64, y: 32 });

  const rw = el('div', { position: 'absolute', left: `${RC.x}px`, top: `${RC.y}px` }, root);
  const res = painelVidro(rw, { w: RC.w, h: RC.h, raio: 36 });
  rotulo(res.conteudo, { texto: 'O que muda', x: 48, y: 34 });
  const frases = RESULTADO.map((txt, i) => {
    const f = el('div', { position: 'absolute', left: '48px', top: `${100 + i * 96}px`, display: 'flex', alignItems: 'center', gap: '20px' }, res.conteudo);
    const b = el('div', { position: 'relative', width: '48px', height: '48px', flex: 'none' }, f);
    botaoRedondo(b, { tamanho: 48, paleta: 'laranja', icone: 'check' });
    const t = el('div', { fontFamily: LETRA, fontWeight: 300, fontSize: '40px', color: '#fff', whiteSpace: 'nowrap', letterSpacing: '-0.01em' }, f);
    t.textContent = txt;
    return f;
  });
  const sc = subCartao(rw, { x: RC.w - 320, y: 350, w: 360, h: 170, raio: 24, tema: 'claro', desvio: 14 });
  const gs = sv('svg', { width: 360, height: 170, style: 'position:absolute;inset:0;overflow:visible' }, sc.conteudo);
  const g1 = traco(gs, { id: 'me1', d: 'M28 145 C 100 140, 130 105, 180 96 S 280 45, 332 30', largura: 4, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [28, 0, 332, 0] });
  const g2 = traco(gs, { id: 'me2', d: 'M28 130 C 110 134, 160 115, 210 115 S 300 85, 332 76', largura: 3, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [28, 0, 332, 0] });

  const passos = PASSOS.map((txt) => {
    const w = el('div', { position: 'absolute' }, root);
    const pn = painelVidro(w, { w: 560, h: LINHA_H, raio: 24, desfoque: 18, base: false });
    const anel = el('div', { position: 'absolute', left: '26px', top: `${(LINHA_H - 34) / 2}px`, width: '34px', height: '34px', borderRadius: '10px', border: '1.5px solid rgba(255,255,255,0.4)', boxSizing: 'border-box' }, pn.conteudo);
    const cheio = el('div', { position: 'absolute', inset: '-1.5px', borderRadius: '10px', background: `linear-gradient(150deg, #FF8A57, ${COR.laranja} 55%, ${COR.brasa})`, boxShadow: '0 6px 16px rgba(255,82,26,0.45)' }, anel);
    const visto = iconeLinha(cheio, { nome: 'check', tamanho: 22, cor: '#fff', espessura: 2.6, x: 6, y: 6 });
    const rot = el('div', { position: 'absolute', left: '80px', top: '0', height: `${LINHA_H}px`, display: 'flex', alignItems: 'center', fontFamily: LETRA, fontWeight: 300, fontSize: '32px', color: '#fff', whiteSpace: 'nowrap' }, pn.conteudo);
    rot.textContent = txt;
    const seta = iconeLinha(pn.conteudo, { nome: 'chevR', tamanho: 24, cor: 'rgba(255,255,255,0.5)', espessura: 2, x: 560 - 52, y: (LINHA_H - 24) / 2 });
    return { w, pn, cheio, visto, seta };
  });
  const flash = camada(root, { background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.8), transparent 60%)' });

  return (T) => {
    const ativo = T >= PAUSA - 0.02 && T <= FIM + 0.1;
    mostrar(root, ativo);
    if (!ativo) return;
    const sobe = ease.inOutQuint(prog(T, QUEDA - 0.25, QUEDA + 0.35));
    const encaixe = ease.inOutQuint(prog(T, QUEDA - 0.1, QUEDA + 0.5));
    const sai = ease.inCubic(prog(T, SAI, FIM));
    const mp = mola(T, QUEDA - 0.15, 15, 120);
    root.style.transform = `scale(${mix(1, 2.2, sai).toFixed(4)})`;
    root.style.opacity = sai > 0 ? 1 - sai : '';
    desfocar(root, sai * 18);

    cab.style.top = `${mix(540 - 34, 140, sobe)}px`;
    cab.style.transform = `scale(${mix(1, 0.8, sobe)})`;
    frase.set(T, PAUSA + 0.25);

    [lw, rw].forEach((w, i) => {
      const m = mola(T, QUEDA - 0.15 + i * 0.12, 15, 120);
      mostrar(w, m > 0.001);
      w.style.transform = `translateY(${((1 - m) * 80).toFixed(1)}px) scale(${mix(0.92, 1, m).toFixed(4)})`;
      w.style.opacity = clamp(m * 2);
      desfocar(w, clamp(1 - m * 1.5) * 12);
    });
    lista.reflexo(prog(T, QUEDA, QUEDA + 1));
    res.reflexo(prog(T, QUEDA + 0.15, QUEDA + 1.15));
    g1.set(ease.inOutCubic(prog(T, QUEDA + 0.4, DEPOIS[2] + 0.6)));
    g2.set(ease.inOutCubic(prog(T, QUEDA + 0.7, DEPOIS[2] + 1.0)), 0, null, 0.9);

    let ultimo = -1;
    passos.forEach((ps, i) => {
      const em = SUBIDA + i * BATIDA;
      mostrar(ps.w, T >= em - 0.05);
      if (T < em - 0.05) return;
      const m = mola(T, em - 0.05, 12, 200);
      const largura = mix(380, L.w - 48, encaixe);
      const x = mix(160 + i * 410, L.x + 24, encaixe);
      const y = mix(560, L.y + 88 + i * LINHA_P, encaixe) + (1 - m) * 60;
      const v = ease.outBack(prog(T, QUEDA + 0.35 + i * 2 * BATIDA, QUEDA + 0.7 + i * 2 * BATIDA), 1.8);
      if (v > 0.5) ultimo = i;
      ps.w.style.left = `${x.toFixed(1)}px`;
      ps.w.style.top = `${y.toFixed(1)}px`;
      ps.w.style.transform = `scale(${mix(0.8, 1, m).toFixed(4)})`;
      ps.w.style.opacity = clamp(m * 2);
      ps.pn.root.style.width = `${largura}px`;
      ps.seta.style.left = `${largura - 52}px`;
      ps.seta.style.opacity = encaixe;
      ps.cheio.style.opacity = clamp(v * 2);
      ps.visto.style.transform = `scale(${clamp(v, 0, 1.3).toFixed(3)})`;
    });
    // a linha do último passo concluído fica realçada, como a linha ativa da lista na referência
    passos.forEach((ps, i) => { ps.pn.root.style.background = i === ultimo ? 'linear-gradient(160deg, rgba(185,179,242,0.32), rgba(111,103,214,0.18))' : ''; });

    frases.forEach((f, i) => {
      const em = DEPOIS[i];
      const m = mola(T, em - 0.05, 13, 150);
      f.style.display = T >= em - 0.05 ? 'flex' : 'none';
      f.style.transform = `translateX(${((1 - m) * 80).toFixed(1)}px)`;
      f.style.opacity = clamp(m * 2);
      desfocar(f, clamp(1 - m * 1.5) * 10);
    });
    flash.style.opacity = 0.3 * clarao(T, QUEDA, 0.5);
  };
}

/* ------------------------------------------------------------------ 6 · fecho (compasso 37 ao fim) */
// Pergunta na respiração, a frase do futuro no clímax final, o botão e os contactos, e o logótipo:
// o globo cai em vidro, salta e dá uma volta; as letras entram; a luz deixa-o original.
function cenaFecho(palco) {
  const PERGUNTA = compasso(37), FRASE = compasso(38), GOLPE = compasso(39), CHAMADA = compasso(40), BOTAO = compasso(41);
  const CONTACTOS = compasso(41) + 2 * BATIDA, LIMPA = compasso(43), POUSO = [batida(171), batida(172)], LUZ = compasso(44);
  const LISTA = [['telefone', MARCA.telefones[0]], ['telefone', MARCA.telefones[1]], ['email', MARCA.email], ['globo', MARCA.website]];
  const root = camada(palco);

  const pergunta = texto(root, { texto: 'Qual é o próximo passo da sua empresa?', tamanho: 58, stagger: 0.06, y: 540 - 32 });

  const cabF = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const futuro = texto(cabF, { texto: 'Vamos construir o [futuro] do seu negócio.', tamanho: 66, stagger: 0.07 });

  const blocoC = el('div', { position: 'absolute', left: '0', top: '455px', width: '1920px' }, root);
  const chamada = texto(blocoC, { texto: 'Fale com os nossos consultores.', tamanho: 40, cor: 'rgba(255,255,255,0.85)', stagger: 0.05 });

  const BW = 440, BH = 104;
  const botao = el('div', {
    position: 'absolute', left: `${960 - BW / 2}px`, top: '560px', width: `${BW}px`, height: `${BH}px`, borderRadius: `${BH / 2}px`, overflow: 'hidden',
    background: `linear-gradient(135deg, #FF8A57 0%, ${COR.laranja} 45%, ${COR.brasa} 100%)`,
    boxShadow: '0 24px 60px rgba(255,82,26,0.45), 0 0 60px rgba(255,82,26,0.3), inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -6px 14px rgba(120,20,0,0.35)',
  }, root);
  el('div', { position: 'absolute', left: '10px', right: '10px', top: '6px', height: '44px', borderRadius: '40px', background: 'linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0.03))' }, botao);
  const brilhoBotao = el('div', { position: 'absolute', top: '-40px', width: '90px', height: '200px', transform: 'rotate(22deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)' }, botao);
  const rotuloB = el('div', { position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', fontFamily: LETRA, fontWeight: 400, fontSize: '36px', color: '#fff' }, botao);
  rotuloB.appendChild(document.createTextNode('Pedir cotação'));
  iconeLinha(rotuloB, { nome: 'seta', tamanho: 30, cor: '#fff', espessura: 2.2 });

  const fila = el('div', { position: 'absolute', left: '0', width: '1920px', display: 'flex', justifyContent: 'center', gap: '16px' }, root);
  const contactos = LISTA.map(([ic, c]) => {
    const largura = 76 + c.length * 15;
    const w = el('div', { position: 'relative', width: `${largura}px`, height: '72px', flex: 'none' }, fila);
    const pn = painelVidro(w, { w: largura, h: 72, raio: 36, desfoque: 18 });
    iconeLinha(pn.conteudo, { nome: ic, tamanho: 26, cor: COR.lavanda, espessura: 1.8, x: 26, y: 23 });
    const r = el('div', { position: 'absolute', left: '64px', top: '0', height: '72px', display: 'flex', alignItems: 'center', fontFamily: LETRA, fontWeight: 300, fontSize: '27px', color: '#fff', whiteSpace: 'nowrap' }, pn.conteudo);
    r.textContent = c;
    return w;
  });

  const final = camada(root);
  const halo = el('div', { position: 'absolute', top: '20px', width: '1000px', height: '720px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,82,26,0.32) 0%, rgba(111,103,214,0.3) 40%, transparent 68%)' }, final);
  const LARG = 520;
  const suporte = el('div', { position: 'absolute', left: `${960 - LARG / 2}px`, top: '250px' }, final);
  const logo = logoGlobo(suporte, { largura: LARG });
  const blocoS = el('div', { position: 'absolute', left: '0', top: '620px', width: '1920px' }, final);
  const slogan = texto(blocoS, { texto: MARCA.slogan.join(' '), tamanho: 32, cor: 'rgba(255,255,255,0.9)', stagger: 0.04 });
  const flash = camada(final, { background: 'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.85), transparent 50%)' });

  return (T) => {
    const ativo = T >= PERGUNTA - 0.1;
    mostrar(root, ativo);
    if (!ativo) return;
    const sobe = ease.inOutQuint(prog(T, CHAMADA - 0.3, CHAMADA + 0.35));
    const limpa = ease.inCubic(prog(T, LIMPA - 0.1, LIMPA + 0.4));
    const bf = clarao(T, GOLPE, 1.6);
    const mb = mola(T, BOTAO - 0.05, 9, 180);
    const carrega = 1 - 0.06 * Math.sin(Math.PI * prog(T, BOTAO + 2 * BATIDA, BOTAO + 2 * BATIDA + 0.25));
    const fade = prog(T, DUR - 0.9, DUR - 0.1);
    const rodape = ease.inOutQuint(prog(T, LIMPA - 0.1, LIMPA + 0.6));

    pergunta.set(T, PERGUNTA + 0.1, FRASE - 0.4);

    cabF.style.top = `${mix(540 - 37, 220, sobe)}px`;
    cabF.style.transform = `scale(${mix(1, 0.72, sobe)})`;
    cabF.style.opacity = 1 - limpa;
    cabF.style.textShadow = bf > 0 ? `0 0 ${40 * bf}px rgba(255,82,26,${0.8 * bf})` : 'none';
    futuro.set(T, FRASE + 0.05);

    blocoC.style.opacity = 1 - limpa;
    chamada.set(T, CHAMADA + 0.1);

    mostrar(botao, T > BOTAO - 0.1 && limpa < 1);
    botao.style.transform = `translateY(${((1 - mb) * 60).toFixed(1)}px) scale(${(mix(0.6, 1, mb) * carrega).toFixed(4)})`;
    botao.style.opacity = clamp(mb * 2) * (1 - limpa);
    brilhoBotao.style.left = `${mix(-200, 580, ease.inOutCubic(prog(T, BOTAO + 0.4, BOTAO + 1.3)))}px`;

    fila.style.top = `${mix(730, 940, rodape)}px`;
    fila.style.transform = `scale(${mix(1, 0.8, rodape).toFixed(4)})`;
    fila.style.opacity = 1 - fade;
    contactos.forEach((w, i) => {
      const em = CONTACTOS + i * BATIDA;
      mostrar(w, T >= em - 0.1);
      const m = mola(T, em - 0.05, 14, 160);
      w.style.transform = `translateY(${((1 - m) * 50).toFixed(1)}px)`;
      w.style.opacity = clamp(m * 2);
    });

    mostrar(final, T > LIMPA);
    if (T <= LIMPA) return;
    const luz = ease.inOutCubic(prog(T, LUZ, LUZ + 0.8));
    halo.style.left = `${460 + deriva(T, 2) * 80}px`;
    halo.style.opacity = 0.55 * (1 - luz * 0.6) * (1 - fade);
    suporte.style.opacity = (1 - fade) * clamp(prog(T, LIMPA, LIMPA + 0.15));
    const sq = achatamento(T, POUSO, [0.14, 0.06]);
    logo.set({
      luz,
      giro: mix(0, 360, ease.inOutCubic(prog(T, LIMPA + 0.05, LUZ - 0.1))),
      globoY: quedaComSaltos(T, LIMPA + 0.05, POUSO, 700, [70]),
      globoEsc: [1 + sq * 0.7, 1 - sq],
      letrasEntrada: prog(T, POUSO[1] - 0.05, POUSO[1] + 1.0),
    });
    blocoS.style.opacity = 1 - fade;
    slogan.set(T, LUZ + 0.8);
    flash.style.opacity = 0.3 * (clarao(T, POUSO[0], 0.4) + clarao(T, LUZ, 0.9));
  };
}
