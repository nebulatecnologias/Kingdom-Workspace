// Cenas 1 a 3: abertura (logótipo), problema e solução.
// Tudo assenta nos eixos X e Y (sem planos inclinados); o movimento é de posição, escala e desfoque.

const MARCA = {
  slogan: ['Um único lugar.', 'Tudo o que precisa para desenvolver o seu negócio.'],
  website: 'www.kingdomcompany.co.za',
  email: 'contact@kingdomcompany.co.za',
  telefones: ['+258 87 664 1836', '+258 85 1877 115'],
};

/** Parte um texto em linhas de no máximo `max` caracteres. */
const partirLinhas = (t, max) => {
  const linhas = [];
  let atual = '';
  t.split(' ').forEach((p) => {
    if (atual && (atual + ' ' + p).length > max) { linhas.push(atual); atual = p; } else atual = atual ? atual + ' ' + p : p;
  });
  if (atual) linhas.push(atual);
  return linhas.join('\n');
};

/** Queda com saltos decrescentes nas batidas dadas (devolve o deslocamento em y). */
const quedaComSaltos = (t, inicio, pousos, altura, alturas) => {
  if (t < inicio) return -altura;
  if (t < pousos[0]) return mix(-altura, 0, ease.inCubic(prog(t, inicio, pousos[0])));
  for (let i = 0; i < pousos.length - 1; i++) if (t < pousos[i + 1]) { const p = prog(t, pousos[i], pousos[i + 1]); return -alturas[i] * 4 * p * (1 - p); }
  return 0;
};
const achatamento = (t, pousos, forcas) => pousos.reduce((s, em, i) => (t >= em ? Math.max(s, (1 - prog(t, em, em + 0.22)) * forcas[i]) : s), 0);

/* ================================================================== 1 · abertura (0 – compasso 7) */
// O globo cai em vidro, salta nas batidas 1, 2 e 3 e dá uma volta completa sobre o seu eixo. As
// letras entram paradas por baixo. No golpe forte do compasso 3 a luz deixa o logótipo original.
function cenaAbertura(palco) {
  const CAI = batida(0), POUSA = [batida(1), batida(2), batida(3)];
  const ASSENTA = compasso(2), LUZ = compasso(3), SLOGAN = compasso(4), SAI = compasso(6), FIM = compasso(7);
  const LARG = 640;
  const root = camada(palco);

  const nucleo = camada(root);
  const luzA = el('div', { position: 'absolute', width: '1000px', height: '720px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,82,26,0.5) 0%, rgba(255,82,26,0.15) 35%, transparent 65%)' }, nucleo);
  const luzB = el('div', { position: 'absolute', width: '1100px', height: '800px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(111,103,214,0.7) 0%, rgba(111,103,214,0.22) 40%, transparent 68%)' }, nucleo);

  const suporte = el('div', { position: 'absolute', top: '200px', left: `${960 - LARG / 2}px` }, root);
  const logo = logoGlobo(suporte, { largura: LARG });

  const bloco = el('div', { position: 'absolute', top: '660px', left: '0', width: '1920px', height: '200px' }, root);
  const s1 = texto(bloco, { texto: MARCA.slogan[0], tamanho: 44 });
  const s2 = texto(bloco, { texto: MARCA.slogan[1], tamanho: 30, cor: 'rgba(255,255,255,0.78)', stagger: 0.035, y: 66 });

  // saída: painéis de vidro direitos que passam pela câmara
  const r = aleatorio(11);
  const campo = camada(root, { perspective: '900px' });
  const paineis = Array.from({ length: 12 }, () => {
    const e = { x: r() * 1920, y: r() * 1080, z: r(), w: 280 + r() * 340, h: 170 + r() * 200 };
    return { e, p: painelVidro(campo, { w: e.w, h: e.h, raio: 28, desfoque: 14, x: e.x - e.w / 2, y: e.y - e.h / 2 }) };
  });
  const flash = camada(root, { background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.9), transparent 55%)' });

  return (T) => {
    mostrar(root, T <= FIM + 0.1);
    if (T > FIM + 0.1) return;
    const sai = ease.inOutCubic(prog(T, SAI, FIM));
    const pousos = POUSA.reduce((m, em, i) => Math.max(m, clarao(T, em, 0.5) * [1, 0.6, 0.35][i]), 0) + clarao(T, LUZ, 0.9) * 1.2;
    const orb = T * 1.4;
    nucleo.style.opacity = 0.55 * clamp(prog(T, 0.2, CAI) + pousos * 0.4) * (1 - sai);
    luzA.style.left = `${460 + Math.cos(orb) * 110}px`; luzA.style.top = `${40 + Math.sin(orb) * 50}px`;
    luzB.style.left = `${410 - Math.cos(orb) * 150}px`; luzB.style.top = `${0 - Math.sin(orb) * 70}px`;

    const sq = achatamento(T, POUSA, [0.16, 0.08, 0.035]);
    suporte.style.opacity = prog(T, CAI - 0.05, CAI + 0.1) * (1 - sai);
    suporte.style.transform = `scale(${mix(1, 0.72, sai).toFixed(4)})`;
    desfocar(suporte, sai * 14);
    logo.set({
      luz: ease.inOutCubic(prog(T, LUZ, LUZ + 0.8)),
      giro: mix(0, 360, ease.inOutCubic(prog(T, CAI, ASSENTA + 0.6))),
      globoY: quedaComSaltos(T, CAI, POUSA, 760, [130, 40]),
      globoEsc: [1 + sq * 0.7, 1 - sq],
      letrasEntrada: prog(T, POUSA[2] - 0.1, POUSA[2] + 1.1),
    });

    bloco.style.opacity = 1 - sai;
    desfocar(bloco, sai * 10);
    s1.set(T, SLOGAN);
    s2.set(T, SLOGAN + 2 * BATIDA);

    mostrar(campo, T > SAI - 0.2);
    paineis.forEach(({ e, p }) => {
      const q = ease.inCubic(prog(T, SAI - 0.2 + e.z * 0.6, FIM + 0.1));
      p.root.style.transform = `translateZ(${mix(-1600, 700, q).toFixed(1)}px)`;
      p.root.style.opacity = clamp(q * 4) * (1 - clamp((q - 0.85) * 6));
    });
    flash.style.opacity = clamp(pousos * 0.25);
  };
}

/* ================================================================== 2 · problema (compassos 7–13) */
// A pergunta na respiração; um cartão de vidro por compasso numa grelha 2 × 2. Cada cartão segue a
// estrutura da referência: ícone num quadrado de vidro, rótulo em maiúsculas, a frase e, à direita,
// um cartão claro empilhado com a imagem do problema. Caos no compasso 12; a viragem a seguir.
function cenaProblema(palco) {
  const PERG = compasso(7), SOBE = compasso(8), ENTRADAS = [8, 9, 10, 11].map(compasso);
  const CAOS = compasso(12), VIRA = compasso(13), FIM = compasso(14);
  const CW = 700, CH = 220, GAP = 32, X0 = (1920 - 2 * CW - GAP) / 2, Y0 = 310;
  const ITENS = [
    { ic: 'ideia', rot: 'Decisões', txt: 'Decisões\npor palpite.' },
    { ic: 'carteira', rot: 'Vendas', txt: 'Vendas geridas\nde memória.' },
    { ic: 'camara', rot: 'Imagem', txt: 'Uma imagem abaixo\ndo que entrega.' },
    { ic: 'grafico', rot: 'Crescimento', txt: 'Um crescimento\nque não descola.' },
  ];
  const root = camada(palco);
  const cab = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const pergunta = texto(cab, { texto: 'O que impede a sua empresa de [crescer]?', tamanho: 66, stagger: 0.06 });

  const grelha = camada(root);
  const SW = 196, SH = 150, MW = SW - 36, MH = SH - 40;
  const cartoes = ITENS.map((it, i) => {
    const x = X0 + (i % 2) * (CW + GAP), y = Y0 + Math.floor(i / 2) * (CH + GAP);
    const w = el('div', { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${CW}px`, height: `${CH}px` }, grelha);
    const p = painelVidro(w, { w: CW, h: CH, raio: 32 });
    const caixa = el('div', { position: 'absolute', left: '32px', top: `${(CH - 96) / 2}px`, width: '96px', height: '96px' }, p.conteudo);
    painelVidro(caixa, { w: 96, h: 96, raio: 26, desfoque: 12, base: false });
    const ic = iconeVidro(caixa, { nome: it.ic, tamanho: 70, x: 13, y: 13 });
    rotulo(p.conteudo, { texto: it.rot, x: 156, y: 52 });
    const t = el('div', { position: 'absolute', left: '156px', top: '82px', fontFamily: LETRA, fontWeight: 300, fontSize: '30px', lineHeight: 1.15, color: '#fff', whiteSpace: 'pre', letterSpacing: '-0.01em' }, p.conteudo);
    t.textContent = it.txt;
    // cartão claro empilhado com a imagem do problema
    const sc = subCartao(w, { x: CW - SW - 40, y: (CH - SH) / 2 - 8, w: SW, h: SH, raio: 20, desvio: 12 });
    const met = el('div', { position: 'absolute', left: '18px', top: '20px', width: `${MW}px`, height: `${MH}px` }, sc.conteudo);
    let atualizar;
    if (i === 0) {
      const s = sv('svg', { width: MW, height: MH, style: 'overflow:visible' }, met);
      const tb = traco(s, { id: 'pm0', largura: 3, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [0, 0, MW, 0] });
      atualizar = (tt, q) => tb.set(q, 0, 'M' + Array.from({ length: 9 }, (_, k) => `${((k / 8) * MW).toFixed(1)} ${(MH / 2 + deriva(tt * 2.2 + k * 1.7, k) * MH * 0.42).toFixed(1)}`).join(' L'));
    } else if (i === 1) {
      const barras = [0, 1, 2, 3].map((k) => el('div', { position: 'absolute', left: '0', top: `${12 + k * 24}px`, height: '10px', borderRadius: '5px', background: COR.indigo }, met));
      atualizar = (tt, q) => barras.forEach((b, k) => { b.style.width = `${MW * (0.95 - k * 0.2) * q}px`; b.style.opacity = (0.4 - k * 0.09) * (0.7 + 0.3 * Math.sin(tt * 6 + k)); });
    } else if (i === 2) {
      const img = el('div', { width: `${MW}px`, height: `${MH}px`, borderRadius: '12px', overflow: 'hidden', filter: 'blur(5px) saturate(0.6)', opacity: 0.85 }, met);
      el('div', { width: `${MW}px`, height: `${MH}px`, background: `linear-gradient(120deg, ${COR.luz}, ${COR.lavanda} 45%, ${COR.laranja})` }, img);
      atualizar = (tt, q) => { img.style.width = `${MW * q}px`; };
    } else {
      const s = sv('svg', { width: MW, height: MH, style: 'overflow:visible' }, met);
      sv('line', { x1: 0, y1: 22, x2: MW, y2: 22, stroke: COR.laranja, 'stroke-dasharray': '6 6', 'stroke-width': 2 }, s);
      const tb = traco(s, { id: 'pm3', d: `M0 ${MH} C${MW * 0.25} ${MH - 10} ${MW * 0.35} 24 ${MW * 0.55} 24 L${MW} 24`, largura: 3, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [0, 0, MW, 0] });
      atualizar = (tt, q) => tb.set(q);
    }
    const brilho = el('div', { position: 'absolute', inset: '0', borderRadius: '32px', pointerEvents: 'none' }, w);
    return { w, p, ic, brilho, atualizar };
  });

  const vira = texto(root, { texto: 'Mas não tem de continuar assim.', tamanho: 56, stagger: 0.07, y: 540 - 31 });
  const choque = camada(root);

  return (T) => {
    const ativo = T >= PERG - 0.1 && T <= FIM + 0.1;
    mostrar(root, ativo);
    if (!ativo) return;
    const sobe = ease.inOutQuint(prog(T, SOBE - 0.35, SOBE + 0.35));
    const caos = ease.inOutCubic(prog(T, CAOS, CAOS + 1.2));
    const cai = ease.inCubic(prog(T, VIRA - 0.15, VIRA + 0.5));
    cab.style.top = `${mix(540 - 37, 140, sobe)}px`;
    cab.style.transform = `scale(${mix(1, 0.68, sobe)})`;
    cab.style.opacity = 1 - prog(T, CAOS + 0.8, CAOS + 1.2);
    pergunta.set(T, PERG + 0.1);

    grelha.style.transform = `translateY(${(cai * 900).toFixed(1)}px)`;
    grelha.style.opacity = 1 - cai;
    cartoes.forEach((c, i) => {
      const em = ENTRADAS[i];
      mostrar(c.w, T >= em - 0.15);
      if (T < em - 0.15) return;
      const m = mola(T, em - 0.12, 15, 140);
      const q = ease.outCubic(prog(T, em, em + 0.9));
      // caos: os cartões afastam-se e tremem, sempre direitos
      const tremor = caos * 12 * Math.sin(T * 38 + i * 2.1);
      const dx = ((i % 2) * 2 - 1) * caos * 70 + deriva(T * 3, i) * caos * 30 + tremor;
      const dy = (Math.floor(i / 2) * 2 - 1) * caos * 40 + deriva(T * 3, i + 5) * caos * 24;
      c.w.style.transform = `translate(${dx.toFixed(1)}px, ${(dy + (1 - m) * 70).toFixed(1)}px) scale(${mix(0.94, 1, m).toFixed(4)})`;
      c.w.style.opacity = clamp(m * 2);
      desfocar(c.w, clamp(1 - m * 1.4) * 14);
      c.p.reflexo(prog(T, em + 0.05, em + 0.9));
      c.ic.paralaxe(deriva(T, i) * 3, 2 + deriva(T, i + 3) * 2);
      c.atualizar(T, q);
      const b = clarao(T, em, 0.6);
      c.brilho.style.boxShadow = b > 0 ? `0 0 ${50 * b}px rgba(255,138,87,${0.55 * b})` : 'none';
    });
    vira.set(T, VIRA + 0.15, FIM - 0.25);
    choque.style.background = `rgba(255,82,26,${0.07 * clarao(T, CAOS, 0.4) + 0.05 * clarao(T, CAOS + 2 * BATIDA, 0.3)})`;
  };
}

/* ================================================================== 3 · solução (compassos 14–17) */
// A luz entra em diagonal; «É aqui que entramos.»; Direção, Estrutura e Método, um por compasso,
// em pílulas de vidro claro alinhadas; a proposta de valor.
function cenaSolucao(palco) {
  const ENTRA = compasso(14), PAL = [15, 16, 17].map(compasso), PROPOSTA = compasso(17) + 2 * BATIDA, FIM = compasso(18);
  const PALAVRAS = ['Direção.', 'Estrutura.', 'Método.'], ICS = ['bussola', 'engrenagem', 'grafico'];
  const PW = 400, PH = 132, GAP = 40, X0 = (1920 - 3 * PW - 2 * GAP) / 2, PY = 470;
  const root = camada(palco);
  const cab = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const entrada = texto(cab, { texto: 'É aqui que entramos.', tamanho: 64, cor: COR.indigo, stagger: 0.07 });
  const pilulas = PALAVRAS.map((pal, i) => {
    const w = el('div', { position: 'absolute', left: `${X0 + i * (PW + GAP)}px`, top: `${PY}px`, width: `${PW}px`, height: `${PH}px` }, root);
    const p = painelVidro(w, { w: PW, h: PH, raio: PH / 2, tema: 'claro' });
    const bola = el('div', { position: 'absolute', left: '18px', top: '18px', width: '96px', height: '96px' }, p.conteudo);
    painelVidro(bola, { w: 96, h: 96, raio: 48, tema: 'claro', desfoque: 12 });
    const ic = iconeVidro(bola, { nome: ICS[i], tamanho: 72, x: 12, y: 12 });
    const t = el('div', { position: 'absolute', left: '138px', top: '0', height: `${PH}px`, display: 'flex', alignItems: 'center', fontFamily: LETRA, fontWeight: 300, fontSize: '44px', color: COR.indigo, letterSpacing: '-0.02em' }, p.conteudo);
    t.textContent = pal;
    iconeLinha(p.conteudo, { nome: 'chevR', tamanho: 26, cor: 'rgba(43,40,80,0.35)', espessura: 2, x: PW - 54, y: (PH - 26) / 2 });
    const brilho = el('div', { position: 'absolute', inset: '0', borderRadius: `${PH / 2}px`, pointerEvents: 'none' }, w);
    return { w, p, ic, brilho };
  });
  const proposta = texto(root, { texto: 'Soluções integradas, um só parceiro.', tamanho: 36, cor: COR.cinza, y: 690 });

  return (T) => {
    const ativo = T >= ENTRA - 0.1 && T <= FIM + 0.1;
    mostrar(root, ativo);
    if (!ativo) return;
    const sobe = ease.inOutQuint(prog(T, PAL[0] - 0.3, PAL[0] + 0.3));
    const sai = ease.inCubic(prog(T, FIM - 0.35, FIM + 0.05));
    root.style.opacity = sai > 0 ? 1 - sai : '';
    root.style.transform = `translateX(${(-sai * 160).toFixed(1)}px)`;
    desfocar(root, sai * 12);
    cab.style.top = `${mix(540 - 36, 280, sobe)}px`;
    cab.style.transform = `scale(${mix(1, 0.85, sobe)})`;
    entrada.set(T, ENTRA + 0.35);
    pilulas.forEach((c, i) => {
      const em = PAL[i];
      mostrar(c.w, T >= em - 0.1);
      const m = mola(T, em - 0.05, 12, 170);
      c.w.style.transform = `translateY(${((1 - m) * 90 + deriva(T * 0.8, i) * 4).toFixed(1)}px) scale(${mix(0.85, 1, m).toFixed(4)})`;
      c.w.style.opacity = clamp(m * 2);
      desfocar(c.w, clamp(1 - m * 1.4) * 12);
      c.p.reflexo(prog(T, em, em + 0.8));
      c.ic.paralaxe(deriva(T, i) * 3, 2);
      const b = clarao(T, em, 0.6);
      c.brilho.style.boxShadow = b > 0 ? `0 0 ${60 * b}px rgba(255,82,26,${0.4 * b})` : 'none';
    });
    proposta.set(T, PROPOSTA);
  };
}
