// Motor do vídeo de lançamento: tudo é função do tempo T (segundos), por isso cada quadro é determinístico.
// window.render(T) põe a página no estado do instante T; o Playwright fotografa cada quadro.

/* ------------------------------------------------------------------ marca */
const COR = {
  marfim: '#FAF9F5', indigo: '#2B2850', noite: '#0E0C1F', tinta: '#1C1A30', cinza: '#6A6682',
  laranja: '#FF521A', brasa: '#D63E12', lavanda: '#B9B3F2', luz: '#6F67D6', violeta: '#5B52C9', realce: '#EFEDFB',
  // superfícies deste vídeo: fundo quase preto, cartões escuros e claros, tom claro do fundo
  breu: '#0A0916', cartaoEscuro: '#12101F', fundoClaro: '#F3F1F8', cartaoClaro: '#FCFBFE', lilas: '#E4E1F6',
};
const LETRA = "'Google Sans Flex', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";
const MARCA = {
  slogan: 'Um único lugar. Tudo o que precisa para desenvolver o seu negócio.',
  website: 'www.kingdomcompany.co.za',
  email: 'contact@kingdomcompany.co.za',
  telefones: ['+258 87 664 1836', '+258 85 1877 115'],
};

/* ------------------------------------------------------------------ ritmo da trilha */
// Áudio do vídeo de referência: 50 s, 120 BPM (medido com librosa, desvio máximo de 12 ms).
// A batida 0 cai aos 0,077 s; os cortes de cena caem em batidas, como na referência.
const FPS = 30;
const DUR = 50;
const BATIDA = 0.5;
const batida = (n) => 0.0767 + n * BATIDA;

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
/** Clarão curto que decai depois de uma batida marcada. */
const clarao = (t, em, d = 0.35) => (t < em ? 0 : (1 - prog(t, em, em + d)) ** 2);
/** Entrada suave (0 → 1) que começa em `em` e dura `d`. */
const entra = (t, em, d = 0.6) => ease.outExpo(prog(t, em, em + d));

/* ------------------------------------------------------------------ DOM */
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, estilo = {}, pai = null, attrs = {}) => {
  const e = document.createElement(tag);
  Object.assign(e.style, estilo);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (pai) pai.appendChild(e);
  return e;
};
const camada = (pai, estilo = {}) => el('div', { position: 'absolute', inset: '0', ...estilo }, pai);
const caixa = (pai, x, y, w, h, estilo = {}) => el('div', { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, ...estilo }, pai);
const mostrar = (e, sim) => { e.style.display = sim ? '' : 'none'; };
const desfocar = (e, px) => { e.style.filter = px > 0.2 ? `blur(${px.toFixed(2)}px)` : ''; };
/** Aparece de baixo, com desfoque, como os blocos da referência. */
const surgir = (e, p, dy = 30) => {
  e.style.opacity = clamp(p * 1.4);
  e.style.transform = `translateY(${((1 - p) * dy).toFixed(1)}px)`;
  desfocar(e, (1 - p) * 10);
};

/* ------------------------------------------------------------------ peças */
const LINHAS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  seta: 'M7 17L17 7 M9 7h8v8',
  cima: 'M12 19V5 M6 11l6-6 6 6',
  grelha: 'M4.5 4.5h6v6h-6z M13.5 4.5h6v6h-6z M4.5 13.5h6v6h-6z M13.5 13.5h6v6h-6z',
  documento: 'M7 3.5h7l4.5 4.5v12.5H7z M14 3.5V8h4.5 M10 13h5.5 M10 16.5h5.5',
  grafico: 'M4 19.5h16 M7 16v-4 M11.5 16V8 M16 16v-6',
  pessoas: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 6.5 M18 14a6.5 6.5 0 0 1 3.5 6',
  calendario: 'M4.5 6h15v14h-15z M4.5 10h15 M8.5 3.5v4 M15.5 3.5v4',
  telefone: 'M5.5 4h3l1.8 4.6-2.3 1.4a10.5 10.5 0 0 0 6 6l1.4-2.3 4.6 1.8v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3.5 6a2 2 0 0 1 2-2z',
  email: 'M3.5 6h17v12h-17z M3.5 7l8.5 6 8.5-6',
  globo: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0z M3 12h18 M12 3c3 3.6 3 14.4 0 18 M12 3c-3 3.6-3 14.4 0 18',
};
function iconeLinha(pai, { nome, tamanho = 24, cor = '#fff', espessura = 1.8, x = null, y = null }) {
  const w = el('div', x === null ? { position: 'relative', width: `${tamanho}px`, height: `${tamanho}px`, flex: 'none' } : { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${tamanho}px`, height: `${tamanho}px` }, pai);
  w.innerHTML = `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="${espessura}" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="${LINHAS[nome]}"/></svg>`;
  return w;
}

/** Logótipo oficial numa só cor (manual: branco sobre escuro), em SVG. `partes`: 'tudo' | 'simbolo'. */
function logotipo(pai, { largura, cor = '#fff', partes = 'tudo', x = 0, y = 0 }) {
  const { w, h } = LOGO_VIEWBOX;
  const g = LOGO_GLOBO;
  const vb = partes === 'simbolo' ? `0 0 ${GLOBO_VIEWBOX} ${GLOBO_VIEWBOX}` : `0 0 ${w} ${h}`;
  const alt = partes === 'simbolo' ? largura : (largura * h) / w;
  const corpo = partes === 'simbolo'
    ? `<path d="${LOGO_SIMBOLO}"/>`
    : `<g transform="translate(${g.x} ${g.y}) scale(${g.escala})"><path d="${LOGO_SIMBOLO}"/></g><path d="${LOGO_NOME}"/><path d="${LOGO_DESCRITOR}"/>`;
  const e = caixa(pai, x, y, largura, alt);
  e.innerHTML = `<svg width="${largura}" height="${alt}" viewBox="${vb}" fill="${cor}" style="display:block;overflow:visible">${corpo}</svg>`;
  return e;
}

/**
 * Texto que entra palavra a palavra (ou letra a letra), a subir e a desfocar. `[palavra]` fica a
 * laranja e em Medium. Uma linha por cada «\n».
 */
function texto(pai, { texto: txt, tamanho, cor = '#fff', corDestaque = COR.laranja, peso = 300, pesoDestaque = 500, alinhamento = 'left', stagger = 0.05, duracao = 0.7, modo = 'palavras', entrelinha = 1.12, x = 0, y = 0, largura = 1920 }) {
  const root = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${largura}px`, fontFamily: LETRA, fontSize: `${tamanho}px`, fontWeight: peso, color: cor,
    lineHeight: entrelinha, letterSpacing: '-0.025em', textAlign: alinhamento,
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
      const sai = saida !== null ? ease.inCubic(prog(t, saida, saida + 0.35)) : 0;
      const visivel = t >= entrada - 0.05 && sai < 1;
      mostrar(root, visivel);
      if (!visivel) return;
      const n = unidades.length;
      unidades.forEach((s, i) => {
        const p = ease.outExpo(prog(t, entrada + i * passo, entrada + i * passo + duracao));
        const ps = clamp(sai * 1.3 - (i / Math.max(n, 1)) * 0.3);
        s.style.transform = `translate(${(mix(-0.12, 0, p)).toFixed(3)}em, ${(mix(0.35, 0, p) - ps * 0.3).toFixed(3)}em)`;
        s.style.opacity = clamp(p * 1.5) * (1 - ps);
        desfocar(s, mix(12, 0, p) + ps * 10);
      });
    },
  };
}

/** Etiqueta em letra mono, maiúsculas, que se escreve letra a letra («01 / FALE CONNOSCO»). */
function etiqueta(pai, { texto: txt, x = 0, y = 0, cor = 'rgba(255,255,255,0.5)', tamanho = 15, alinhamento = 'left', largura = null, maiusculas = true }) {
  const e = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, fontFamily: MONO, fontSize: `${tamanho}px`, letterSpacing: '0.08em', color: cor,
    textTransform: maiusculas ? 'uppercase' : 'none', whiteSpace: 'pre', textAlign: alinhamento, ...(largura ? { width: `${largura}px` } : {}),
  }, pai);
  return {
    root: e,
    set(t, em, d = 0.5) {
      const p = prog(t, em, em + d);
      mostrar(e, p > 0);
      const n = Math.round(txt.length * p);
      e.textContent = txt.slice(0, n) + (p < 1 && Math.floor(t * 12) % 2 ? '▍' : '');
    },
  };
}

/** Cartão plano, escuro ou claro, com aresta fina. */
function cartao(pai, { x, y, w, h, tema = 'claro', raio = 18 }) {
  const fundo = tema === 'escuro' ? COR.cartaoEscuro : tema === 'lilas' ? COR.lilas : COR.cartaoClaro;
  const borda = tema === 'escuro' ? 'rgba(255,255,255,0.07)' : 'rgba(43,40,80,0.08)';
  return caixa(pai, x, y, w, h, {
    background: fundo, borderRadius: `${raio}px`, border: `1px solid ${borda}`,
    boxShadow: tema === 'escuro' ? '0 30px 60px rgba(0,0,0,0.35)' : '0 18px 40px rgba(43,40,80,0.06)', overflow: 'hidden',
  });
}

/** Número que conta de 0 até `valor`, com prefixo e sufixo a laranja («+50»). */
function contador(pai, { valor, prefixo = '', sufixo = '', x, y, tamanho = 120, cor = '#fff', alinhamento = 'left', largura = 600 }) {
  const e = el('div', {
    position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${largura}px`, fontFamily: LETRA, fontWeight: 300, fontSize: `${tamanho}px`, lineHeight: 1,
    letterSpacing: '-0.04em', color: cor, textAlign: alinhamento, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
  }, pai);
  const pre = el('span', { color: COR.laranja, fontWeight: 500 }, e);
  const num = el('span', {}, e);
  const suf = el('span', { color: COR.laranja, fontWeight: 500 }, e);
  pre.textContent = prefixo; suf.textContent = sufixo;
  return {
    root: e,
    set(t, em, d = 1.2) {
      const p = ease.outCubic(prog(t, em, em + d));
      mostrar(e, t >= em - 0.05);
      num.textContent = String(Math.round(valor * p));
      surgir(e, entra(t, em, 0.5), 24);
    },
  };
}

/* ------------------------------------------------------------------ fundo */
// Quase preto com uma grelha de pontos e um brilho violeta discreto; o claro é lilás muito leve.
// `claridade` 0 → escuro, 1 → claro; a passagem é uma cortina vertical com aresta de luz.
function criarFundo(palco) {
  const escuro = camada(palco, { background: COR.breu });
  const brilho = el('div', { position: 'absolute', width: '1400px', height: '1100px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(91,82,201,0.26), rgba(91,82,201,0.08) 55%, transparent)' }, escuro);
  const pontos = camada(escuro, {
    backgroundImage: 'radial-gradient(circle, rgba(185,179,242,0.55) 1.1px, transparent 1.6px)', backgroundSize: '24px 24px', backgroundPosition: '12px 12px',
  });
  const claro = camada(palco, { background: COR.fundoClaro });
  const pontosC = camada(claro, {
    backgroundImage: 'radial-gradient(circle, rgba(43,40,80,0.16) 1.1px, transparent 1.6px)', backgroundSize: '24px 24px', backgroundPosition: '12px 12px',
  });
  const aresta = el('div', { position: 'absolute', top: '0', bottom: '0', width: '260px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9) 50%, transparent)', filter: 'blur(18px)' }, palco);
  return (t, { claridade = 0, foco = [960, 540], raio = 520, intensidade = 1 }) => {
    const [fx, fy] = foco;
    brilho.style.left = `${fx - 700}px`; brilho.style.top = `${fy - 550}px`;
    brilho.style.opacity = intensidade;
    // os pontos só se veem à volta do foco, e respiram devagar
    const r = raio + Math.sin(t * 0.8) * 20;
    const masc = `radial-gradient(${r}px ${r * 0.8}px at ${fx}px ${fy}px, rgba(0,0,0,0.5), transparent)`;
    pontos.style.webkitMaskImage = masc; pontos.style.maskImage = masc;
    const mascC = `radial-gradient(${r * 1.4}px ${r * 1.1}px at ${fx}px ${fy}px, rgba(0,0,0,0.45), transparent)`;
    pontosC.style.webkitMaskImage = mascC; pontosC.style.maskImage = mascC;
    const c = clamp(claridade);
    mostrar(claro, c > 0);
    // enquanto a cortina passa, fica por cima da cena que sai; depois volta para o fundo
    claro.style.zIndex = c > 0 && c < 1 ? '50' : '';
    aresta.style.zIndex = '51';
    // cortina da direita para a esquerda
    const borda = mix(1920 + 200, -200, c);
    claro.style.clipPath = c >= 1 ? '' : `inset(0 0 0 ${borda}px)`;
    mostrar(aresta, c > 0 && c < 1);
    aresta.style.left = `${borda - 130}px`;
  };
}
