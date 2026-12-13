// Cenas 0 a 4: abertura, 01 Fale connosco, 02 O método, 03 Uma só equipa, 04 Um parceiro.
// Os cortes caem nas batidas da trilha, nos mesmos instantes do vídeo de referência.

const CORTES = {
  abertura: 0, conversa: batida(8), metodo: batida(18), equipa: batida(28), parceiro: batida(36),
  servicos: batida(44), tecnologia: batida(54), numeros: batida(62), chamada: batida(70), colagem: batida(80), final: batida(96),
};
const TINTA_CLARA = 'rgba(43,40,80,0.5)';

/**
 * Moldura de uma cena: mostra-a entre `ini` e `fim`, entra com desfoque e sai com desfoque
 * (`saida: 'desfoque'`) ou num corte seco (`'corte'`).
 */
function cena(palco, ini, fim, { saida = 'desfoque', duracaoSaida = 0.3 } = {}) {
  const root = camada(palco);
  return {
    root,
    ativa(T) {
      const sim = T >= ini - 0.02 && T < fim + (saida === 'corte' ? 0 : 0.05);
      mostrar(root, sim);
      if (!sim) return false;
      const e = 1 - ease.outCubic(prog(T, ini, ini + 0.35));
      const s = saida === 'corte' ? 0 : ease.inCubic(prog(T, fim - duracaoSaida, fim));
      root.style.opacity = s > 0 ? 1 - s : '';
      root.style.transform = `scale(${(1 + e * 0.02 + s * 0.04).toFixed(4)})`;
      desfocar(root, e * 12 + s * 16);
      return true;
    },
  };
}

/* ================================================================== 0 · abertura (0 a 4 s) */
function cenaAbertura(palco) {
  const { root, ativa } = cena(palco, CORTES.abertura, CORTES.conversa, { duracaoSaida: 0.45 });
  const simbolo = logotipo(root, { largura: 40, partes: 'simbolo', x: 120, y: 92 });
  const topo = etiqueta(root, { texto: 'Apresentamos', x: 1300, y: 104, largura: 500, alinhamento: 'right' });
  const linha = caixa(root, 120, 958, 1680, 1, { background: 'rgba(255,255,255,0.1)', transformOrigin: '0 0' });
  const baseE = etiqueta(root, { texto: 'Membro da SDG (Pty) Ltd', x: 120, y: 984 });
  const baseD = etiqueta(root, { texto: 'kingdomcompany.co.za', x: 1300, y: 984, largura: 500, alinhamento: 'right' });

  const LARG = 760, ALT = (LARG * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  const janela = caixa(root, 960 - LARG / 2, 250, LARG, ALT);
  logotipo(janela, { largura: LARG });
  const slogan = texto(root, { texto: MARCA.slogan, tamanho: 30, cor: 'rgba(255,255,255,0.72)', alinhamento: 'center', stagger: 0.035, y: 720 });

  return (T) => {
    if (!ativa(T)) return;
    // o nome revela-se da esquerda para a direita, a sair do desfoque
    const r = ease.outExpo(prog(T, 0.15, 1.6));
    janela.style.clipPath = `inset(-20px ${((1 - r) * 100).toFixed(2)}% -20px -20px)`;
    desfocar(janela, (1 - r) * 18);
    janela.style.transform = `scale(${mix(1.06, 1, ease.outCubic(prog(T, 0.15, 3.8))).toFixed(4)})`;
    surgir(simbolo, entra(T, batida(2), 0.6), 10);
    topo.set(T, batida(2));
    linha.style.transform = `scaleX(${ease.inOutCubic(prog(T, batida(3), batida(5))).toFixed(4)})`;
    baseE.set(T, batida(3)); baseD.set(T, batida(4));
    slogan.set(T, batida(4));
  };
}

/* ================================================================== 1 · fale connosco (4 a 9 s) */
// O pedido escreve-se numa caixa, como numa conversa; o botão envia na batida e chega a resposta.
function cenaConversa(palco) {
  const ini = CORTES.conversa, fim = CORTES.metodo;
  const { root, ativa } = cena(palco, ini, fim, { duracaoSaida: 0.35 });
  const rot = etiqueta(root, { texto: '01  /  Fale connosco', y: 246, largura: 1920, alinhamento: 'center' });
  const titulo = texto(root, { texto: 'Diga-nos onde quer chegar[.]', tamanho: 64, alinhamento: 'center', y: 282 });

  const BX = 360, BY = 430, BW = 1200, BH = 200;
  const bx = cartao(root, { x: BX, y: BY, w: BW, h: BH, tema: 'escuro', raio: 20 });
  const PEDIDO = 'Preciso de um plano de negócios para apresentar ao banco.';
  const escrito = el('div', { position: 'absolute', left: '40px', top: '46px', fontFamily: MONO, fontSize: '28px', color: '#fff', whiteSpace: 'pre' }, bx);
  const cursor = el('span', { display: 'inline-block', width: '3px', height: '30px', marginLeft: '4px', verticalAlign: '-5px', background: COR.laranja }, escrito);
  const textoEscrito = document.createTextNode('');
  escrito.insertBefore(textoEscrito, cursor);
  const marcas = el('div', { position: 'absolute', left: '40px', top: '138px', fontFamily: MONO, fontSize: '15px', letterSpacing: '0.04em', color: 'rgba(255,255,255,0.38)', whiteSpace: 'pre' }, bx);
  marcas.textContent = 'Diagnóstico   ·   Proposta   ·   Cotação';
  const enviar = caixa(bx, BW - 40 - 56, BH - 40 - 56, 56, 56, { borderRadius: '14px', background: COR.laranja, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(255,82,26,0.35)' });
  iconeLinha(enviar, { nome: 'cima', tamanho: 26, cor: '#fff', espessura: 2.4 });

  const resposta = texto(root, { texto: 'Recebido. Começamos pelo [diagnóstico] e enviamos a proposta.', tamanho: 28, cor: 'rgba(255,255,255,0.78)', corDestaque: '#fff', x: BX + 40, y: 700, stagger: 0.04 });
  const barra = caixa(root, BX + 40, 760, 520, 2, { background: 'rgba(185,179,242,0.35)', transformOrigin: '0 0' });

  const ESCREVE = [batida(10), batida(14) + 0.2], ENVIA = batida(15), RESPONDE = batida(16);
  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.15);
    titulo.set(T, ini + 0.25);
    const pb = entra(T, ini + 0.55, 0.7);
    surgir(bx, pb, 40);
    const n = Math.round(PEDIDO.length * prog(T, ESCREVE[0], ESCREVE[1]));
    textoEscrito.textContent = PEDIDO.slice(0, n);
    cursor.style.opacity = T > ENVIA ? 0 : (T < ESCREVE[0] || T > ESCREVE[1]) && Math.floor(T * 2.5) % 2 ? 0 : 1;
    const press = Math.sin(Math.PI * prog(T, ENVIA - 0.05, ENVIA + 0.2));
    enviar.style.transform = `scale(${(1 - press * 0.14).toFixed(4)})`;
    const c = clarao(T, ENVIA, 0.5);
    enviar.style.boxShadow = `0 10px 30px rgba(255,82,26,0.35), 0 0 ${(70 * c).toFixed(0)}px rgba(255,82,26,${(0.7 * c).toFixed(3)})`;
    resposta.set(T, RESPONDE);
    barra.style.transform = `scaleX(${ease.outCubic(prog(T, RESPONDE + 0.1, RESPONDE + 0.9)).toFixed(4)})`;
    mostrar(barra, T > RESPONDE);
  };
}

/* ================================================================== 2 · o método (9 a 14 s, claro) */
// Cinco cartões em fila; o passo ativo fica escuro com um traço laranja, um por batida.
function cenaMetodo(palco) {
  const ini = CORTES.metodo, fim = CORTES.equipa;
  const { root, ativa } = cena(palco, ini, fim, { saida: 'corte' });
  const rot = etiqueta(root, { texto: '02  /  O método', x: 120, y: 132, cor: TINTA_CLARA });
  const titulo = texto(root, { texto: 'O caminho fica claro[.]', tamanho: 72, cor: COR.tinta, x: 120, y: 160 });
  const PASSOS = [['Pedido', 'Primeiro contacto'], ['Passo 1', 'Diagnosticar'], ['Passo 2', 'Definir soluções'], ['Passo 3', 'Implementar'], ['Fim', 'Acompanhar']];
  const W = 300, H = 360, G = 46, X0 = 120, Y = 500;
  const fio = caixa(root, X0 + W / 2, Y + H / 2, (W + G) * 4, 2, { background: 'rgba(43,40,80,0.12)' });
  const fioL = caixa(root, X0 + W / 2, Y + H / 2, 0, 2, { background: COR.laranja });
  const ponto = caixa(root, 0, Y + H / 2 - 6, 14, 14, { borderRadius: '50%', background: COR.laranja, boxShadow: '0 0 16px rgba(255,82,26,0.6)' });
  const cartoes = PASSOS.map(([r, nome], k) => {
    const c = cartao(root, { x: X0 + k * (W + G), y: Y, w: W, h: H, raio: 16 });
    const lr = el('div', { position: 'absolute', left: '24px', top: '24px', fontFamily: MONO, fontSize: '14px', letterSpacing: '0.08em', textTransform: 'uppercase' }, c);
    lr.textContent = r;
    const nm = el('div', { position: 'absolute', left: '24px', bottom: '62px', fontFamily: LETRA, fontWeight: 300, fontSize: '31px', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }, c);
    nm.textContent = nome;
    const feito = el('div', { position: 'absolute', left: '24px', bottom: '28px', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: MONO, fontSize: '13px', letterSpacing: '0.06em', color: COR.brasa }, c);
    iconeLinha(feito, { nome: 'check', tamanho: 16, cor: COR.laranja, espessura: 2.4 });
    feito.appendChild(document.createTextNode('CONCLUÍDO'));
    const traco = caixa(c, 24, H - 16, W - 48, 4, { borderRadius: '2px', background: COR.laranja, transformOrigin: '0 0' });
    return { c, lr, nm, feito, traco };
  });
  const base = etiqueta(root, { texto: 'Do diagnóstico à autonomia', x: 120, y: 976, cor: TINTA_CLARA });
  const ATIVA = PASSOS.map((_, k) => batida(21 + k));

  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.35);
    titulo.set(T, ini + 0.45);
    // posição contínua do passo ativo (para o fio laranja)
    let a = -1;
    ATIVA.forEach((em, k) => { if (T >= em) a = k; });
    const q = a >= 0 ? ease.outCubic(prog(T, ATIVA[a], ATIVA[a] + 0.35)) : 0;
    const pos = a < 0 ? 0 : a - 1 + q;
    fioL.style.width = `${Math.max(0, pos) * (W + G)}px`;
    mostrar(ponto, a >= 0);
    ponto.style.left = `${X0 + W / 2 + Math.max(0, pos) * (W + G) - 7}px`;
    fio.style.transform = `scaleX(${ease.outCubic(prog(T, ini + 0.6, ini + 1.6))})`;
    fio.style.transformOrigin = '0 0';
    cartoes.forEach((o, k) => {
      surgir(o.c, entra(T, ini + 0.55 + k * 0.12, 0.7), 40);
      const ativo = k === a;
      const feito = k < a;
      const p = ativo ? ease.outCubic(prog(T, ATIVA[k], ATIVA[k] + 0.3)) : 0;
      o.c.style.background = ativo ? COR.tinta : COR.cartaoClaro;
      o.c.style.borderColor = ativo ? COR.tinta : 'rgba(43,40,80,0.08)';
      o.c.style.transform += ` scale(${(1 + (ativo ? 0.035 * Math.sin(Math.PI * p) : 0)).toFixed(4)})`;
      o.lr.style.color = ativo ? 'rgba(255,255,255,0.5)' : TINTA_CLARA;
      o.nm.style.color = ativo ? '#fff' : k > a ? 'rgba(28,26,48,0.45)' : COR.tinta;
      o.feito.style.opacity = feito ? entra(T, ATIVA[k + 1], 0.4) : 0;
      mostrar(o.traco, ativo);
      o.traco.style.transform = `scaleX(${p.toFixed(4)})`;
    });
    base.set(T, ini + 1.6);
  };
}

/* ================================================================== 3 · uma só equipa (14 a 18 s) */
// Lista de áreas que rola; a ativa acende a laranja e à direita aparecem os serviços dela.
function cenaEquipa(palco) {
  const ini = CORTES.equipa, fim = CORTES.parceiro;
  const { root, ativa } = cena(palco, ini, fim, { duracaoSaida: 0.3 });
  const rot = etiqueta(root, { texto: '03  /  Uma só equipa', x: 120, y: 120 });
  const AREAS = [
    ['Editorial', ['Identidade visual', 'Propostas técnicas', 'Perfis corporativos']],
    ['Estratégia', ['Plano de negócios', 'Planeamento estratégico', 'Advisory']],
    ['Assessoria', ['Produção audiovisual', 'Redes sociais', 'Campanhas publicitárias']],
    ['Tecnologia', ['Dashboards de gestão', 'Websites e aplicativos', 'CRM e sistemas de vendas']],
    ['Vendas', ['Processo comercial', 'Sistema de vendas', 'Equipa comercial']],
  ];
  const PITCH = 122, TAM = 104;
  const janela = caixa(root, 0, 0, 1000, 1080, {
    webkitMaskImage: 'linear-gradient(180deg, transparent 8%, #000 32%, #000 68%, transparent 92%)', maskImage: 'linear-gradient(180deg, transparent 8%, #000 32%, #000 68%, transparent 92%)',
  });
  const lista = caixa(janela, 120, 0, 900, PITCH * AREAS.length);
  const palavras = AREAS.map(([p], i) => {
    const e = el('div', { position: 'absolute', left: '0', top: `${i * PITCH}px`, fontFamily: LETRA, fontSize: `${TAM}px`, lineHeight: 1, letterSpacing: '-0.035em', whiteSpace: 'nowrap' }, lista);
    e.textContent = p;
    return e;
  });
  const detalhes = AREAS.map(([, itens], i) => {
    const d = caixa(root, 1080, 430, 720, 260);
    const r = el('div', { fontFamily: MONO, fontSize: '14px', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', marginBottom: '26px' }, d);
    r.textContent = i < 4 ? `Área ${i + 1} de 4` : 'Em destaque';
    itens.forEach((it) => {
      const l = el('div', { display: 'flex', alignItems: 'center', gap: '18px', fontFamily: LETRA, fontWeight: 300, fontSize: '32px', color: '#fff', letterSpacing: '-0.02em', marginBottom: '18px', whiteSpace: 'nowrap' }, d);
      el('span', { width: '22px', height: '2px', background: COR.laranja, flex: 'none' }, l);
      l.appendChild(document.createTextNode(it));
    });
    return d;
  });
  const MUDA = [ini, batida(30), batida(31), batida(32), batida(33)];

  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.1);
    // índice contínuo da área ativa
    let a = 0;
    MUDA.forEach((em, k) => { if (k > 0 && T >= em) a = k - 1 + ease.inOutCubic(prog(T, em, em + 0.32)); });
    lista.style.top = `${(540 - TAM * 0.55 - a * PITCH).toFixed(1)}px`;
    const atual = Math.round(a);
    palavras.forEach((e, i) => {
      const d = Math.abs(i - a);
      const acesa = clamp(1 - d * 2);
      e.style.color = acesa > 0.5 ? COR.laranja : `rgba(255,255,255,${clamp(0.3 - (d - 0.5) * 0.08, 0.08, 0.3).toFixed(3)})`;
      e.style.fontWeight = acesa > 0.5 ? 500 : 300;
      e.style.opacity = i === 0 ? entra(T, ini, 0.4) : 1;
    });
    detalhes.forEach((d, i) => {
      const em = i === 0 ? ini + 0.3 : MUDA[i];
      const sai = i < AREAS.length - 1 ? MUDA[i + 1] : 99;
      const vis = T >= em && T < sai + 0.15;
      mostrar(d, vis);
      if (!vis) return;
      const p = entra(T, em, 0.5) * (1 - prog(T, sai - 0.02, sai + 0.12));
      surgir(d, p, 26);
      d.style.opacity = clamp(p * 1.4);
    });
    void atual;
  };
}

/* ================================================================== 4 · um parceiro (18 a 22 s) */
// Globo de partículas a rodar, com uma faixa laranja e órbitas finas; a frase em baixo.
function cenaParceiro(palco) {
  const ini = CORTES.parceiro, fim = CORTES.servicos;
  const { root, ativa } = cena(palco, ini, fim, { duracaoSaida: 0.3 });
  const rot = etiqueta(root, { texto: '04  /  Um parceiro estratégico', x: 120, y: 120 });
  const CX = 1250, CY = 440, R = 320;
  const tela = el('canvas', { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px' }, root, { width: 1920 * 2, height: 1080 * 2 });
  const ctx = tela.getContext('2d');
  ctx.scale(2, 2);
  // pontos numa espiral de Fibonacci
  const N = 1700, pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  // faixa laranja: pontos perto de um grande círculo inclinado
  const nz = [0.55, 0.75, -0.37], nl = Math.hypot(...nz);
  const faixa = pts.map((p) => Math.abs((p[0] * nz[0] + p[1] * nz[1] + p[2] * nz[2]) / nl) < 0.035);
  const frase = texto(root, { texto: 'Um parceiro estratégico para o seu [crescimento][.]', tamanho: 54, x: 120, y: 860 });
  const grupo = etiqueta(root, { texto: 'Membro da SDG (Pty) Ltd', x: 1300, y: 990, largura: 500, alinhamento: 'right' });
  const area = etiqueta(root, { texto: 'Negócios · Educação · Tecnologia', x: 1300, y: 1016, largura: 500, alinhamento: 'right', cor: 'rgba(255,255,255,0.3)' });

  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.1);
    const t = T - ini;
    const pe = ease.outCubic(prog(T, ini, ini + 1.2));
    const esc = mix(0.82, 1, pe);
    ctx.clearRect(0, 0, 1920, 1080);
    // órbitas: arcos finos que se desenham e rodam
    [[R * 1.32, 0.35, 1.4, 0.4], [R * 1.5, -0.22, 2.1, 0.25], [R * 1.18, 0.6, 0.9, 0.18]].forEach(([rr, vel, comp, al], k) => {
      ctx.beginPath();
      const a0 = t * vel + k * 2;
      ctx.ellipse(CX, CY, rr * esc, rr * esc, 0, a0, a0 + comp * pe + 0.01);
      ctx.strokeStyle = `rgba(185,179,242,${al})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
    const ry = t * 0.32 + 0.6, rx = 0.38;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const visiveis = Math.floor(N * ease.outCubic(prog(T, ini, ini + 1.0)));
    for (let i = 0; i < visiveis; i++) {
      const [x0, y0, z0] = pts[i];
      const x1 = x0 * cy + z0 * sy, z1 = -x0 * sy + z0 * cy;
      const y2 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx;
      const fr = (z2 + 1) / 2;
      const px = CX + x1 * R * esc, py = CY + y2 * R * esc;
      if (faixa[i]) {
        ctx.fillStyle = `rgba(255,${(110 + 40 * fr) | 0},60,${(0.25 + 0.75 * fr).toFixed(3)})`;
        ctx.fillRect(px - 1.9, py - 1.9, 3.8, 3.8);
      } else {
        ctx.fillStyle = `rgba(185,179,242,${(0.1 + 0.75 * fr * fr).toFixed(3)})`;
        const s = 1.4 + fr * 1.8;
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }
    }
    frase.set(T, ini + 0.6);
    grupo.set(T, ini + 1.2);
    area.set(T, ini + 1.5);
  };
}
