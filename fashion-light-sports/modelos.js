// Os três formatos aprovados da Fashion Light Sports. Tela de 1080×1350, exportada a 2×.
const fs = require('fs'), path = require('path');
const url = f => 'file://' + path.join(__dirname, f);
const FUNDO = '#F5F5F5', WHATSAPP = '+258 879091190', PERFIL = '@fashionlightsports';
const SIMBOLO = fs.readFileSync(path.join(__dirname, 'logo/simbolo.svg'), 'utf8').match(/ d="([^"]+)"/)[1];

const css = `<!doctype html><meta charset="utf8"><style>
@font-face{font-family:LS;font-weight:900;src:url(${url('fontes/league-spartan-900.woff2')})}
@font-face{font-family:GF;font-weight:1 1000;src:url(${url('fontes/google-sans-flex.woff2')})}
@font-face{font-family:GS;font-weight:400 700;src:url(${url('fontes/google-sans.woff2')})}
@font-face{font-family:SG;font-weight:300 700;src:url(${url('fontes/space-grotesk.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:${FUNDO};color:#000}
.a{position:absolute}.c{left:0;right:0;text-align:center}.sh{position:absolute;border-radius:50%}</style>`;

const simbolo = largura => `<svg viewBox="150 50 4500 4700" style="width:${largura}px;display:block"><path fill-rule="evenodd" d="${SIMBOLO}"/></svg>`;
// cada sombra: [centro x, centro y, largura, altura, desfoque, opacidade]
const sombras = l => l.map(([x, y, w, h, b, o]) => `<div class=sh style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;filter:blur(${b}px);background:rgba(0,0,0,${o})"></div>`).join('');
const contactos = (topo, t) => `<div class="a c" style="top:${topo}px;display:flex;justify-content:center;align-items:center;gap:26px;font:600 ${t}px/1 GS;letter-spacing:-.03em;white-space:nowrap"><span><span style="font:340 ${t}px/1 GF;letter-spacing:-.045em;margin-right:12px">NOSSO WHATSAPP</span>${WHATSAPP}</span><span style="width:1.5px;height:${t + 1}px;background:#000"></span><span>${PERFIL}</span></div>`;

// Sapatilha de lado. Com "escuro": true (calçado preto) projecta uma sombra suave nas letras ou nos painéis, que acabam na altura "fim".
const lateral = (p, foto, x, base, fim) => {
  const est = `width:800px;left:${x}px;bottom:${1350 - base}px`, sombra = (b, o, dy) => `<img src="${foto('lado')}" class=a style="${est};filter:brightness(0) blur(${b}px);opacity:${o};transform:translateY(${dy}px)">`;
  return (p.escuro ? `<div class=a style="inset:0;-webkit-mask:linear-gradient(#000 ${fim - 90}px,transparent ${fim + 25}px)">${sombra(22, .5, -8)}${sombra(7, .5, -2)}</div>` : '') + `<img src="${foto('lado')}" class=a style="${est}">`;
};

// ---------- 1. Venda ----------
// Cada texto ocupa exactamente a caixa do flyer original: [texto, fonte, peso, x0, x1, linha de base, altura da maiúscula, cor]
exports.venda = (p, foto) => css + `<body><img class=a src="${foto('venda')}" style="left:0;top:0;width:1080px;height:1350px">
<svg class=a style="left:0;top:0" width=1080 height=1350 id=s><rect x=420 y=146 width=590 height=74 /><rect x=704 y=226 width=307 height=65 fill=#fff /></svg><script>
window.pronto=(async()=>{const S=document.getElementById('s'),c=document.createElement('canvas').getContext('2d');
for(const f of['600 20px GS','340 20px GF','700 20px SG'])await document.fonts.load(f,'ÇÃa1');
const [milhar,resto]=${JSON.stringify(p.preco)}.split('.');
const P=[[milhar,'SG',700,76,119,1209,81],['.','SG',700,126,148,1209,81],[resto,'SG',700,151,328,1209,81],['MZN','SG',700,355,449,1209,35]];
const R=[['PROMOÇÃO','GF',340,77,206,1261,17.6],['|','GF',340,216.5,218,1261,17.6],['ENTREGA IMEDIATA','GF',340,229,422,1261,17.6]];
if(milhar!='1'){c.font='700 1000px SG';const m1=c.measureText('1').actualBoundingBoxAscent,m=c.measureText(milhar),w=(m.actualBoundingBoxRight+m.actualBoundingBoxLeft)*81/m1*.951;P[0][4]=76+w;for(const r of P.slice(1)){r[3]+=w-43;r[4]+=w-43}}
if(/00/.test(resto)){P[2][4]+=20;P[3][3]+=20;P[3][4]+=20} // dois zeros seguidos precisam de mais largura
const etiqueta=${JSON.stringify(p.etiqueta || 'PROMOÇÃO')};let fim=422;
if(etiqueta!='PROMOÇÃO'){c.font='340 1000px GF';const k=17.6/c.measureText('H').actualBoundingBoxAscent,d=(c.measureText(etiqueta).width-c.measureText('PROMOÇÃO').width)*k;R[0][0]=etiqueta;R[0][4]+=d;for(const r of R.slice(1)){r[3]+=d;r[4]+=d}fim+=d}
const q=(P[3][4]-77)/(fim-77);for(const r of R){r[3]=77+(r[3]-77)*q;r[4]=77+(r[4]-77)*q;r[6]*=q;r[5]+=17.6*(q-1)} // a linha acaba onde acaba o MZN
const T=[['NOSSO WHATSAPP','GF',340,552,792,121,21.3],['${WHATSAPP}','GS',600,805,1011,121,21],
['PROMOÇÃO','GS',600,457,592,190,18,'#fff'],['|','GS',600,602.5,605.5,190,18,'#fff'],['DISPONÍVEL','GS',600,612,739,190,18,'#fff'],['-','GS',600,745,753,190,18,'#fff'],['ENTREGA IMEDIATA','GS',600,764,973,190,18,'#fff'],
[${JSON.stringify('TAMANHOS: ' + p.tamanhos)},'GS',600,743,969,266.5,18.3],...P,...R];
for(const[t,f,w,x0,x1,y,cap,cor]of T){const K=f=='SG'?'none':'auto';c.fontKerning=K;c.font=w+' 1000px '+f;
const fs=cap/(c.measureText(f=='SG'&&t!='MZN'?'1':'H').actualBoundingBoxAscent/1000);c.font=w+' '+fs+'px '+f;
const m=c.measureText(t),tinta=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,ls=t.length>1?(x1-x0-tinta)/(t.length-1):0;
const e=document.createElementNS('http://www.w3.org/2000/svg','text');e.textContent=t;e.setAttribute('x',x0+m.actualBoundingBoxLeft);e.setAttribute('y',y);
e.setAttribute('style','font:'+w+' '+fs+'px '+f+';font-kerning:'+K+';letter-spacing:'+ls+'px;fill:'+(cor||'#000'));
if(t===resto){const k=.951;e.setAttribute('transform','translate('+x0+' 0) scale('+k+' 1)');e.setAttribute('x',m.actualBoundingBoxLeft);e.style.letterSpacing=((x1-x0)/k-tinta)/2+'px'}S.append(e)}})()</script>`;

// ---------- 2. Exibição ----------
exports.exibicao = (p, foto) => {
  const linhas = ['SNKRS OF', 'THE WEEK'], margens = [[122, 972], [73, 1007]], topo = 256, alt = 196, esp = 13, ls = -.058, contorno = 5, base = 900.985;
  return css + `<body>
${linhas.map((t, i) => `<div class="a l" data-a="${margens[i][0]}" data-b="${margens[i][1]}" data-t="${topo + i * (alt + esp)}" style="left:0;top:0;transform-origin:0 0;white-space:nowrap;font:900 300px/1 LS;letter-spacing:${ls}em;word-spacing:-.1em;-webkit-text-stroke:${contorno}px #000">${t}</div>`).join('')}
<div class=a style="left:488px;top:100px">${simbolo(104)}</div>
${sombras([[550, 904, 735, 16, 9, .4], [550, 916, 800, 50, 26, .26], [550, 949, 880, 120, 48, .2]])}${lateral(p, foto, 150, base, 661)}
<div class="a c nome" style="top:977px;font:700 54px/54px GS;letter-spacing:-.03em;white-space:nowrap"><span>${p.nome}</span></div>
<div class="a c" style="top:1051px;font:400 31px/1 GS;letter-spacing:-.015em">${p.cores}</div>
${contactos(1222, 29)}<script>
// estica cada linha do título até às margens exactas; um nome comprido encolhe até à largura da sapatilha
window.pronto=(async()=>{await document.fonts.load('700 54px GS');const n=document.querySelector('.nome span'),larg=n.getBoundingClientRect().width;if(larg>800)n.parentNode.style.fontSize=54*800/larg+'px';await document.fonts.load('900 300px LS');const c=document.createElement('canvas').getContext('2d');c.font='900 300px LS';const cap=c.measureText('H').actualBoundingBoxAscent,st=${contorno / 2};
for(const e of document.querySelectorAll('.l')){const d=e.dataset,t=e.textContent,m0=c.measureText(t[0]),m1=c.measureText(t.at(-1)),r=document.createRange();r.selectNodeContents(e);const w=r.getBoundingClientRect().width;
const L=-m0.actualBoundingBoxLeft-st,R=w-(${ls})*300-m1.width+m1.actualBoundingBoxRight+st,sx=(d.b-d.a)/(R-L),sy=${alt}/(cap+2*st);
const s=document.createElement('span');s.style.cssText='display:inline-block;width:0;height:0';e.append(s);const b=s.getBoundingClientRect().bottom;s.remove();
e.style.transform='translate('+(d.a-L*sx)+'px,'+(+d.t+${alt}-(b+st)*sy)+'px) scale('+sx+','+sy+')'}})()</script>`;
};

// ---------- 3. Três ângulos ----------
exports.angulos = (p, foto) => {
  const W = 272, H = 590, base = 822.985;
  // x, y: centro do pormenor em fracção da foto recortada; zoom: largura total da foto a dividir pela largura vista
  const painel = (o, i) => `<div class=a style="left:${96 + i * 308}px;top:92px;width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(#C4C4C4,#E4E4E4)"><img src="${foto(o.foto)}" class=a style="width:${W * o.zoom}px;left:${W / 2}px;top:${H / 2}px;transform:translate(${-o.x * 100}%,${-o.y * 100}%)"><div class=a style="inset:0;background:linear-gradient(rgba(0,0,0,0) 45%,rgba(0,0,0,.34))"></div></div>`;
  return css + `<body>${p.paineis.map(painel).join('')}
${sombras([[540, 822, 735, 16, 9, .45], [540, 832, 800, 44, 24, .3], [540, 846, 860, 80, 44, .2]])}${lateral(p, foto, 140, base, 682)}
<div class=a style="left:94.5px;top:958px">${simbolo(112)}</div><div class=a style="left:233px;top:960px;width:2px;height:112px;background:#000"></div>
<div class=a style="left:263px;top:960px;width:721px;height:112px;display:flex;flex-direction:column;justify-content:space-between;padding:11px 0">${p.descricao.map(t => `<div class=jl style="font:600 20px/1 GS;letter-spacing:-.03em;word-spacing:-1.5px;text-align-last:justify;white-space:nowrap">${t}</div>`).join('')}</div>
${contactos(1224, 27)}<script>
window.pronto=document.fonts.load('600 20px GS').then(()=>{const a=[];for(const e of document.querySelectorAll('.jl')){e.style.textAlignLast='left';const r=document.createRange();r.selectNodeContents(e);const w=Math.round(r.getBoundingClientRect().width);e.style.textAlignLast='justify';
if(w>714)a.push('linha comprida demais ('+w+' de 714 px): '+e.textContent);else if(w<620)a.push('linha curta, vai abrir buracos ('+w+' px, ideal 650 a 714): '+e.textContent)}return a})</script>`;
};
