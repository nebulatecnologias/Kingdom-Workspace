// Cenas 4 a 6: serviços (carrossel de vidro claro), método e fecho.

const SERVICOS = [
  { area: 'Área', titulo: 'Desenvolvimento Editorial', beneficio: 'Apresente-se ao nível do que já entrega.', itens: ['Identidade visual', 'Propostas técnicas', 'Perfis corporativos'], icone: 'editorial' },
  { area: 'Área', titulo: 'Consultoria Estratégica', beneficio: 'Decisões com base em dados, não em palpites.', itens: ['Plano de negócios', 'Planeamento estratégico', 'Advisory'], icone: 'estrategia' },
  { area: 'Área', titulo: 'Assessoria Estratégica', beneficio: 'Seja visto por quem decide.', itens: ['Produção audiovisual', 'Redes sociais', 'Campanhas'], icone: 'assessoria' },
  { area: 'Área', titulo: 'Desenvolvimento Tecnológico', beneficio: 'Venda e gira com sistemas, não com memória.', itens: ['Dashboards de gestão', 'Websites e aplicativos', 'CRM'], icone: 'tecnologia' },
  { area: 'Em destaque', titulo: 'Kingdom Sales Performance', beneficio: 'Uma equipa a vender os seus produtos e serviços.', itens: ['Processo', 'Sistema', 'Equipa comercial'], icone: 'vendas' },
];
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
      pg.root.style.transform = `rotate(${((i - 1) * 8 * p(t, em, 0.3 + i * 0.1)).toFixed(2)}deg)`;
      linhas.forEach((l, j) => { l.style.width = `${(150 - (j % 3) * 30) * p(t, em, 0.5 + j * 0.06)}px`; });
    });
  }
  if (icone === 'estrategia') {
    const pn = painelVidro(pai, { w: 400, h: 330, raio: 26, tema: 'claro', x: 30, y: 50 });
    const s = sv('svg', { width: 400, height: 330, style: 'position:absolute;inset:0;overflow:visible' }, pn.conteudo);
    [0, 1, 2, 3].forEach((l) => sv('line', { x1: 30, x2: 370, y1: 70 + l * 62, y2: 70 + l * 62, stroke: COR.indigo, 'stroke-opacity': 0.14, 'stroke-dasharray': '4 6' }, s));
    const a = tubo(s, { id: `sve${k}`, d: 'M30 270 C 120 260, 150 200, 210 180 S 300 90, 370 70', largura: 14, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [30, 0, 370, 0] });
    const b = tubo(s, { id: `svf${k}`, d: 'M30 290 C 140 300, 190 250, 250 240 S 330 170, 370 150', largura: 10, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [30, 0, 370, 0] });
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
    const tb = tubo(s, { id: `svt${k}`, d: 'M110 340 C 170 330, 200 260, 260 280 S 350 250, 395 236', largura: 12, cores: ['#FF8A57', COR.laranja, COR.luz], gradiente: [110, 0, 395, 0] });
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
// Carrossel 3D de cartões de vidro claro, um a cada dois compassos. No compasso 29 os cinco
// deitam-se num plano inclinado, como a colagem da imagem de referência.
function cenaServicos(palco) {
  const TITULO = compasso(18), ENTRADAS = [19, 21, 23, 25, 27].map(compasso), COLAGEM = compasso(29), FIM = compasso(30);
  const CW = 1080, CH = 560;
  const POSES = [
    { x: 1500, y: 40, z: -300, rx: 6, ry: -50, rz: 4, s: 1, o: 0, blur: 0 },
    { x: 0, y: 0, z: 0, rx: 5, ry: -9, rz: 0, s: 1, o: 1, blur: 0 },
    { x: -760, y: -30, z: -700, rx: 4, ry: 32, rz: -2, s: 1, o: 0.6, blur: 5 },
    { x: -1500, y: -60, z: -1400, rx: 4, ry: 42, rz: -3, s: 1, o: 0, blur: 9 },
  ];
  const CHAVES = Object.keys(POSES[0]);
  const misturar = (a, b, f) => Object.fromEntries(CHAVES.map((c) => [c, mix(a[c], b[c], f)]));
  const poseCarrossel = (s) => { const v = clamp(s, -1, 2) + 1, i = Math.min(2, Math.floor(v)); return misturar(POSES[i], POSES[i + 1], v - i); };
  const COLAGEM_XY = [[-560, -250], [330, -300], [-120, 60], [600, 130], [-560, 380]];
  const poseColagem = (k, t) => ({ x: COLAGEM_XY[k][0] + deriva(t * 0.5, k) * 14, y: COLAGEM_XY[k][1] + 40 + deriva(t * 0.5, k + 4) * 10, z: k === 4 ? 60 : 0, rx: 40, ry: 0, rz: -22, s: 0.56, o: 1, blur: 0 });

  const root = camada(palco);
  const cab = el('div', { position: 'absolute', left: '0', top: '96px', width: '1920px' }, root);
  const titulo = texto(cab, { texto: 'Como podemos [ajudar]?', tamanho: 52, cor: COR.indigo, stagger: 0.07 });

  const tela = svgTela(root);
  const f1 = tubo(tela, { id: 'svf1', largura: 30, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [0, 0, 1920, 0] });
  const f2 = tubo(tela, { id: 'svf2', largura: 22, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [1920, 0, 0, 0] });

  const persp = camada(root, { perspective: '2200px' });
  const cartoes = SERVICOS.map((s, k) => {
    const w = el('div', { position: 'absolute', left: `${960 - CW / 2}px`, top: `${590 - CH / 2}px`, width: `${CW}px`, height: `${CH}px` }, persp);
    const pn = painelVidro(w, { w: CW, h: CH, raio: 44, tema: 'claro' });
    const ic = iconeVidro(pn.conteudo, { nome: ICONE_SERVICO[s.icone], tamanho: 140, x: 56, y: 48 });
    let etiqueta = null;
    if (s.icone === 'vendas') {
      etiqueta = pastilha(pn.conteudo, { left: '230px', top: '92px', padding: '10px 22px', borderRadius: '30px', background: 'rgba(255,82,26,0.12)', border: '1px solid rgba(255,82,26,0.35)', fontFamily: LETRA, fontWeight: 400, fontSize: '22px', color: COR.brasa });
      etiqueta.textContent = s.area;
    }
    const tit = partirTitulo(s.titulo);
    const linhas = tit.split('\n').length;
    const tTitulo = texto(pn.conteudo, { texto: tit, tamanho: 46, cor: COR.indigo, alinhamento: 'left', stagger: 0.06, x: 56, y: 212, largura: 560 });
    const tBen = texto(pn.conteudo, { texto: s.beneficio, tamanho: 26, cor: COR.cinza, alinhamento: 'left', stagger: 0.03, x: 56, y: 212 + linhas * 46 * 1.12 + 14, largura: 560 });
    const fila = pastilha(pn.conteudo, { left: '56px', bottom: '52px', display: 'flex', gap: '12px' });
    const chips = s.itens.map((item) => {
      const c = el('div', { padding: '12px 22px', borderRadius: '30px', background: 'rgba(255,255,255,0.75)', border: '1px solid #fff', boxShadow: '0 8px 22px rgba(43,40,80,0.10)', fontFamily: LETRA, fontWeight: 400, fontSize: '21px', color: COR.indigo, whiteSpace: 'nowrap' }, fila);
      c.textContent = item;
      return c;
    });
    const caixa = pastilha(pn.conteudo, { left: '620px', top: '40px', width: '440px', height: '460px' });
    const vis = visServico(caixa, s.icone, k);
    const em = ENTRADAS[k];
    return {
      w,
      atualizar(t) {
        pn.reflexo(prog(t, em + 0.1, em + 1.1));
        ic.paralaxe(deriva(t, k) * 5, 4 + deriva(t, k + 2) * 3);
        if (etiqueta) etiqueta.style.opacity = clamp(prog(t, em + 0.5, em + 0.9));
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

  // peças de interface em vidro à volta do carrossel (como na referência): navegação, botão e lista
  const flut = camada(root);
  const PECAS = [
    { em: TITULO + BATIDA, x: 110, y: 930, w: 330, h: 104 },
    { em: TITULO + 2 * BATIDA, x: 1700, y: 200, w: 112, h: 112 },
    { em: TITULO + 3 * BATIDA, x: 1500, y: 905, w: 330, h: 120 },
  ];
  const pecas = PECAS.map((pc, i) => {
    const w = el('div', { position: 'absolute' }, flut);
    if (i === 0) {
      const nav = el('div', { position: 'relative', width: `${pc.w}px`, height: `${pc.h}px`, borderRadius: `${pc.h / 2}px`, background: `linear-gradient(135deg, ${COR.luz}, ${COR.violeta} 60%, ${COR.indigo})`, boxShadow: '0 24px 50px rgba(43,40,80,0.3), inset 0 1px 0 rgba(255,255,255,0.5)' }, w);
      ['pessoa', 'conversa', 'sino'].forEach((n, j) => {
        const b = pastilha(nav, { left: `${26 + j * 100}px`, top: '14px', width: '76px', height: '76px', borderRadius: '38px', background: j === 1 ? 'rgba(255,255,255,0.22)' : 'transparent' });
        iconeVidro(b, { nome: n, tamanho: 60, x: 8, y: 8, paleta: j === 1 ? 'laranja' : 'violeta' });
      });
    } else if (i === 1) {
      const b = painelVidro(w, { w: pc.w, h: pc.h, raio: pc.h / 2, tema: 'claro' });
      iconeVidro(b.conteudo, { nome: 'localizacao', tamanho: 80, x: 16, y: 16 });
    } else {
      const b = painelVidro(w, { w: pc.w, h: pc.h, raio: 28, tema: 'claro' });
      [0, 1].forEach((r) => {
        const linha = pastilha(b.conteudo, { left: '24px', top: `${28 + r * 40}px`, display: 'flex', alignItems: 'center', gap: '14px' });
        el('div', { width: '22px', height: '22px', borderRadius: '11px', background: r === 0 ? COR.laranja : 'rgba(43,40,80,0.14)' }, linha);
        el('div', { width: `${200 - r * 60}px`, height: '10px', borderRadius: '5px', background: COR.indigo, opacity: 0.18 }, linha);
      });
    }
    return { w, pc };
  });
  const flash = camada(root, { background: '#fff' });

  return (T) => {
    const ativo = T >= TITULO - 0.1 && T <= FIM + 0.02;
    mostrar(root, ativo);
    if (!ativo) return;
    const molas = ENTRADAS.map((em) => mola(T, em - 0.1, 17, 110));
    const colagem = ease.inOutQuint(prog(T, COLAGEM - 0.2, COLAGEM + 1.0));
    const camara = mix(1, 0.94, prog(T, TITULO, COLAGEM)) * mix(1, 1.08, ease.outCubic(prog(T, COLAGEM + 0.8, FIM)));

    cab.style.opacity = 1 - colagem;
    desfocar(cab, colagem * 10);
    titulo.set(T, TITULO + 0.1);
    f1.set(ease.outCubic(prog(T, ENTRADAS[0] - 0.4, ENTRADAS[0] + 1.6)), 0, onda(-100, 900, 2020, 420, 200, T * 0.6), 0.85);
    f2.set(ease.outCubic(prog(T, ENTRADAS[2] - 0.4, ENTRADAS[2] + 1.6)), 0, onda(2020, 980, -100, 520, 160, T * 0.5 + 1), 0.9);

    persp.style.transform = `scale(${camara.toFixed(4)})`;
    cartoes.forEach((c, k) => {
      if (T < ENTRADAS[k] - 0.2) { mostrar(c.w, false); return; }
      const s = -1 + molas[k] + molas.slice(k + 1).reduce((a, b) => a + b, 0);
      const q = misturar(poseCarrossel(s), poseColagem(k, T), colagem);
      const o = Math.max(q.o, colagem);
      mostrar(c.w, o > 0.01);
      if (o <= 0.01) return;
      c.w.style.transform = `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, ${q.z.toFixed(1)}px) rotateX(${q.rx.toFixed(2)}deg) rotateY(${q.ry.toFixed(2)}deg) rotateZ(${q.rz.toFixed(2)}deg) scale(${q.s.toFixed(4)})`;
      // opacidade abaixo de 1 corta o desfoque do vidro (backdrop-filter): o cartão ativo fica a 1
      c.w.style.opacity = o > 0.97 ? 1 : o;
      desfocar(c.w, q.blur);
      c.w.style.zIndex = Math.round(100 - Math.abs(s) * 10 + (colagem > 0.5 ? k : 0));
      c.atualizar(T);
    });

    flut.style.opacity = 1 - colagem;
    pecas.forEach(({ w, pc }, i) => {
      mostrar(w, T >= pc.em - 0.1);
      const m = mola(T, pc.em - 0.05, 12, 150);
      w.style.left = `${pc.x + deriva(T * 0.6, i + 20) * 14}px`;
      w.style.top = `${pc.y + deriva(T * 0.6, i + 30) * 12 + (1 - m) * 160}px`;
      w.style.transform = `perspective(1000px) rotateX(${((1 - m) * 50 + 8).toFixed(2)}deg) rotateY(${(i - 1) * 12}deg) scale(${mix(0.6, 1, m).toFixed(4)})`;
      w.style.opacity = clamp(m * 2);
    });
    flash.style.opacity = 0.35 * clarao(T, COLAGEM, 0.5);
  };
}

/* ------------------------------------------------------------------ 5 · método (compassos 30–36) */
// Na pausa da trilha, de volta ao escuro, a frase do método; na subida, os quatro passos batida a
// batida; na queda encaixam num painel de vidro e o resultado aparece um compasso de cada vez.
function cenaMetodo(palco) {
  const PAUSA = compasso(30), SUBIDA = compasso(31), QUEDA = compasso(32), DEPOIS = [33, 34, 35].map(compasso), SAI = compasso(36), FIM = compasso(37);
  const PASSOS = ['Diagnosticar', 'Definir soluções', 'Implementar', 'Acompanhar'];
  const RESULTADO = ['Mais clareza.', 'Mais método.', 'Mais espaço para crescer.'];
  const P = { w: 1080, h: 560, x: 300, y: 300 };
  const root = camada(palco);

  const cab = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const frase = texto(cab, { texto: 'Do [diagnóstico] à autonomia.', tamanho: 60, modo: 'letras', stagger: 0.09, duracao: 0.9 });

  const persp = camada(root, { perspective: '2000px' });
  const pw = el('div', { position: 'absolute', left: `${P.x}px`, top: `${P.y}px` }, persp);
  const painel = painelVidro(pw, { w: P.w, h: P.h, raio: 40 });
  const s = sv('svg', { width: P.w, height: P.h, style: 'position:absolute;inset:0;overflow:visible' }, painel.conteudo);
  [0, 1, 2, 3, 4].forEach((l) => sv('line', { x1: 520, x2: 1030, y1: 110 + l * 90, y2: 110 + l * 90, stroke: '#fff', 'stroke-opacity': 0.1, 'stroke-dasharray': '4 8' }, s));
  sv('line', { x1: 490, x2: 490, y1: 60, y2: 500, stroke: '#fff', 'stroke-opacity': 0.12 }, s);
  const t1 = tubo(s, { id: 'me1', d: 'M530 470 C 640 460, 690 380, 770 360 S 900 230, 1030 130', largura: 18, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [530, 0, 1030, 0] });
  const t2 = tubo(s, { id: 'me2', d: 'M530 430 C 650 440, 720 400, 800 410 S 930 330, 1030 300', largura: 12, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [530, 0, 1030, 0] });

  const passos = PASSOS.map((txt) => {
    const w = el('div', { position: 'absolute' }, root);
    const pn = painelVidro(w, { w: 420, h: 88, raio: 44, desfoque: 18 });
    const visto = pastilha(pn.conteudo, { left: '28px', top: '29px' });
    visto.innerHTML = `<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill="${COR.laranja}"/><path d="M8 15.5 L13 20 L22 10" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>`;
    const rotulo = pastilha(pn.conteudo, { left: '76px', top: '0', height: '88px', display: 'flex', alignItems: 'center', fontFamily: LETRA, fontWeight: 300, fontSize: '32px', color: '#fff', whiteSpace: 'nowrap' });
    rotulo.textContent = txt;
    return { w, pn, circulo: visto.querySelector('circle'), traco: visto.querySelector('path') };
  });

  const resultados = RESULTADO.map((txt) => {
    const w = el('div', { position: 'absolute', left: '1420px' }, root);
    const pn = painelVidro(w, { w: 440, h: 92, raio: 46, desfoque: 20 });
    const r = pastilha(pn.conteudo, { inset: '0', display: 'flex', alignItems: 'center', paddingLeft: '32px', fontFamily: LETRA, fontWeight: 300, fontSize: '30px', color: '#fff', whiteSpace: 'nowrap' });
    r.textContent = txt;
    const brilho = pastilha(w, { inset: '0', borderRadius: '46px', width: '440px', height: '92px' });
    return { w, pn, brilho };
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
    root.style.transform = `scale(${mix(1, 2.4, sai).toFixed(4)})`;
    root.style.opacity = 1 - sai;
    desfocar(root, sai * 18);

    cab.style.top = `${mix(300, 110, sobe)}px`;
    cab.style.transform = `scale(${mix(1, 0.75, sobe)})`;
    frase.set(T, PAUSA + 0.25);

    mostrar(pw, mp > 0.001);
    pw.style.transform = `rotateX(${mix(40, 10, mp).toFixed(2)}deg) rotateY(${mix(-30, -9, mp).toFixed(2)}deg) translateZ(${mix(-400, 0, mp).toFixed(1)}px)`;
    pw.style.opacity = clamp(mp * 2);
    painel.reflexo(prog(T, QUEDA, QUEDA + 1));
    t1.set(ease.inOutCubic(prog(T, QUEDA + 0.2, DEPOIS[2] + 0.6)));
    t2.set(ease.inOutCubic(prog(T, QUEDA + 0.6, DEPOIS[2] + 1.0)), 0, null, 0.85);

    passos.forEach((ps, i) => {
      const em = SUBIDA + i * BATIDA;
      mostrar(ps.w, T >= em - 0.05);
      if (T < em - 0.05) return;
      const m = mola(T, em - 0.05, 12, 200);
      const x = mix(160 + i * 410, P.x + 40, encaixe);
      const y = mix(560, P.y + 70 + i * 112, encaixe) + (1 - m) * 60;
      const v = ease.outCubic(prog(T, QUEDA + 0.35 + i * 2 * BATIDA, QUEDA + 0.75 + i * 2 * BATIDA));
      ps.w.style.left = `${x.toFixed(1)}px`;
      ps.w.style.top = `${y.toFixed(1)}px`;
      ps.w.style.transform = `perspective(1400px) rotateX(${((1 - m) * 60).toFixed(2)}deg) rotateY(${(encaixe * -9).toFixed(2)}deg) scale(${mix(0.7, 1, m).toFixed(4)})`;
      ps.w.style.opacity = clamp(m * 2);
      const largura = mix(370, 420, encaixe);
      ps.pn.root.style.width = `${largura}px`;
      ps.circulo.setAttribute('opacity', clamp(v * 2));
      ps.traco.setAttribute('stroke-dasharray', `${v} 1`);
    });

    resultados.forEach((r, i) => {
      const em = DEPOIS[i];
      mostrar(r.w, T >= em - 0.05);
      if (T < em - 0.05) return;
      const m = mola(T, em - 0.05, 13, 150);
      r.w.style.top = `${360 + i * 120 + deriva(T * 0.7, i) * 6}px`;
      r.w.style.transform = `perspective(1400px) translateX(${((1 - m) * 200).toFixed(1)}px) rotateY(${((1 - m) * -40).toFixed(2)}deg)`;
      r.w.style.opacity = clamp(m * 2);
      r.pn.reflexo(prog(T, em, em + 0.8));
      const b = clarao(T, em, 0.6);
      r.brilho.style.boxShadow = b > 0 ? `0 0 ${50 * b}px rgba(255,82,26,${0.5 * b})` : 'none';
    });
    flash.style.opacity = 0.3 * clarao(T, QUEDA, 0.5);
  };
}

/* ------------------------------------------------------------------ 6 · fecho (compasso 37 ao fim) */
// Pergunta na respiração, a frase do futuro no clímax final, o botão e os contactos, e o logótipo:
// cai em vidro, salta, gira e a luz deixa-o original.
function cenaFecho(palco) {
  const PERGUNTA = compasso(37), FRASE = compasso(38), GOLPE = compasso(39), CHAMADA = compasso(40), BOTAO = compasso(41);
  const CONTACTOS = compasso(41) + 2 * BATIDA, LIMPA = compasso(43), POUSO = [batida(171), batida(172)], LUZ = compasso(44);
  const LISTA = [MARCA.telefones[0], MARCA.telefones[1], MARCA.email, MARCA.website];
  const root = camada(palco);

  const pergunta = texto(root, { texto: 'Qual é o próximo passo\nda sua empresa?', tamanho: 58, stagger: 0.06, y: 390 });

  const tela = svgTela(root);
  const t1 = tubo(tela, { id: 'fe1', largura: 28, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [0, 0, 1920, 0] });
  const t2 = tubo(tela, { id: 'fe2', largura: 22, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [1920, 0, 0, 0] });

  const cabF = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const futuro = texto(cabF, { texto: 'Vamos construir o [futuro]\ndo seu negócio.', tamanho: 66, stagger: 0.07 });

  const blocoC = el('div', { position: 'absolute', left: '0', top: '455px', width: '1920px' }, root);
  const chamada = texto(blocoC, { texto: 'Fale com os nossos consultores.', tamanho: 40, cor: 'rgba(255,255,255,0.85)', stagger: 0.05 });

  const botao = el('div', {
    position: 'absolute', left: `${960 - 210}px`, top: '560px', width: '420px', height: '104px', borderRadius: '52px', overflow: 'hidden',
    background: `linear-gradient(135deg, #FF8A57 0%, ${COR.laranja} 45%, ${COR.brasa} 100%)`,
    boxShadow: '0 24px 60px rgba(255,82,26,0.45), inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -6px 14px rgba(120,20,0,0.35)',
  }, root);
  pastilha(botao, { left: '8px', right: '8px', top: '6px', height: '44px', borderRadius: '40px', background: 'linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.05))' });
  const brilhoBotao = pastilha(botao, { top: '-40px', width: '90px', height: '200px', transform: 'rotate(22deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)' });
  const rotulo = pastilha(botao, { inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LETRA, fontWeight: 400, fontSize: '36px', color: '#fff' });
  rotulo.textContent = 'Pedir cotação';

  const fila = el('div', { position: 'absolute', left: '0', width: '1920px', display: 'flex', justifyContent: 'center', gap: '18px' }, root);
  const contactos = LISTA.map((c) => {
    const largura = 30 + c.length * 15.5;
    const w = el('div', { position: 'relative', width: `${largura}px`, height: '72px', flex: 'none' }, fila);
    const pn = painelVidro(w, { w: largura, h: 72, raio: 36, desfoque: 18 });
    const r = pastilha(pn.conteudo, { inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LETRA, fontWeight: 300, fontSize: '27px', color: '#fff', whiteSpace: 'nowrap' });
    r.textContent = c;
    return w;
  });

  const final = camada(root, { perspective: '1400px' });
  const halo = el('div', { position: 'absolute', top: '40px', width: '1000px', height: '720px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,82,26,0.35) 0%, rgba(111,103,214,0.3) 40%, transparent 68%)' }, final);
  const suporte = el('div', { position: 'absolute', left: `${960 - 260}px`, top: '270px', transformStyle: 'preserve-3d' }, final);
  const logo = logoVidro(suporte, { largura: 520, espessura: 16 });
  const blocoS = el('div', { position: 'absolute', left: '0', top: '630px', width: '1920px' }, final);
  const slogan = texto(blocoS, { texto: MARCA.slogan.join(' '), tamanho: 32, cor: 'rgba(255,255,255,0.9)', stagger: 0.04 });
  const flash = camada(final, { background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.85), transparent 50%)' });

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
    tela.style.opacity = 1 - limpa;
    t1.set(ease.outCubic(prog(T, GOLPE - 0.2, GOLPE + 1.2)), ease.inCubic(prog(T, GOLPE + 0.9, CHAMADA + 0.6)), onda(-100, 900, 2020, 660, 120, T * 0.8));
    t2.set(ease.outCubic(prog(T, GOLPE, GOLPE + 1.4)), ease.inCubic(prog(T, GOLPE + 1.1, CHAMADA + 0.9)), onda(2020, 60, -100, 150, 90, T * 0.6 + 1.5));

    cabF.style.top = `${mix(360, 150, sobe)}px`;
    cabF.style.transform = `scale(${mix(1, 0.72, sobe)})`;
    cabF.style.opacity = 1 - limpa;
    cabF.style.textShadow = bf > 0 ? `0 0 ${40 * bf}px rgba(255,82,26,${0.8 * bf})` : 'none';
    futuro.set(T, FRASE + 0.05);

    blocoC.style.opacity = 1 - limpa;
    chamada.set(T, CHAMADA + 0.1);

    mostrar(botao, T > BOTAO - 0.1 && limpa < 1);
    botao.style.transform = `perspective(1200px) rotateX(${((1 - mb) * 70).toFixed(2)}deg) scale(${(mix(0.5, 1, mb) * carrega).toFixed(4)})`;
    botao.style.opacity = clamp(mb * 2) * (1 - limpa);
    brilhoBotao.style.left = `${mix(-200, 560, ease.inOutCubic(prog(T, BOTAO + 0.4, BOTAO + 1.3)))}px`;

    fila.style.top = `${mix(730, 930, rodape)}px`;
    fila.style.transform = `scale(${mix(1, 0.82, rodape).toFixed(4)})`;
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
    const queda = T < POUSO[0]
      ? mix(-700, 0, ease.inCubic(prog(T, LIMPA + 0.05, POUSO[0])))
      : -60 * 4 * prog(T, POUSO[0], POUSO[1]) * (1 - prog(T, POUSO[0], POUSO[1]));
    const luz = ease.inOutCubic(prog(T, LUZ, LUZ + 0.7));
    halo.style.left = `${460 + deriva(T, 2) * 80}px`;
    halo.style.opacity = (1 - luz * 0.6) * (1 - fade);
    suporte.style.transform = `translateY(${queda.toFixed(1)}px)`;
    suporte.style.opacity = (1 - fade) * clamp(prog(T, LIMPA, LIMPA + 0.15));
    logo.set(luz, mix(-540, 0, ease.outCubic(prog(T, LIMPA + 0.05, LUZ))), mix(14, 0, ease.outCubic(prog(T, LIMPA, LUZ))));
    blocoS.style.opacity = 1 - fade;
    slogan.set(T, LUZ + 0.7);
    flash.style.opacity = 0.3 * (clarao(T, POUSO[0], 0.4) + clarao(T, LUZ, 0.9));
  };
}
