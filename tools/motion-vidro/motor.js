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
/** Painel de vidro fosco: desfoca o que está por trás, aresta de luz em gradiente, sombra suave. */
function painelVidro(pai, { w, h, raio = 36, tema = 'escuro', desfoque = 26, x = 0, y = 0 }) {
  const escuro = tema === 'escuro';
  const root = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${raio}px`, overflow: 'hidden',
    background: escuro
      ? 'linear-gradient(140deg, rgba(255,255,255,0.17) 0%, rgba(255,255,255,0.05) 55%, rgba(185,179,242,0.08) 100%)'
      : 'linear-gradient(140deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.46) 60%, rgba(239,237,251,0.55) 100%)',
    backdropFilter: `blur(${desfoque}px) saturate(${escuro ? 170 : 140}%)`,
    boxShadow: escuro
      ? '0 40px 90px rgba(4,3,16,0.55), inset 0 1px 0 rgba(255,255,255,0.35)'
      : '0 36px 80px rgba(43,40,80,0.16), 0 8px 20px rgba(43,40,80,0.06), inset 0 1px 0 #fff',
  }, pai);
  el('div', {
    position: 'absolute', inset: '0', borderRadius: `${raio}px`, padding: '1.5px', pointerEvents: 'none',
    background: escuro
      ? 'linear-gradient(140deg, rgba(255,255,255,0.75), rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.04) 62%, rgba(185,179,242,0.55))'
      : 'linear-gradient(140deg, #fff, rgba(255,255,255,0.3) 45%, rgba(185,179,242,0.6))',
    webkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', webkitMaskComposite: 'xor', maskComposite: 'exclude',
  }, root);
  const brilho = el('div', {
    position: 'absolute', top: `${-h}px`, width: `${w * 0.35}px`, height: `${h * 3}px`, transform: 'rotate(24deg)', display: 'none', pointerEvents: 'none',
    background: `linear-gradient(90deg, transparent, rgba(255,255,255,${escuro ? 0.16 : 0.55}), transparent)`,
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

/** Caminho em S que ondula com o tempo (os tubos de luz). */
const onda = (x0, y0, x1, y1, amp, fase) => {
  const dx = x1 - x0, a = Math.sin(fase) * amp, b = Math.cos(fase * 0.8) * amp;
  return `M${x0} ${y0} C${x0 + dx * 0.33} ${y0 - amp - a} ${x0 + dx * 0.38} ${y1 + amp + b} ${x0 + dx * 0.5} ${(y0 + y1) / 2} S${x0 + dx * 0.76} ${y1 - amp + a} ${x1} ${y1}`;
};

/** Tubo de luz (como os traços 3D da referência): halo, corpo em gradiente, sombra interior e reflexo. */
function tubo(svg, { id, d = 'M0 0', largura, cores, gradiente }) {
  const [x1, y1, x2, y2] = gradiente;
  const defs = sv('defs', {}, svg);
  const g = sv('linearGradient', { id: `${id}-g`, gradientUnits: 'userSpaceOnUse', x1, y1, x2, y2 }, defs);
  sv('stop', { offset: 0, 'stop-color': cores[0] }, g);
  sv('stop', { offset: 0.55, 'stop-color': cores[1] }, g);
  sv('stop', { offset: 1, 'stop-color': cores[2] || cores[1] }, g);
  const fh = sv('filter', { id: `${id}-h`, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
  sv('feGaussianBlur', { stdDeviation: largura * 0.7 }, fh);
  const fs = sv('filter', { id: `${id}-s`, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  sv('feGaussianBlur', { stdDeviation: largura * 0.06 }, fs);
  const grupo = sv('g', {}, svg);
  const comum = { d, fill: 'none', 'stroke-linecap': 'round', pathLength: 1 };
  const halo = sv('path', { ...comum, stroke: `url(#${id}-g)`, 'stroke-width': largura * 1.5, filter: `url(#${id}-h)`, opacity: 0.6 }, grupo);
  const corpo = sv('path', { ...comum, stroke: `url(#${id}-g)`, 'stroke-width': largura }, grupo);
  const sombra = sv('path', { ...comum, stroke: 'rgba(10,8,30,0.28)', 'stroke-width': largura * 0.55, transform: `translate(${largura * 0.1} ${largura * 0.22})`, filter: `url(#${id}-s)` }, grupo);
  const reflexo = sv('path', { ...comum, stroke: 'rgba(255,255,255,0.75)', 'stroke-width': largura * 0.18, transform: `translate(${-largura * 0.08} ${-largura * 0.22})`, filter: `url(#${id}-s)` }, grupo);
  const partes = [halo, corpo, sombra, reflexo];
  return {
    set(progresso, inicio = 0, novoD = null, opacidade = 1) {
      const p = clamp(progresso);
      const visivel = p > inicio + 0.001;
      grupo.style.display = visivel ? '' : 'none';
      if (!visivel) return;
      grupo.setAttribute('opacity', opacidade);
      for (const e of partes) {
        if (novoD) e.setAttribute('d', novoD);
        e.setAttribute('stroke-dasharray', `${p - inicio} 2`);
        e.setAttribute('stroke-dashoffset', -inicio);
      }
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

/* ------------------------------------------------------------------ logótipo em vidro */
const LW = LOGO_VIEWBOX.w, LH = LOGO_VIEWBOX.h;
const GLOBO_XF = `translate(${LOGO_GLOBO.x} ${LOGO_GLOBO.y}) scale(${LOGO_GLOBO.escala})`;
const formas = (attrs) => `<path d="${PECAS.globo}" transform="${GLOBO_XF}" fill-rule="evenodd" ${attrs}/><path d="${LOGO_NOME}" ${attrs}/><path d="${LOGO_DESCRITOR}" ${attrs}/>`;
const MASCARA_LOGO = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="0 0 ${LW} ${LH}">${formas('fill="#fff"')}</svg>`)}")`;
let contadorLogo = 0;
/**
 * Logótipo vertical em vidro com espessura (camadas em Z). Uma faixa de luz atravessa-o
 * e, por onde passa, deixa o logótipo original numa só cor (manual de marca).
 */
function logoVidro(pai, { largura, espessura = 16 }) {
  const id = `lg${contadorLogo++}`;
  const altura = (largura * LH) / LW;
  const e = largura / LW;
  const root = el('div', { position: 'relative', width: `${largura}px`, height: `${altura}px`, transformStyle: 'preserve-3d' }, pai);
  const N = 7;
  const camadas = [];
  for (let k = 0; k < N; k++) {
    const c = el('div', { position: 'absolute', inset: '0', transform: `translateZ(${-((k + 1) / N) * espessura}px)` }, root);
    c.innerHTML = `<svg width="${largura}" height="${altura}" viewBox="0 0 ${LW} ${LH}" style="overflow:visible">${formas(`fill="${k === N - 1 ? 'rgba(111,103,214,0.22)' : 'none'}" stroke="rgba(225,222,255,0.42)" stroke-width="${0.7 / e}"`)}</svg>`;
    camadas.push(c);
  }
  const face = el('div', {
    position: 'absolute', inset: '0',
    background: 'linear-gradient(150deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.16) 48%, rgba(185,179,242,0.34) 100%)',
    backdropFilter: 'blur(10px) saturate(180%) brightness(1.15)',
    webkitMaskImage: MASCARA_LOGO, webkitMaskSize: '100% 100%', maskImage: MASCARA_LOGO, maskSize: '100% 100%',
  }, root);
  const topo = el('div', { position: 'absolute', inset: '0' }, root);
  topo.innerHTML = `<svg width="${largura}" height="${altura}" viewBox="0 0 ${LW} ${LH}" style="overflow:visible">
    <defs>
      <linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="${COR.lavanda}" stop-opacity="0.9"/></linearGradient>
      <linearGradient id="${id}-f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="${id}-o"><polygon class="corte" points="0,0 0,0 0,0"/></clipPath>
      <mask id="${id}-m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${LW + 40}" height="${LH + 40}">${formas('fill="#fff"')}</mask>
      <filter id="${id}-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <g class="arestas">${formas(`fill="none" stroke="url(#${id}-a)" stroke-width="${1.4 / e}"`)}</g>
    <g clip-path="url(#${id}-o)">${formas('fill="#fff"')}</g>
    <g class="faixa" mask="url(#${id}-m)"><polygon class="banda" fill="url(#${id}-f)"/></g>
    <g class="bloom" filter="url(#${id}-b)"><g mask="url(#${id}-m)"><polygon class="banda2" fill="#fff"/></g></g>
  </svg>`;
  const corte = topo.querySelector('.corte'), arestas = topo.querySelector('.arestas');
  const faixa = topo.querySelector('.faixa'), bloom = topo.querySelector('.bloom');
  const banda = topo.querySelector('.banda'), banda2 = topo.querySelector('.banda2');
  return {
    root,
    set(luz, rotY = 0, rotX = 0) {
      const p = clamp(luz);
      const x = mix(-0.3, 1.3, ease.inOutCubic(p)) * LW;
      root.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      const vidro = p < 1;
      camadas.forEach((c) => { mostrar(c, vidro); c.style.opacity = 1 - p; });
      mostrar(face, vidro);
      mostrar(arestas, vidro);
      arestas.setAttribute('opacity', 1 - p * 0.6);
      corte.setAttribute('points', `-40,-40 ${x - 20},-40 ${x + 20},${LH + 40} -40,${LH + 40}`);
      const banda_ = p > 0 && p < 1;
      mostrar(faixa, banda_);
      mostrar(bloom, banda_);
      banda.setAttribute('points', `${x - 34},-40 ${x + 6},-40 ${x + 46},${LH + 40} ${x + 6},${LH + 40}`);
      banda2.setAttribute('points', `${x - 40},-40 ${x + 10},-40 ${x + 50},${LH + 40} ${x},${LH + 40}`);
      bloom.setAttribute('opacity', 0.75 * Math.sin(p * Math.PI));
    },
  };
}

/* ------------------------------------------------------------------ tipografia */
/**
 * Texto cinético leve (Google Sans Flex 300). As palavras entre [ ] ficam em destaque; \n parte a linha.
 * Cada palavra roda no eixo X a sair de um desfoque, com desaceleração exponencial; a saída é mais rápida.
 */
function texto(pai, { texto: txt, tamanho, cor = '#fff', corDestaque = COR.laranja, peso = 300, pesoDestaque = 400, alinhamento = 'center', stagger = 0.05, duracao = 0.75, modo = 'palavras', entrelinha = 1.12, x = 0, y = 0, largura = 1920 }) {
  const root = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${largura}px`, fontFamily: LETRA, fontSize: `${tamanho}px`, fontWeight: peso, color: cor,
    lineHeight: entrelinha, letterSpacing: '-0.02em', textAlign: alinhamento, perspective: '900px', textWrap: 'balance',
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
        const s = el('span', { display: 'inline-block', transformOrigin: '50% 100%', color: destaque ? corDestaque : '', fontWeight: destaque ? pesoDestaque : '' }, span);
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
        s.style.transform = `translateY(${(mix(0.45, 0, p) - ps * 0.35).toFixed(3)}em) rotateX(${(mix(-70, 0, p) + ps * 50).toFixed(2)}deg)`;
        s.style.opacity = clamp(p * 1.6) * (1 - ps);
        desfocar(s, mix(14, 0, p) + ps * 10);
      });
    },
  };
}

/* ------------------------------------------------------------------ fundo */
function mancha(pai, r, cor, opacidade) {
  return el('div', { position: 'absolute', width: `${r * 2}px`, height: `${r * 2}px`, borderRadius: '50%', background: `radial-gradient(circle, ${cor} 0%, transparent 68%)`, opacity: opacidade }, pai);
}
const posicionar = (e, x, y, r) => { e.style.left = `${x - r}px`; e.style.top = `${y - r}px`; };

/** Fundo: noite com luzes de cor, e um fundo claro que entra numa diagonal (como a referência). */
function criarFundo(palco) {
  const escuro = camada(palco, { background: `radial-gradient(120% 90% at 18% 10%, #1F1B4A 0%, ${COR.noite} 55%, #07060F 100%)` });
  const me = [mancha(escuro, 620, COR.violeta, 0.55), mancha(escuro, 560, COR.luz, 0.32), mancha(escuro, 360, COR.laranja, 0.12)];
  const claro = camada(palco, { background: `linear-gradient(135deg, #FFFFFF 0%, ${COR.realce} 45%, #DCD8F7 100%)` });
  const mc = [mancha(claro, 640, COR.lavanda, 0.7), mancha(claro, 560, '#C9C4F6', 0.75), mancha(claro, 420, '#FFFFFF', 0.8)];
  const aresta = svgTela(palco);
  const defs = sv('defs', {}, aresta);
  const f = sv('filter', { id: 'aresta-fundo', x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
  sv('feGaussianBlur', { stdDeviation: 10 }, f);
  const l1 = sv('line', { stroke: COR.lavanda, 'stroke-width': 36, filter: 'url(#aresta-fundo)' }, aresta);
  const l2 = sv('line', { stroke: '#fff', 'stroke-width': 2 }, aresta);
  return (t, claridade) => {
    posicionar(me[0], 380 + deriva(t * 0.4, 1) * 160, 260 + deriva(t * 0.4, 2) * 90, 620);
    posicionar(me[1], 1560 + deriva(t * 0.35, 3) * 140, 820 + deriva(t * 0.35, 4) * 80, 560);
    posicionar(me[2], 1180 + deriva(t * 0.3, 5) * 200, 160 + deriva(t * 0.3, 6) * 60, 360);
    posicionar(mc[0], 1500 + deriva(t * 0.4, 7) * 160, 300 + deriva(t * 0.4, 8) * 80, 640);
    posicionar(mc[1], 360 + deriva(t * 0.35, 9) * 140, 880 + deriva(t * 0.35, 10) * 70, 560);
    posicionar(mc[2], 900 + deriva(t * 0.3, 11) * 180, 520, 420);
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
