// Cenas 1 a 3: abertura (logótipo), problema e solução.

const MARCA = {
  slogan: ['Um único lugar.', 'Tudo o que precisa para desenvolver o seu negócio.'],
  website: 'www.kingdomcompany.co.za',
  email: 'contact@kingdomcompany.co.za',
  telefones: ['+258 87 664 1836', '+258 85 1877 115'],
};

/* ================================================================== 1 · abertura (0 – compasso 7) */
// O logótipo cai em vidro, salta nas batidas 1, 2 e 3 enquanto gira em 3D, paira, e no golpe forte
// do compasso 3 uma faixa de luz deixa-o no original. Depois o slogan e estilhaços de vidro.
function cenaAbertura(palco) {
  const CAI = batida(0), POUSA = [batida(1), batida(2), batida(3)];
  const ASSENTA = compasso(2), LUZ = compasso(3), SLOGAN = compasso(4), SAI = compasso(6), FIM = compasso(7);
  const LARG = 680;
  const root = camada(palco);

  const nucleo = camada(root);
  const luzA = el('div', { position: 'absolute', width: '1040px', height: '760px', borderRadius: '50%', background: `radial-gradient(circle, ${COR.laranja} 0%, rgba(255,82,26,0.25) 35%, transparent 65%)`, opacity: 0.55 }, nucleo);
  const luzB = el('div', { position: 'absolute', width: '1120px', height: '840px', borderRadius: '50%', background: `radial-gradient(circle, ${COR.luz} 0%, rgba(111,103,214,0.3) 40%, transparent 68%)`, opacity: 0.8 }, nucleo);

  const tela = svgTela(root);
  const t1 = tubo(tela, { id: 'ab1', largura: 26, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [0, 0, 1920, 0] });
  const t2 = tubo(tela, { id: 'ab2', largura: 22, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [1920, 0, 0, 0] });

  const cena3d = camada(root, { perspective: '1400px' });
  const suporte = el('div', { position: 'absolute', top: '200px', left: `${960 - LARG / 2}px`, transformOrigin: '50% 100%', transformStyle: 'preserve-3d' }, cena3d);
  const logo = logoVidro(suporte, { largura: LARG, espessura: 18 });

  const bloco = el('div', { position: 'absolute', top: '660px', left: '0', width: '1920px', height: '200px' }, root);
  const s1 = texto(bloco, { texto: MARCA.slogan[0], tamanho: 44 });
  const s2 = texto(bloco, { texto: MARCA.slogan[1], tamanho: 30, cor: 'rgba(255,255,255,0.78)', stagger: 0.035, y: 66 });

  const r = aleatorio(11);
  const estilhacos = Array.from({ length: 14 }, () => ({ x: r() * 1920, y: r() * 1080, z: r(), w: 260 + r() * 360, h: 160 + r() * 220, rot: (r() - 0.5) * 40 }));
  const campo = camada(root, { perspective: '900px' });
  const paineis = estilhacos.map((e) => {
    const p = painelVidro(campo, { w: e.w, h: e.h, raio: 18, desfoque: 14, x: e.x - e.w / 2, y: e.y - e.h / 2 });
    return { e, p };
  });
  const flash = camada(root, { background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.9), transparent 55%)' });

  const salto = (t) => {
    if (t < CAI) return -900;
    if (t < POUSA[0]) return mix(-900, 0, ease.inCubic(prog(t, CAI, POUSA[0])));
    const alt = [150, 46];
    for (let i = 0; i < 2; i++) if (t < POUSA[i + 1]) { const p = prog(t, POUSA[i], POUSA[i + 1]); return -alt[i] * 4 * p * (1 - p); }
    return 0;
  };
  const achatar = (t) => POUSA.reduce((s, em, i) => (t >= em ? Math.max(s, (1 - prog(t, em, em + 0.22)) * [0.14, 0.07, 0.03][i]) : s), 0);

  return (T) => {
    mostrar(root, T <= FIM + 0.1);
    if (T > FIM + 0.1) return;
    const sai = ease.inOutCubic(prog(T, SAI, FIM));
    const pousos = POUSA.reduce((m, em, i) => Math.max(m, clarao(T, em, 0.5) * [1, 0.6, 0.35][i]), 0) + clarao(T, LUZ, 0.9) * 1.2;
    const orb = T * 1.4;
    nucleo.style.opacity = clamp(prog(T, 0.2, CAI) + pousos * 0.4) * (1 - sai);
    luzA.style.left = `${440 + Math.cos(orb) * 120}px`; luzA.style.top = `${90 + Math.sin(orb) * 60}px`;
    luzB.style.left = `${400 - Math.cos(orb) * 160}px`; luzB.style.top = `${50 - Math.sin(orb) * 80}px`;

    tela.style.opacity = 1 - sai;
    t1.set(ease.outCubic(prog(T, ASSENTA - 0.4, LUZ + 0.2)), ease.inCubic(prog(T, ASSENTA + 0.5, LUZ + 1.0)), onda(-80, 1000, 2000, 640, 150, T * 0.9), 0.9);
    t2.set(ease.outCubic(prog(T, ASSENTA, LUZ + 0.5)), ease.inCubic(prog(T, ASSENTA + 0.8, LUZ + 1.3)), onda(2000, 80, -80, 330, 110, T * 0.7 + 2), 0.95);

    const sq = achatar(T);
    const giro = T < ASSENTA ? mix(-900, 0, ease.outCubic(prog(T, CAI, ASSENTA))) : deriva(T - ASSENTA, 3) * 9 * (1 - prog(T, LUZ, LUZ + 0.6));
    const inclina = T < ASSENTA ? mix(18, 0, ease.outCubic(prog(T, CAI, ASSENTA))) : deriva(T, 5) * 3;
    const esc = mix(1, 0.72, sai);
    suporte.style.opacity = prog(T, CAI - 0.05, CAI + 0.1) * (1 - sai);
    suporte.style.transform = `translateY(${salto(T).toFixed(1)}px) scale(${((1 + sq * 0.6) * esc).toFixed(4)}, ${((1 - sq) * esc).toFixed(4)})`;
    desfocar(suporte, sai * 14);
    logo.set(ease.inOutCubic(prog(T, LUZ, LUZ + 0.7)), giro, inclina);

    bloco.style.opacity = 1 - sai;
    desfocar(bloco, sai * 10);
    s1.set(T, SLOGAN);
    s2.set(T, SLOGAN + 2 * BATIDA);

    mostrar(campo, T > SAI - 0.2);
    paineis.forEach(({ e, p }) => {
      const q = ease.inCubic(prog(T, SAI - 0.2 + e.z * 0.6, FIM + 0.1));
      p.root.style.transform = `translateZ(${mix(-1600, 700, q).toFixed(1)}px) rotate(${e.rot}deg)`;
      p.root.style.opacity = clamp(q * 4) * (1 - clamp((q - 0.85) * 6));
    });
    flash.style.opacity = clamp(pousos * 0.25);
  };
}

/* ================================================================== 2 · problema (compassos 7–13) */
// A pergunta na respiração; um cartão de vidro por compasso na segunda vaga; caos no compasso 12;
// a viragem na respiração seguinte.
function cenaProblema(palco) {
  const PERG = compasso(7), SOBE = compasso(8), ENTRADAS = [8, 9, 10, 11].map(compasso);
  const CAOS = compasso(12), VIRA = compasso(13), FIM = compasso(14);
  const CW = 540, CH = 250;
  const POS = [{ x: -330, y: -150, rz: -2 }, { x: 300, y: -90, rz: 2 }, { x: -290, y: 170, rz: 1.5 }, { x: 350, y: 230, rz: -1.5 }];
  const ICS = ['ideia', 'carteira', 'camara', 'grafico'];
  const TXT = ['Decisões\npor palpite.', 'Vendas geridas\nde memória.', 'Uma imagem abaixo\ndo que entrega.', 'Um crescimento\nque não descola.'];
  const root = camada(palco);

  const cab = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const pergunta = texto(cab, { texto: 'O que impede a sua\nempresa de [crescer]?', tamanho: 66, stagger: 0.06 });

  const persp = camada(root, { perspective: '2000px' });
  const plano = el('div', { position: 'absolute', left: '960px', top: '610px', transformStyle: 'preserve-3d' }, persp);
  const cartoes = POS.map((pos, i) => {
    const w = el('div', { position: 'absolute', left: `${pos.x - CW / 2}px`, top: `${pos.y - CH / 2}px` }, plano);
    const p = painelVidro(w, { w: CW, h: CH, raio: 34 });
    const ic = iconeVidro(p.conteudo, { nome: ICS[i], tamanho: 96, x: 26, y: 26 });
    const t = el('div', { position: 'absolute', left: '148px', top: '40px', fontFamily: LETRA, fontWeight: 300, fontSize: '34px', lineHeight: 1.18, color: '#fff', whiteSpace: 'pre', letterSpacing: '-0.01em' }, p.conteudo);
    t.textContent = TXT[i];
    const met = el('div', { position: 'absolute', left: '150px', bottom: '30px', width: '220px', height: '70px' }, p.conteudo);
    const brilho = el('div', { position: 'absolute', inset: '-2px', borderRadius: '36px', pointerEvents: 'none' }, w);
    // metáforas de cada problema
    let atualizar;
    if (i === 0) {
      const s = sv('svg', { width: 220, height: 70, style: 'overflow:visible' }, met);
      const tb = tubo(s, { id: `pm0`, largura: 7, cores: ['#FF8A57', COR.laranja, COR.brasa], gradiente: [0, 0, 220, 0] });
      atualizar = (t, q) => tb.set(q, 0, 'M' + Array.from({ length: 9 }, (_, k) => `${(k / 8) * 220} ${35 + deriva(t * 2.2 + k * 1.7, k) * 30}`).join(' L'));
    } else if (i === 1) {
      const barras = [0, 1, 2].map((k) => el('div', { position: 'absolute', left: '0', top: `${10 + k * 22}px`, height: '9px', borderRadius: '5px', background: '#fff' }, met));
      atualizar = (t, q) => barras.forEach((b, k) => { b.style.width = `${220 * (0.95 - k * 0.22) * q}px`; b.style.opacity = (0.55 - k * 0.17) * (0.75 + 0.25 * Math.sin(t * 6 + k)); });
    } else if (i === 2) {
      const img = el('div', { width: '220px', height: '70px', borderRadius: '12px', overflow: 'hidden', filter: 'blur(5px) saturate(0.5)', opacity: 0.8 }, met);
      el('div', { width: '220px', height: '70px', background: `linear-gradient(120deg, ${COR.luz}, ${COR.lavanda} 45%, ${COR.laranja})` }, img);
      atualizar = (t, q) => { img.style.width = `${220 * q}px`; };
    } else {
      const s = sv('svg', { width: 220, height: 70, style: 'overflow:visible' }, met);
      sv('line', { x1: 0, y1: 16, x2: 220, y2: 16, stroke: COR.laranja, 'stroke-dasharray': '6 6', 'stroke-width': 2, opacity: 0.9 }, s);
      const tb = tubo(s, { id: 'pm3', d: 'M0 70 C55 60 77 22 121 22 L220 22', largura: 7, cores: [COR.lavanda, COR.luz, COR.violeta], gradiente: [0, 0, 220, 0] });
      atualizar = (t, q) => tb.set(q, 0, 'M0 70 C55 60 77 22 121 22 L220 22');
    }
    return { w, p, ic, brilho, atualizar };
  });

  const vira = texto(root, { texto: 'Mas não tem de continuar assim.', tamanho: 56, stagger: 0.07, y: 470 });
  const choque = camada(root, { mixBlendMode: 'screen' });

  return (T) => {
    const ativo = T >= PERG - 0.1 && T <= FIM + 0.1;
    mostrar(root, ativo);
    if (!ativo) return;
    const sobe = ease.inOutQuint(prog(T, SOBE - 0.35, SOBE + 0.35));
    const caos = ease.inOutCubic(prog(T, CAOS, CAOS + 1.2));
    const cai = ease.inCubic(prog(T, VIRA - 0.15, VIRA + 0.5));
    cab.style.top = `${mix(400, 92, sobe)}px`;
    cab.style.transform = `scale(${mix(1, 0.68, sobe)})`;
    cab.style.opacity = 1 - prog(T, CAOS + 0.8, CAOS + 1.2);
    pergunta.set(T, PERG + 0.1);

    plano.style.transform = `rotateX(${mix(26, 34, caos)}deg) rotateZ(${mix(-10, -16, caos)}deg) translateY(${cai * 900}px)`;
    plano.style.opacity = 1 - cai;
    cartoes.forEach((c, i) => {
      const em = ENTRADAS[i];
      mostrar(c.w, T >= em - 0.15);
      if (T < em - 0.15) return;
      const m = mola(T, em - 0.12, 15, 120);
      const q = ease.outCubic(prog(T, em, em + 0.9));
      const tremor = caos * 14 * Math.sin(T * 38 + i * 2.1);
      const x = mix(0, -POS[i].x * 0.82 + deriva(T * 3, i) * 40, caos) + tremor;
      const y = mix(0, -POS[i].y * 0.82 + deriva(T * 3, i + 5) * 30, caos);
      const rz = POS[i].rz + caos * [-24, 18, 30, -14][i] + deriva(T * 4, i + 9) * caos * 8;
      const z = mix(700, 0, m) + caos * i * 30;
      c.w.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${rz.toFixed(2)}deg) rotateX(${((1 - m) * -30).toFixed(2)}deg)`;
      c.w.style.opacity = clamp(m * 2);
      c.p.reflexo(prog(T, em + 0.05, em + 0.9));
      c.ic.paralaxe(deriva(T, i) * 4, deriva(T, i + 3) * 3);
      c.atualizar(T, q);
      const b = clarao(T, em, 0.6);
      c.brilho.style.boxShadow = b > 0 ? `0 0 ${50 * b}px rgba(255,138,87,${0.6 * b})` : 'none';
    });
    vira.set(T, VIRA + 0.15, FIM - 0.25);
    choque.style.background = `rgba(255,82,26,${0.08 * clarao(T, CAOS, 0.4) + 0.05 * clarao(T, CAOS + 2 * BATIDA, 0.3)})`;
  };
}

/* ================================================================== 3 · solução (compassos 14–17) */
// A luz entra em diagonal; «É aqui que entramos.»; Direção, Estrutura e Método, um por compasso,
// ligados por um tubo de luz; a proposta de valor.
function cenaSolucao(palco) {
  const ENTRA = compasso(14), PAL = [15, 16, 17].map(compasso), PROPOSTA = compasso(17) + 2 * BATIDA, FIM = compasso(18);
  const PALAVRAS = ['Direção.', 'Estrutura.', 'Método.'], ICS = ['bussola', 'engrenagem', 'grafico'], X = [470, 960, 1450];
  const PW = 390, PH = 150;
  const root = camada(palco);
  const cab = el('div', { position: 'absolute', left: '0', width: '1920px', transformOrigin: '50% 0' }, root);
  const entrada = texto(cab, { texto: 'É aqui que entramos.', tamanho: 64, cor: COR.indigo, stagger: 0.07 });
  const tela = svgTela(root);
  const lig = tubo(tela, { id: 'so', d: 'M120 640 C 300 520, 380 700, 470 600 S 760 460, 960 600 S 1300 720, 1450 600 S 1700 520, 1820 560', largura: 20, cores: ['#FF8A57', COR.laranja, COR.luz], gradiente: [120, 0, 1820, 0] });
  const pilulas = PALAVRAS.map((pal, i) => {
    const w = el('div', { position: 'absolute', left: `${X[i] - PW / 2}px`, top: `${600 - PH / 2}px` }, root);
    const p = painelVidro(w, { w: PW, h: PH, raio: PH / 2, tema: 'claro' });
    const ic = iconeVidro(p.conteudo, { nome: ICS[i], tamanho: 112, x: 22, y: 18 });
    const t = el('div', { position: 'absolute', left: '150px', top: '0', height: `${PH}px`, display: 'flex', alignItems: 'center', fontFamily: LETRA, fontWeight: 300, fontSize: '46px', color: COR.indigo, letterSpacing: '-0.02em' }, p.conteudo);
    t.textContent = pal;
    const brilho = el('div', { position: 'absolute', inset: '0', borderRadius: `${PH / 2}px`, pointerEvents: 'none' }, w);
    return { w, p, ic, brilho };
  });
  const proposta = texto(root, { texto: 'Soluções integradas, um só parceiro.', tamanho: 36, cor: COR.cinza, y: 790 });

  return (T) => {
    const ativo = T >= ENTRA - 0.1 && T <= FIM + 0.1;
    mostrar(root, ativo);
    if (!ativo) return;
    const sobe = ease.inOutQuint(prog(T, PAL[0] - 0.3, PAL[0] + 0.3));
    const sai = ease.inCubic(prog(T, FIM - 0.35, FIM + 0.05));
    root.style.opacity = 1 - sai;
    root.style.transform = `translateX(${-sai * 160}px)`;
    desfocar(root, sai * 12);
    cab.style.top = `${mix(430, 190, sobe)}px`;
    cab.style.transform = `scale(${mix(1, 0.85, sobe)})`;
    entrada.set(T, ENTRA + 0.35);
    lig.set(PAL.reduce((a, em, i) => a + ease.outCubic(prog(T, em, em + 0.8)) * (i === 0 ? 0.36 : 0.32), 0));
    pilulas.forEach((c, i) => {
      const em = PAL[i];
      mostrar(c.w, T >= em - 0.1);
      const m = mola(T, em - 0.05, 11, 170);
      const fl = deriva(T * 0.8, i) * 8;
      c.w.style.transform = `translateY(${(fl + (1 - m) * 140).toFixed(1)}px) perspective(1200px) rotateX(${((1 - m) * 50).toFixed(2)}deg) rotateY(${(i - 1) * -10}deg) scale(${mix(0.6, 1, m).toFixed(4)})`;
      c.w.style.opacity = clamp(m * 2);
      c.p.reflexo(prog(T, em, em + 0.8));
      c.ic.paralaxe(deriva(T, i) * 4, 3);
      const b = clarao(T, em, 0.6);
      c.brilho.style.boxShadow = b > 0 ? `0 0 ${60 * b}px rgba(255,82,26,${0.45 * b})` : 'none';
    });
    proposta.set(T, PROPOSTA);
  };
}
