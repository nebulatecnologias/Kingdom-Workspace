// Cenas 5 a 10: 05 Serviços, 06 Tecnologia, 07 Em números, a chamada, a colagem e o logótipo final.
// Números só os publicados no site (kingdom-company/index.html, «Em números»).

/* ================================================================== 5 · serviços (22 a 27 s, claro) */
// Grelha de cartões: o escuro com a ideia, dois números e o cartão largo do Sales Performance.
function cenaServicos(palco) {
  const ini = CORTES.servicos, fim = CORTES.tecnologia;
  const { root, ativa } = cena(palco, ini, fim, { saida: 'corte' });
  const rot = etiqueta(root, { texto: '05  /  Serviços', x: 120, y: 124, cor: TINTA_CLARA });

  const D = cartao(root, { x: 120, y: 190, w: 628, h: 780, tema: 'escuro', raio: 22 });
  el('div', { position: 'absolute', left: '-20%', right: '-20%', bottom: '-30%', height: '80%', background: 'radial-gradient(closest-side, rgba(91,82,201,0.45), rgba(255,82,26,0.08) 60%, transparent)' }, D);
  const dTit = texto(D, { texto: 'Soluções\nintegradas[.]', tamanho: 60, x: 44, y: 44, largura: 560, entrelinha: 1.05 });
  const dSub = el('div', { position: 'absolute', left: '44px', top: '200px', width: '470px', fontFamily: LETRA, fontWeight: 300, fontSize: '23px', lineHeight: 1.4, color: 'rgba(255,255,255,0.62)' }, D);
  dSub.textContent = 'O plano, os documentos, a comunicação e a tecnologia da sua empresa a falar a mesma língua.';

  const N1 = cartao(root, { x: 772, y: 190, w: 500, h: 376, raio: 22 });
  const c1 = contador(N1, { valor: 4, x: 40, y: 40, tamanho: 104, cor: COR.tinta, largura: 400 });
  const l1 = el('div', { position: 'absolute', left: '40px', top: '172px', fontFamily: LETRA, fontWeight: 300, fontSize: '26px', color: COR.tinta }, N1);
  l1.textContent = 'Áreas de serviço';
  const N2 = cartao(root, { x: 1298, y: 190, w: 500, h: 376, raio: 22 });
  const c2 = contador(N2, { valor: 5, prefixo: '+', x: 40, y: 40, tamanho: 104, cor: COR.tinta, largura: 400 });
  const l2 = el('div', { position: 'absolute', left: '40px', top: '172px', fontFamily: LETRA, fontWeight: 300, fontSize: '26px', color: COR.tinta }, N2);
  l2.textContent = 'Certificações internacionais';

  const L = cartao(root, { x: 772, y: 592, w: 1026, h: 378, tema: 'lilas', raio: 22 });
  const lTit = el('div', { position: 'absolute', left: '40px', bottom: '84px', fontFamily: LETRA, fontWeight: 300, fontSize: '42px', letterSpacing: '-0.025em', color: COR.tinta, whiteSpace: 'nowrap' }, L);
  lTit.textContent = 'Kingdom Sales Performance';
  const lSub = el('div', { position: 'absolute', left: '40px', bottom: '44px', fontFamily: LETRA, fontWeight: 300, fontSize: '22px', color: 'rgba(28,26,48,0.6)' }, L);
  lSub.textContent = 'Processo, sistema e equipa de vendas';
  const ICS = ['documento', 'grafico', 'pessoas', 'check'];
  const quadros = ICS.map((ic, k) => {
    const q = caixa(L, 1026 - 40 - 4 * 70 - 3 * 14 + k * 84, 378 - 40 - 70, 70, 70, {
      borderRadius: '16px', background: k === 3 ? COR.laranja : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: k === 3 ? '0 12px 28px rgba(255,82,26,0.35)' : '0 8px 20px rgba(43,40,80,0.08)',
    });
    iconeLinha(q, { nome: ic, tamanho: 28, cor: k === 3 ? '#fff' : COR.indigo, espessura: k === 3 ? 2.4 : 1.7 });
    return q;
  });

  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.3);
    // o cartão escuro cresce do centro, como na referência
    const m = mola(T, ini, 18, 120);
    D.style.transform = `translate(${((1 - m) * 300).toFixed(1)}px, ${((1 - m) * -40).toFixed(1)}px) scale(${mix(0.55, 1, m).toFixed(4)})`;
    D.style.opacity = clamp(m * 2);
    desfocar(D, (1 - clamp(m)) * 16);
    dTit.set(T, ini + 0.4);
    dSub.style.opacity = entra(T, ini + 0.9, 0.6);
    surgir(N1, entra(T, batida(46), 0.6), 40); c1.set(T, batida(46) + 0.1, 0.8);
    surgir(N2, entra(T, batida(47), 0.6), 40); c2.set(T, batida(47) + 0.1, 0.9);
    surgir(L, entra(T, batida(48), 0.6), 40);
    quadros.forEach((q, k) => {
      const em = batida(49) + k * 0.25;
      const p = ease.outBack(prog(T, em, em + 0.4), 2);
      q.style.transform = `scale(${clamp(p, 0, 1.2).toFixed(4)})`;
      q.style.opacity = clamp(prog(T, em, em + 0.15));
    });
  };
}

/* ================================================================== 6 · tecnologia (27 a 31 s) */
// Um ecrã de gestão: as barras crescem, a última a laranja, e chega uma sugestão para aceitar.
function cenaTecnologia(palco) {
  const ini = CORTES.tecnologia, fim = CORTES.numeros;
  const { root, ativa } = cena(palco, ini, fim, { saida: 'corte' });
  const rot = etiqueta(root, { texto: '06  /  Tecnologia', y: 88, largura: 1920, alinhamento: 'center' });
  const titulo = texto(root, { texto: 'Os números da empresa num só lugar[.]', tamanho: 52, alinhamento: 'center', y: 122 });
  const AX = 400, AY = 240, AW = 1120, AH = 720;
  const app = cartao(root, { x: AX, y: AY, w: AW, h: AH, tema: 'escuro', raio: 22 });
  app.style.background = '#0F0D1C';
  [0, 1, 2].forEach((k) => caixa(app, 24 + k * 18, 22, 10, 10, { borderRadius: '50%', background: 'rgba(255,255,255,0.14)' }));
  caixa(app, 220, 54, 1, AH - 54, { background: 'rgba(255,255,255,0.06)' });
  logotipo(app, { largura: 28, partes: 'simbolo', x: 28, y: 78 });
  [140, 104, 124, 92].forEach((w, k) => caixa(app, 28, 140 + k * 42, k === 0 ? 92 : w, 8, { borderRadius: '4px', background: k === 0 ? COR.laranja : 'rgba(255,255,255,0.12)' }));
  const ola = el('div', { position: 'absolute', left: '260px', top: '74px', fontFamily: LETRA, fontWeight: 300, fontSize: '34px', color: '#fff', letterSpacing: '-0.02em' }, app);
  ola.textContent = 'Bom dia';
  const resumo = el('div', { position: 'absolute', left: '260px', top: '124px', fontFamily: MONO, fontSize: '14px', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }, app);
  resumo.textContent = 'Resumo da semana';
  const mini = [['Concluído', 'Relatório semanal enviado', COR.laranja], ['Em revisão', 'Proposta comercial', 'rgba(255,255,255,0.45)']].map(([r, t, c], k) => {
    const m = caixa(app, 260 + k * 400, 176, 380, 130, { borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' });
    const a = el('div', { position: 'absolute', left: '22px', top: '22px', fontFamily: MONO, fontSize: '12px', letterSpacing: '0.08em', color: c, textTransform: 'uppercase' }, m);
    a.textContent = r;
    const b = el('div', { position: 'absolute', left: '22px', top: '56px', fontFamily: LETRA, fontWeight: 300, fontSize: '22px', color: '#fff' }, m);
    b.textContent = t;
    return m;
  });
  const ALTURAS = [110, 150, 128, 186, 162, 204, 300];
  const barras = ALTURAS.map((h, k) => caixa(app, 260 + k * 118, 660 - h, 96, h, {
    borderRadius: '8px 8px 4px 4px', background: k === 6 ? COR.laranja : 'rgba(255,255,255,0.08)', transformOrigin: '50% 100%',
    boxShadow: k === 6 ? '0 0 40px rgba(255,82,26,0.35)' : 'none',
  }));
  const pop = caixa(root, AX + AW - 300, AY + 330, 380, 186, { borderRadius: '16px', background: '#fff', boxShadow: '0 30px 60px rgba(0,0,0,0.45)' });
  const pr = el('div', { position: 'absolute', left: '24px', top: '22px', fontFamily: MONO, fontSize: '12px', letterSpacing: '0.08em', color: COR.cinza }, pop);
  pr.textContent = 'SUGESTÃO';
  const pt = el('div', { position: 'absolute', left: '24px', top: '48px', width: '330px', fontFamily: LETRA, fontWeight: 300, fontSize: '21px', lineHeight: 1.3, color: COR.tinta }, pop);
  pt.textContent = 'Marcar a reunião de acompanhamento para quinta às 15h?';
  const aceitar = caixa(pop, 24, 128, 108, 38, { borderRadius: '19px', background: COR.laranja, color: '#fff', fontFamily: LETRA, fontWeight: 500, fontSize: '17px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  aceitar.textContent = 'Aceitar';
  const depois = caixa(pop, 144, 128, 100, 38, { borderRadius: '19px', background: COR.realce, color: COR.indigo, fontFamily: LETRA, fontWeight: 400, fontSize: '17px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  depois.textContent = 'Depois';
  const POP = batida(59), ACEITA = batida(61);

  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.1);
    titulo.set(T, ini + 0.2);
    const pa = entra(T, ini + 0.3, 0.9);
    app.style.opacity = clamp(pa * 1.4);
    app.style.transform = `translateY(${((1 - pa) * 60).toFixed(1)}px) scale(${mix(0.95, 1, ease.outCubic(prog(T, ini, fim))).toFixed(4)})`;
    mini.forEach((m, k) => surgir(m, entra(T, ini + 0.7 + k * 0.15, 0.5), 16));
    barras.forEach((b, k) => {
      const em = k === 6 ? batida(57) : ini + 0.9 + k * 0.08;
      const p = k === 6 ? ease.outBack(prog(T, em, em + 0.5), 1.6) : ease.outCubic(prog(T, em, em + 0.6));
      b.style.transform = `scaleY(${clamp(p, 0, 1.2).toFixed(4)})`;
    });
    const m = mola(T, POP, 14, 170);
    mostrar(pop, T >= POP);
    pop.style.transform = `translateY(${((1 - m) * 30).toFixed(1)}px) scale(${mix(0.9, 1, m).toFixed(4)})`;
    pop.style.opacity = clamp(m * 2);
    const press = Math.sin(Math.PI * prog(T, ACEITA - 0.05, ACEITA + 0.2));
    aceitar.style.transform = `scale(${(1 - press * 0.12).toFixed(4)})`;
    const c = clarao(T, ACEITA, 0.5);
    aceitar.style.boxShadow = `0 0 ${(40 * c).toFixed(0)}px rgba(255,82,26,${(0.7 * c).toFixed(3)})`;
  };
}

/* ================================================================== 7 · em números (31 a 35 s) */
function cenaNumeros(palco) {
  const ini = CORTES.numeros, fim = CORTES.chamada;
  const { root, ativa } = cena(palco, ini, fim, { duracaoSaida: 0.3 });
  const rot = etiqueta(root, { texto: '07  /  Em números', x: 120, y: 120 });
  const grupo = camada(root, { transformOrigin: '50% 50%' });
  const DADOS = [[50, '+', '', 'negócios atendidos'], [6, '+', '', 'anos de mercado'], [13, '+', ' mil', 'alunos formados em programas online']];
  const itens = DADOS.map(([v, pre, suf, rotulo], k) => {
    const x = 120 + k * 580;
    const c = contador(grupo, { valor: v, prefixo: pre, sufixo: suf, x, y: 420, tamanho: 136, largura: 560 });
    c.root.lastChild.style.color = '#fff';
    c.root.lastChild.style.fontWeight = 300;
    const fio = caixa(grupo, x, 600, 480, 1, { background: 'rgba(255,255,255,0.12)', transformOrigin: '0 0' });
    const l = el('div', { position: 'absolute', left: `${x}px`, top: '624px', fontFamily: LETRA, fontWeight: 300, fontSize: '26px', color: 'rgba(255,255,255,0.62)', whiteSpace: 'nowrap' }, grupo);
    l.textContent = rotulo;
    return { c, fio, l };
  });
  return (T) => {
    if (!ativa(T)) return;
    rot.set(T, ini + 0.1);
    itens.forEach((o, k) => {
      const em = batida(62 + k) + 0.05;
      o.c.set(T, em, 1.1);
      o.fio.style.transform = `scaleX(${ease.outCubic(prog(T, em + 0.1, em + 0.8)).toFixed(4)})`;
      surgir(o.l, entra(T, em + 0.25, 0.6), 14);
    });
    const encolhe = ease.inOutCubic(prog(T, batida(68), fim));
    grupo.style.transform = `scale(${mix(1, 0.88, encolhe).toFixed(4)})`;
  };
}

/* ================================================================== 8 · chamada (35 a 40 s) */
function cenaChamada(palco) {
  const ini = CORTES.chamada, fim = CORTES.colagem;
  const { root, ativa } = cena(palco, ini, fim, { duracaoSaida: 0.4 });
  const simbolo = logotipo(root, { largura: 64, partes: 'simbolo', x: 928, y: 300 });
  const frase = texto(root, { texto: 'Vamos construir o [futuro] do seu negócio[.]', tamanho: 72, alinhamento: 'center', y: 420, stagger: 0.06 });
  const LB = 300;
  const fila = caixa(root, 0, 580, 1920, 72, { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '36px' });
  const botao = el('div', { position: 'relative', width: `${LB}px`, height: '72px', borderRadius: '36px', background: COR.laranja, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', fontFamily: LETRA, fontWeight: 500, fontSize: '25px', color: '#fff', boxShadow: '0 18px 40px rgba(255,82,26,0.35)', flex: 'none' }, fila);
  botao.appendChild(document.createTextNode('Pedir cotação'));
  iconeLinha(botao, { nome: 'seta', tamanho: 24, cor: '#fff', espessura: 2.2 });
  const site = el('div', { fontFamily: MONO, fontSize: '19px', letterSpacing: '0.02em', color: 'rgba(255,255,255,0.7)', borderBottom: '1px solid rgba(255,255,255,0.35)', paddingBottom: '4px', whiteSpace: 'nowrap' }, fila);
  site.textContent = MARCA.website;
  const contactos = etiqueta(root, { texto: `${MARCA.telefones[0]}   ·   ${MARCA.telefones[1]}   ·   ${MARCA.email}`, y: 960, largura: 1920, alinhamento: 'center', maiusculas: false, cor: 'rgba(255,255,255,0.45)' });
  return (T) => {
    if (!ativa(T)) return;
    surgir(simbolo, entra(T, ini, 0.6), 16);
    frase.set(T, ini + 0.2);
    const m = mola(T, batida(73), 13, 170);
    botao.style.transform = `scale(${mix(0.7, 1, m).toFixed(4)})`;
    botao.style.opacity = clamp(m * 2);
    const c = clarao(T, batida(75), 0.6);
    botao.style.boxShadow = `0 18px 40px rgba(255,82,26,0.35), 0 0 ${(80 * c).toFixed(0)}px rgba(255,82,26,${(0.6 * c).toFixed(3)})`;
    surgir(site, entra(T, batida(74), 0.6), 12);
    contactos.set(T, batida(75), 0.9);
  };
}
