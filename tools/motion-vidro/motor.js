// Motor do vídeo: tudo é função do tempo T (segundos), por isso cada quadro é determinístico.
// window.render(T) põe a página no estado do instante T; o Playwright fotografa cada quadro.

/* ------------------------------------------------------------------ marca */
const COR = {
  marfim: '#FAF9F5', indigo: '#2B2850', noite: '#0E0C1F', tinta: '#1C1A30', cinza: '#6A6682',
  laranja: '#FF521A', brasa: '#D63E12', lavanda: '#B9B3F2', luz: '#6F67D6', violeta: '#5B52C9', realce: '#EFEDFB',
};
const LETRA = "'Google Sans Flex', 'Helvetica Neue', Arial, sans-serif";

/* ------------------------------------------------------------------ ritmo da trilha */
// «Percussion Trailer», 84,2 s, 134 BPM (medido com librosa). Batidas e compassos caem nesta grelha.
const FPS = 30;
const DUR = 84.2;
const BATIDA = 0.44775;
const batida = (n) => 1.8631 + n * BATIDA;
const compasso = (n) => 0.968 + n * 4 * BATIDA;

/* ------------------------------------------------------------------ matemática */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, p) => a + (b - a) * p;
const ease = {
  outExpo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inExpo: (p) => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10)),
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
  inCubic: (p) => p * p * p,
  inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  inOutQuint: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2),
  inOutExpo: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2),
  outBack: (p, s = 1.4) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
};
/** Mola amortecida analítica (0 → 1, com overshoot), a começar em `em`. */
const mola = (t, em, amort = 16, rigidez = 140, massa = 1) => {
  const x = t - em;
  if (x <= 0) return 0;
  const w0 = Math.sqrt(rigidez / massa);
  const z = amort / (2 * Math.sqrt(rigidez * massa));
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * x) * (Math.cos(wd * x) + ((z * w0) / wd) * Math.sin(wd * x));
  }
  return 1 - Math.exp(-w0 * x) * (1 + w0 * x);
};
const deriva = (t, s) => Math.sin(t * 0.7 + s * 1.3) * 0.6 + Math.sin(t * 1.31 + s * 2.7) * 0.3 + Math.sin(t * 2.1 + s) * 0.1;
const aleatorio = (semente) => {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** Clarão curto que decai depois de uma batida marcada. */
const clarao = (t, em, d = 0.35) => (t < em ? 0 : (1 - prog(t, em, em + d)) ** 2);

/* ------------------------------------------------------------------ DOM */
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, estilo = {}, pai = null, attrs = {}) => {
  const e = document.createElement(tag);
  Object.assign(e.style, estilo);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (pai) pai.appendChild(e);
  return e;
};
const sv = (tag, attrs = {}, pai = null) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (pai) pai.appendChild(e);
  return e;
};
const camada = (pai, estilo = {}) => el('div', { position: 'absolute', inset: '0', ...estilo }, pai);
const svgTela = (pai, estilo = {}) => sv('svg', { width: 1920, height: 1080, style: `position:absolute;inset:0;overflow:visible;${Object.entries(estilo).map(([k, v]) => `${k}:${v}`).join(';')}` }, pai);
const mostrar = (e, sim) => { e.style.display = sim ? '' : 'none'; };
const desfocar = (e, px) => { e.style.filter = px > 0.2 ? `blur(${px.toFixed(2)}px)` : ''; };

/* ------------------------------------------------------------------ vidro */
/**
 * Painel de vidro fosco como na referência: desfoca o que está por trás, aresta fina de luz em
 * gradiente (mais forte no canto superior esquerdo), brilho interior no topo e, no escuro, uma
 * luz suave na aresta de baixo.
 */
function painelVidro(pai, { w, h, raio = 32, tema = 'escuro', desfoque = 24, x = 0, y = 0, base = true }) {
  const escuro = tema === 'escuro';
  const root = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${raio}px`, overflow: 'hidden',
    background: escuro
      ? 'linear-gradient(160deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.07) 45%, rgba(255,255,255,0.035) 100%)'
      : 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.64) 100%)',
    backdropFilter: `blur(${desfoque}px) saturate(${escuro ? 160 : 140}%)`,
    boxShadow: escuro
      ? '0 30px 70px rgba(4,3,16,0.5), inset 0 1px 0 rgba(255,255,255,0.28)'
      : '0 30px 70px rgba(43,40,80,0.13), 0 6px 18px rgba(43,40,80,0.05), inset 0 1px 0 #fff',
  }, pai);
  el('div', {
    position: 'absolute', inset: '0', borderRadius: `${raio}px`, padding: '1.2px', pointerEvents: 'none',
    background: escuro
      ? 'linear-gradient(160deg, rgba(255,255,255,0.6), rgba(255,255,255,0.14) 40%, rgba(255,255,255,0.07) 70%, rgba(185,179,242,0.6))'
      : 'linear-gradient(160deg, #fff, rgba(255,255,255,0.55) 50%, rgba(185,179,242,0.5))',
    webkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', webkitMaskComposite: 'xor', maskComposite: 'exclude',
  }, root);
  if (escuro && base) el('div', {
    position: 'absolute', left: '12%', right: '12%', bottom: '0', height: '1.5px', pointerEvents: 'none',
    background: 'linear-gradient(90deg, transparent, rgba(205,200,255,0.95), transparent)', boxShadow: '0 0 16px 2px rgba(111,103,214,0.7)',
  }, root);
  const brilho = el('div', {
    position: 'absolute', top: `${-h}px`, width: `${w * 0.35}px`, height: `${h * 3}px`, transform: 'rotate(24deg)', display: 'none', pointerEvents: 'none',
    background: `linear-gradient(90deg, transparent, rgba(255,255,255,${escuro ? 0.14 : 0.5}), transparent)`,
  }, root);
  const conteudo = el('div', { position: 'absolute', inset: '0' }, root);
  return {
    root, conteudo,
    reflexo(p) {
      mostrar(brilho, p > 0 && p < 1);
      brilho.style.left = `${mix(-w * 0.8, w * 1.4, p)}px`;
    },
  };
}

/** Cartão secundário empilhado (como o do gráfico na referência): uma camada de vidro por trás, desviada. */
function subCartao(pai, { x, y, w, h, raio = 24, tema = 'claro', desvio = 16, grelha = true }) {
  const tras = painelVidro(pai, { w, h, raio, tema, x: x + desvio, y: y + desvio, base: false });
  tras.root.style.opacity = 0.55;
  const frente = painelVidro(pai, { w, h, raio, tema, x, y, base: false });
  if (grelha) {
    const s = sv('svg', { width: w, height: h, style: 'position:absolute;inset:0' }, frente.conteudo);
    for (let k = 1; k <= 4; k++) sv('line', { x1: 18, x2: w - 18, y1: (h / 5) * k, y2: (h / 5) * k, stroke: tema === 'claro' ? COR.indigo : '#fff', 'stroke-opacity': 0.22, 'stroke-dasharray': '2 6' }, s);
  }
  return { tras, frente, root: frente.root, conteudo: frente.conteudo };
}

/* ------------------------------------------------------------------ interface (ícones de linha e controlos) */
const LINHAS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevD: 'M6 9.5l6 6 6-6',
  chevR: 'M9.5 6l6 6-6 6',
  chevE: 'M14.5 6l-6 6 6 6',
  seta: 'M7 17L17 7 M9 7h8v8',
  procurar: 'M10.5 17a6.5 6.5 0 1 0 0-13a6.5 6.5 0 0 0 0 13z M15.5 15.5L20 20',
  grelha: 'M4.5 4.5h6v6h-6z M13.5 4.5h6v6h-6z M4.5 13.5h6v6h-6z M13.5 13.5h6v6h-6z',
  documento: 'M7 3.5h7l4.5 4.5v12.5H7z M14 3.5V8h4.5 M10 13h5.5 M10 16.5h5.5',
  telefone: 'M5.5 4h3l1.8 4.6-2.3 1.4a10.5 10.5 0 0 0 6 6l1.4-2.3 4.6 1.8v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3.5 6a2 2 0 0 1 2-2z',
  email: 'M3.5 6h17v12h-17z M3.5 7l8.5 6 8.5-6',
  globo: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0z M3 12h18 M12 3c3 3.6 3 14.4 0 18 M12 3c-3 3.6-3 14.4 0 18',
  play: 'M9 6.5l9 5.5-9 5.5z',
};
/** Ícone de linha (traço arredondado), como os da navegação na referência. */
function iconeLinha(pai, { nome, tamanho = 28, cor = '#fff', espessura = 1.8, x = null, y = null }) {
  const w = el('div', x === null ? { position: 'relative', width: `${tamanho}px`, height: `${tamanho}px`, flex: 'none' } : { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${tamanho}px`, height: `${tamanho}px` }, pai);
  w.innerHTML = `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="${espessura}" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="${LINHAS[nome]}"/></svg>`;
  return w;
}
/** Botão redondo brilhante (o botão do coração da referência, nas cores da marca). */
function botaoRedondo(pai, { tamanho = 96, paleta = 'laranja', icone = null, x = 0, y = 0 }) {
  const [c0, c1, c2] = PALETAS[paleta];
  const brilho = paleta === 'laranja' ? '255,82,26' : '91,82,201';
  const b = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${tamanho}px`, height: `${tamanho}px`, borderRadius: '50%',
    background: `radial-gradient(circle at 35% 28%, ${c0}, ${c1} 55%, ${c2})`,
    boxShadow: `0 14px 34px rgba(${brilho},0.45), 0 0 46px rgba(${brilho},0.35), inset 0 2px 2px rgba(255,255,255,0.55), inset 0 -6px 12px rgba(0,0,0,0.18)`,
  }, pai);
  el('div', { position: 'absolute', left: '20%', right: '20%', top: '7%', height: '40%', borderRadius: '50%', background: 'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0))' }, b);
  if (icone) { const t = tamanho * 0.42; iconeLinha(b, { nome: icone, tamanho: t, espessura: 2, x: (tamanho - t) / 2, y: (tamanho - t) / 2 }); }
  return b;
}
/** Quadrado de seleção arredondado (como os da referência): vidro, ou laranja quando ativo. */
function quadradoVidro(pai, { tamanho = 56, tema = 'claro', ativo = false, icone = null, x = 0, y = 0 }) {
  const w = el('div', { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${tamanho}px`, height: `${tamanho}px` }, pai);
  if (ativo) {
    el('div', { position: 'absolute', inset: '0', borderRadius: `${tamanho * 0.28}px`, background: `linear-gradient(150deg, #FF8A57, ${COR.laranja} 55%, ${COR.brasa})`, boxShadow: '0 10px 24px rgba(255,82,26,0.4), inset 0 1px 1px rgba(255,255,255,0.5)' }, w);
  } else painelVidro(w, { w: tamanho, h: tamanho, raio: tamanho * 0.28, tema, desfoque: 14, base: false });
  if (icone) { const t = tamanho * 0.46; iconeLinha(w, { nome: icone, tamanho: t, espessura: 2.2, cor: ativo || tema === 'escuro' ? '#fff' : 'rgba(43,40,80,0.35)', x: (tamanho - t) / 2, y: (tamanho - t) / 2 }); }
  return w;
}
/** Rótulo pequeno em maiúsculas, como «SALES REPORT» na referência. */
function rotulo(pai, { texto: t, x, y, cor = 'rgba(255,255,255,0.55)', tamanho = 18 }) {
  const r = el('div', { position: 'absolute', left: `${x}px`, top: `${y}px`, fontFamily: LETRA, fontWeight: 400, fontSize: `${tamanho}px`, letterSpacing: '0.12em', textTransform: 'uppercase', color: cor, whiteSpace: 'nowrap' }, pai);
  r.textContent = t;
  return r;
}

/** Linha de gráfico plana (sem brilho nem volume), desenhada com stroke-dasharray. */
function traco(svg, { id, d = 'M0 0', largura, cores, gradiente }) {
  const [x1, y1, x2, y2] = gradiente;
  const g = sv('linearGradient', { id: `${id}-g`, gradientUnits: 'userSpaceOnUse', x1, y1, x2, y2 }, sv('defs', {}, svg));
  cores.forEach((c, i) => sv('stop', { offset: i / (cores.length - 1), 'stop-color': c }, g));
  const linha = sv('path', { d, fill: 'none', stroke: `url(#${id}-g)`, 'stroke-width': largura, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1 }, svg);
  return {
    set(progresso, inicio = 0, novoD = null, opacidade = 1) {
      const p = clamp(progresso);
      mostrar(linha, p > inicio + 0.001);
      linha.setAttribute('opacity', opacidade);
      if (novoD) linha.setAttribute('d', novoD);
      linha.setAttribute('stroke-dasharray', `${p - inicio} 2`);
      linha.setAttribute('stroke-dashoffset', -inicio);
    },
  };
}

/* ------------------------------------------------------------------ ícones de vidro */
const PALETAS = { laranja: ['#FF8A57', COR.laranja, COR.brasa], violeta: [COR.lavanda, COR.luz, COR.violeta] };
let contadorIcone = 0;
function desenharNos(nos, tipos, atributos) {
  return nos.map((n) => {
    if (n.t === 'g') {
      const dentro = desenharNos(n.c || [], tipos, atributos);
      return dentro ? `<g transform="${n.xf}">${dentro}</g>` : '';
    }
    if (!tipos.includes(n.k)) return '';
    const extra = n.k === 'traco' ? ` stroke-width="${n.w || 2}"` : '';
    return `<path transform="${n.xf}" d="${n.d}" ${atributos(n.k)}${extra}/>`;
  }).join('');
}
/**
 * Ícone de vidro do «New Glass icon Set», com as cores da marca: a forma de cor fica atrás,
 * a da frente é vidro fosco (mostra a de trás desfocada, com véu branco e aresta de luz).
 */
function iconeVidro(pai, { nome, tamanho, paleta = 'laranja', x = 0, y = 0 }) {
  const id = `ic${contadorIcone++}`;
  const nos = ICONES[nome];
  const [c0, c1, c2] = PALETAS[paleta];
  const cor = () => `fill="url(#${id}-c)"`;
  const fundo = desenharNos(nos, ['fundo'], cor);
  const wrap = el('div', { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${tamanho}px`, height: `${tamanho}px`, filter: 'drop-shadow(0 6px 12px rgba(43,40,80,0.16))' }, pai);
  wrap.innerHTML = `<svg xmlns="${NS}" width="${tamanho}" height="${tamanho}" viewBox="-10 -10 170 170" style="overflow:visible">
    <defs>
      <linearGradient id="${id}-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="0.5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="${id}-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.72"/><stop offset="1" stop-color="#fff" stop-opacity="0.28"/></linearGradient>
      <linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.25"/><stop offset="1" stop-color="#fff" stop-opacity="0.6"/></linearGradient>
      <filter id="${id}-d" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="${id}-s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
      <mask id="${id}-m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="230" height="230"><g class="px">${desenharNos(nos, ['vidro'], () => 'fill="#fff"')}</g></mask>
    </defs>
    <g opacity="0.35" transform="translate(4 10)" filter="url(#${id}-s)">${fundo}</g>
    <g>${fundo}</g>
    <g mask="url(#${id}-m)">
      <rect x="-20" y="-20" width="190" height="190" fill="#fff" opacity="0.18"/>
      <g filter="url(#${id}-d)">${fundo}</g>
      <g class="px">${desenharNos(nos, ['vidro'], () => `fill="url(#${id}-v)"`)}</g>
    </g>
    <g class="px">
      ${desenharNos(nos, ['vidro'], () => 'fill="none" stroke="rgba(43,40,80,0.14)" stroke-width="2.2"')}
      ${desenharNos(nos, ['vidro'], () => `fill="none" stroke="url(#${id}-a)" stroke-width="1.3"`)}
      ${desenharNos(nos, ['detalhe'], () => 'fill="#fff"')}
      ${desenharNos(nos, ['traco'], () => 'fill="none" stroke="#fff"')}
    </g>
  </svg>`;
  const camadasVidro = wrap.querySelectorAll('.px');
  return {
    root: wrap,
    /** desloca a camada de vidro em relação à de cor (profundidade) */
    paralaxe(px, py) {
      const tr = `translate(${px.toFixed(2)} ${py.toFixed(2)})`;
      camadasVidro.forEach((g) => g.setAttribute('transform', tr));
    },
  };
}

/* ------------------------------------------------------------------ logótipo: globo real + letras em vidro */
const LW = LOGO_VIEWBOX.w, LH = LOGO_VIEWBOX.h;
const LETRAS_LOGO = (attrs) => `<path d="${LOGO_NOME}" ${attrs}/><path d="${LOGO_DESCRITOR}" ${attrs}/>`;
const MASCARA_LETRAS = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="0 0 ${LW} ${LH}">${LETRAS_LOGO('fill="#fff"')}</svg>`)}")`;
let contadorLogo = 0;
/**
 * Logótipo vertical. O símbolo é um globo real: uma esfera de vidro com meridianos e paralelos que
 * gira sobre o seu eixo (só o globo gira; as letras ficam paradas). As letras entram em vidro.
 * Uma faixa de luz atravessa tudo e deixa o logótipo original numa só cor (manual de marca).
 */
function logoGlobo(pai, { largura }) {
  const id = `lg${contadorLogo++}`;
  const e = largura / LW, altura = LH * e;
  const root = el('div', { position: 'relative', width: `${largura}px`, height: `${altura}px` }, pai);

  // letras em vidro, com a parte já tocada pela luz em branco
  const letras = el('div', { position: 'absolute', inset: '0' }, root);
  const faceL = el('div', {
    position: 'absolute', inset: '0', background: 'linear-gradient(150deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.16) 50%, rgba(185,179,242,0.36) 100%)',
    backdropFilter: 'blur(10px) saturate(180%) brightness(1.15)',
    webkitMaskImage: MASCARA_LETRAS, webkitMaskSize: '100% 100%', maskImage: MASCARA_LETRAS, maskSize: '100% 100%',
  }, letras);
  const svgL = el('div', { position: 'absolute', inset: '0' }, letras);
  svgL.innerHTML = `<svg width="${largura}" height="${altura}" viewBox="0 0 ${LW} ${LH}" style="overflow:visible">
    <defs>
      <linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="${COR.lavanda}" stop-opacity="0.9"/></linearGradient>
      <linearGradient id="${id}-f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="${id}-o"><polygon class="corte" points="0,0 0,0 0,0"/></clipPath>
      <mask id="${id}-m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${LW + 40}" height="${LH + 40}">${LETRAS_LOGO('fill="#fff"')}</mask>
      <filter id="${id}-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <g class="arestas">${LETRAS_LOGO(`fill="none" stroke="url(#${id}-a)" stroke-width="${1.3 / e}"`)}</g>
    <g clip-path="url(#${id}-o)">${LETRAS_LOGO('fill="#fff"')}</g>
    <g class="faixa" mask="url(#${id}-m)"><polygon class="banda" fill="url(#${id}-f)"/></g>
    <g class="bloom" filter="url(#${id}-b)"><g mask="url(#${id}-m)"><polygon class="banda2" fill="#fff"/></g></g>
  </svg>`;
  const q = (c) => svgL.querySelector(c);
  const corte = q('.corte'), arestas = q('.arestas'), faixa = q('.faixa'), bloom = q('.bloom'), banda = q('.banda'), banda2 = q('.banda2');

  // o globo
  const G = (GLOBO_VIEWBOX * LOGO_GLOBO.escala) * e, R = G / 2;
  const gx = LOGO_GLOBO.x * e, gy = LOGO_GLOBO.y * e;
  const globo = el('div', { position: 'absolute', left: `${gx}px`, top: `${gy}px`, width: `${G}px`, height: `${G}px`, transformOrigin: '50% 100%' }, root);
  const esfera = el('div', { position: 'absolute', inset: '0' }, globo);
  el('div', {
    position: 'absolute', inset: '0', borderRadius: '50%', backdropFilter: 'blur(8px) saturate(170%) brightness(1.1)',
    background: 'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.5) 0%, rgba(185,179,242,0.22) 32%, rgba(111,103,214,0.16) 66%, rgba(225,222,255,0.42) 100%)',
    boxShadow: `inset 0 0 ${R * 0.25}px rgba(255,255,255,0.3), inset ${-R * 0.12}px ${-R * 0.16}px ${R * 0.35}px rgba(91,82,201,0.5), 0 0 ${R * 0.7}px rgba(111,103,214,0.45)`,
  }, esfera);
  const linhas = sv('svg', { width: G, height: G, viewBox: `${-R} ${-R} ${G} ${G}`, style: 'position:absolute;inset:0;overflow:visible' }, esfera);
  const tras = sv('g', {}, linhas), frente = sv('g', {}, linhas);
  const w1 = Math.max(1, R * 0.028), INCL = (14 * Math.PI) / 180;
  const NM = 12;
  const meridianos = Array.from({ length: NM }, (_, k) => sv('path', { fill: 'none', 'stroke-linecap': 'round' }, frente));
  const LAT = [-60, -30, 0, 30, 60].map((g) => (g * Math.PI) / 180);
  const paralelos = LAT.map((f) => {
    const cy = -R * Math.sin(f) * Math.cos(INCL), rx = R * Math.cos(f), ry = rx * Math.sin(INCL);
    sv('path', { d: `M${-rx} ${cy} A${rx} ${ry} 0 0 1 ${rx} ${cy}`, fill: 'none', stroke: 'rgba(205,200,255,0.3)', 'stroke-width': w1 }, tras);
    sv('path', { d: `M${-rx} ${cy} A${rx} ${ry} 0 0 0 ${rx} ${cy}`, fill: 'none', stroke: 'rgba(255,255,255,0.85)', 'stroke-width': w1 }, frente);
  });
  sv('circle', { cx: 0, cy: 0, r: R - w1 / 2, fill: 'none', stroke: 'rgba(255,255,255,0.9)', 'stroke-width': w1 * 1.2 }, frente);
  el('div', { position: 'absolute', left: '17%', top: '9%', width: '40%', height: '26%', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.85), rgba(255,255,255,0) 70%)', transform: 'rotate(-28deg)' }, esfera);
  const glifo = el('div', { position: 'absolute', inset: '0' }, globo);
  glifo.innerHTML = `<svg width="${G}" height="${G}" viewBox="0 0 ${GLOBO_VIEWBOX} ${GLOBO_VIEWBOX}" style="display:block"><path d="${PECAS.globo}" fill="#fff" fill-rule="evenodd"/></svg>`;
  const flashG = el('div', { position: 'absolute', inset: '-30%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(255,255,255,0) 60%)' }, globo);

  return {
    root,
    /** luz 0..1 (faixa de luz), giro em graus (só o globo), y e escala do globo, entrada das letras 0..1 */
    set({ luz = 0, giro = 0, globoY = 0, globoEsc = [1, 1], letrasEntrada = 1 }) {
      const p = clamp(luz);
      // meridianos: cada um é meia elipse; à frente se cos(λ) > 0
      meridianos.forEach((m, k) => {
        const lam = ((k * 30 + giro) * Math.PI) / 180;
        const sx = Math.sin(lam), cz = Math.cos(lam);
        const rx = Math.abs(R * sx);
        m.setAttribute('d', `M0 ${-R} A${rx.toFixed(2)} ${R} 0 0 ${sx >= 0 ? 1 : 0} 0 ${R}`);
        const destaque = k === 0;
        if (cz > 0) { m.setAttribute('stroke', destaque ? COR.laranja : 'rgba(255,255,255,0.85)'); m.setAttribute('stroke-width', destaque ? w1 * 2 : w1); m.setAttribute('opacity', 0.35 + 0.65 * cz); }
        else { m.setAttribute('stroke', destaque ? 'rgba(255,82,26,0.5)' : 'rgba(205,200,255,0.3)'); m.setAttribute('stroke-width', w1); m.setAttribute('opacity', 1); }
      });
      globo.style.transform = `translateY(${globoY.toFixed(1)}px) scale(${globoEsc[0].toFixed(4)}, ${globoEsc[1].toFixed(4)})`;
      // a luz: a esfera passa ao símbolo original
      const tg = ease.inOutCubic(clamp((p - 0.18) / 0.3));
      esfera.style.opacity = 1 - tg;
      mostrar(esfera, tg < 1);
      glifo.style.opacity = tg;
      flashG.style.opacity = 0.9 * Math.sin(Math.PI * tg);
      // letras
      const le = ease.outExpo(clamp(letrasEntrada));
      letras.style.opacity = clamp(le * 1.4);
      letras.style.transform = `translateY(${((1 - le) * 24).toFixed(1)}px)`;
      desfocar(letras, (1 - le) * 12);
      const x = mix(-0.3, 1.3, ease.inOutCubic(p)) * LW;
      const vidro = p < 1;
      mostrar(faceL, vidro); mostrar(arestas, vidro);
      arestas.setAttribute('opacity', 1 - p * 0.6);
      corte.setAttribute('points', `-40,-40 ${x - 20},-40 ${x + 20},${LH + 40} -40,${LH + 40}`);
      const b = p > 0 && p < 1;
      mostrar(faixa, b); mostrar(bloom, b);
      banda.setAttribute('points', `${x - 34},-40 ${x + 6},-40 ${x + 46},${LH + 40} ${x + 6},${LH + 40}`);
      banda2.setAttribute('points', `${x - 40},-40 ${x + 10},-40 ${x + 50},${LH + 40} ${x},${LH + 40}`);
      bloom.setAttribute('opacity', 0.75 * Math.sin(p * Math.PI));
    },
  };
}

/* ------------------------------------------------------------------ tipografia */
/**
 * Texto cinético leve (Google Sans Flex 300). As palavras entre [ ] ficam em destaque; \n parte a linha.
 * Cada palavra sobe a sair de um desfoque, com desaceleração exponencial; a saída é mais rápida.
 */
function texto(pai, { texto: txt, tamanho, cor = '#fff', corDestaque = COR.laranja, peso = 300, pesoDestaque = 500, alinhamento = 'center', stagger = 0.05, duracao = 0.75, modo = 'palavras', entrelinha = 1.12, x = 0, y = 0, largura = 1920 }) {
  const root = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${largura}px`, fontFamily: LETRA, fontSize: `${tamanho}px`, fontWeight: peso, color: cor,
    lineHeight: entrelinha, letterSpacing: '-0.02em', textAlign: alinhamento,
  }, pai);
  const unidades = [];
  txt.split('\n').forEach((linha) => {
    const l = el('div', { whiteSpace: 'nowrap' }, root);
    linha.split(/(\[[^\]]+\]|\s+)/).filter((b) => b.length).forEach((b) => {
      if (/^\s+$/.test(b)) { l.appendChild(document.createTextNode(' ')); return; }
      const destaque = b.startsWith('[');
      const palavra = destaque ? b.slice(1, -1) : b;
      const span = el('span', { display: 'inline-block', whiteSpace: 'nowrap' }, l);
      (modo === 'letras' ? Array.from(palavra) : [palavra]).forEach((u) => {
        const s = el('span', { display: 'inline-block', color: destaque ? corDestaque : '', fontWeight: destaque ? pesoDestaque : '' }, span);
        s.textContent = u;
        unidades.push(s);
      });
    });
  });
  const passo = modo === 'letras' ? stagger * 0.35 : stagger;
  return {
    root,
    set(t, entrada, saida = null) {
      const sai = saida !== null ? ease.inCubic(prog(t, saida, saida + 0.4)) : 0;
      const visivel = t >= entrada - 0.05 && sai < 1;
      mostrar(root, visivel);
      if (!visivel) return;
      const n = unidades.length;
      unidades.forEach((s, i) => {
        const p = ease.outExpo(prog(t, entrada + i * passo, entrada + i * passo + duracao));
        const ps = clamp(sai * 1.3 - (i / Math.max(n, 1)) * 0.3);
        s.style.transform = `translateY(${(mix(0.5, 0, p) - ps * 0.35).toFixed(3)}em)`;
        s.style.opacity = clamp(p * 1.6) * (1 - ps);
        desfocar(s, mix(14, 0, p) + ps * 10);
      });
    },
  };
}

/* ------------------------------------------------------------------ fundo (o da abertura do site) */
// Igual à secção de abertura de kingdomcompany.co.za (assets/site.css, .abertura), sem o globo
// de marca de água: gradiente noite → índigo, luz lavanda no canto superior direito, brilho
// laranja no inferior esquerdo, três feixes de luz na diagonal, as linhas da moldura e grão.
const MOLDURA = [(1920 - 1264) / 2, (1920 + 1264) / 2];
function feixes(pai, cor) {
  return [[0.34, 0.18, 1], [0.58, 0.10, 0.8], [0.78, 0.14, 0.6]].map(([x, w, o]) => el('div', {
    position: 'absolute', top: '-30%', left: `${MOLDURA[0] + x * 1264}px`, width: `${w * 1920}px`, height: '170%', opacity: o, transform: 'rotate(32deg)',
    background: `radial-gradient(closest-side, rgba(${cor},0.3), rgba(${cor},0.12) 55%, rgba(${cor},0))`,
  }, pai));
}
function linhasMoldura(pai, cor) {
  MOLDURA.forEach((x) => el('div', { position: 'absolute', top: '0', bottom: '0', left: `${x}px`, width: '1px', background: cor }, pai));
}
function criarFundo(palco) {
  const escuro = camada(palco, {
    background: `radial-gradient(70% 80% at 88% 8%, rgba(185,179,242,0.16) 0, transparent 55%), radial-gradient(55% 60% at 0% 100%, rgba(255,82,26,0.1) 0, transparent 60%), linear-gradient(135deg, #09081A 0%, ${COR.noite} 30%, ${COR.tinta} 64%, #26234A 100%)`,
  });
  const fe = feixes(escuro, '185,179,242');
  // no escuro os feixes ficam discretos
  fe.forEach((f) => { f.style.opacity = parseFloat(f.style.opacity) * 0.35; });
  linhasMoldura(escuro, 'rgba(255,255,255,0.08)');
  const claro = camada(palco, {
    background: `radial-gradient(70% 80% at 88% 8%, rgba(185,179,242,0.55) 0, transparent 55%), radial-gradient(55% 60% at 0% 100%, rgba(255,82,26,0.1) 0, transparent 60%), linear-gradient(135deg, #FFFFFF 0%, ${COR.marfim} 32%, ${COR.realce} 68%, #DCD8F7 100%)`,
  });
  const fc = feixes(claro, '111,103,214');
  fc.forEach((f) => { f.style.opacity = parseFloat(f.style.opacity) * 0.35; });
  linhasMoldura(claro, 'rgba(43,40,80,0.08)');
  const grao = camada(palco, { background: 'url(img/grao.png) 0 0 / 128px', opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none' });
  const aresta = svgTela(palco);
  const defs = sv('defs', {}, aresta);
  const f = sv('filter', { id: 'aresta-fundo', x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
  sv('feGaussianBlur', { stdDeviation: 10 }, f);
  const l1 = sv('line', { stroke: COR.lavanda, 'stroke-width': 36, filter: 'url(#aresta-fundo)' }, aresta);
  const l2 = sv('line', { stroke: '#fff', 'stroke-width': 2 }, aresta);
  const BASE = [0.34, 0.58, 0.78];
  return (t, claridade) => {
    // os feixes deslizam devagar, como luz a passar
    [fe, fc].forEach((lista) => lista.forEach((e, k) => { e.style.left = `${(MOLDURA[0] + BASE[k] * 1264 + Math.sin(t * 0.18 + k * 2.1) * 90).toFixed(1)}px`; }));
    grao.style.backgroundPosition = `${(Math.round(t * FPS) * 37) % 128}px ${(Math.round(t * FPS) * 53) % 128}px`;
    const p = ease.inOutCubic(clamp(claridade));
    const a = mix(-10, 145, p), b = a - 45;
    mostrar(claro, p > 0);
    claro.style.clipPath = `polygon(-50% 0, ${a}% 0, ${b}% 100%, -50% 100%)`;
    const borda = p > 0 && p < 1;
    mostrar(aresta, borda);
    if (borda) {
      aresta.style.opacity = Math.sin(p * Math.PI);
      for (const l of [l1, l2]) {
        l.setAttribute('x1', (a / 100) * 1920); l.setAttribute('y1', 0);
        l.setAttribute('x2', (b / 100) * 1920); l.setAttribute('y2', 1080);
      }
    }
  };
}
