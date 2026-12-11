"""Pacotes do Kingdom Sales Performance: Standard, Plus e 360.

Standard = os 4 pilares do serviço. Plus = Standard + gestão de tráfego pago. 360 = Plus + produção de conteúdo.
Fonte: Claude Doc «Campanhas de Vendas Kingdom · Pacotes» e a descrição do serviço (gerar_pdf.py).
Preços (mensais, a partir de): Standard 30.000 MT com 2 vendedoras fixas; Plus +15.000 MT (tráfego pago) = 45.000 MT;
360 +18.000 MT (conteúdo orgânico) = 63.000 MT. Cada vendedora adicional: 15% do valor de cada venda que fizer.

Uso: python3 gerar_pacotes.py && node ../o-despertar/relatorio/imprimir_pdf.js "$PWD/Kingdom-Sales-Performance-Pacotes.pdf" pacotes.html
"""
import html
import pathlib
import re

AQUI = pathlib.Path(__file__).resolve().parent
MARCA = AQUI / "marca"
PAGINAS = 4


def svg_logo(largura_mm):
    s = (MARCA / "kingdom-company-horizontal-indigo.svg").read_text(encoding="utf-8").strip()
    return re.sub(r'width="\d+" height="\d+"', f'width="{largura_mm}mm"', s, count=1)


GLOBO = (MARCA / "globo-path.txt").read_text(encoding="utf-8").strip()
MORADA = "Edifício Millennium Park, Av. Vladimir Lenine, n.º 174<br>Maputo 1106, Moçambique"
CONTACTOS = "+258 87 880 3178 &nbsp;·&nbsp; +258 85 187 7115<br>contact@kingdomcompany.co.za<br>www.kingdomcompany.co.za"


def e(s):
    return html.escape(str(s))


# ---------------------------------------------------------------- conteúdo
PACOTES = [  # nome, frase, para quem, pilares incluídos, n.º entregáveis, classe, preço mensal
    ("Standard", "Vendas com os contactos do cliente.",
     "Para quem já tem contactos para trabalhar: uma base própria ou leads que já chegam.",
     ["Consultoria comercial", "Sistema de Vendas", "Equipa comercial", "Inteligência comercial"], 13, "", "30.000"),
    ("Plus", "Standard + gestão de tráfego pago.",
     "Para quem precisa de gerar novos leads com anúncios, além de os converter em vendas.",
     ["Tudo o que inclui o Standard", "Gestão de tráfego pago"], 17, "plus", "45.000"),
    ("360", "Plus + produção de conteúdo orgânico.",
     "Para quem precisa de leads e também de conteúdo regular nas suas redes sociais.",
     ["Tudo o que inclui o Plus", "Produção de conteúdo orgânico"], 21, "p360", "63.000"),
]

PRECOS = [  # pacote, valor, como se compõe
    ("Standard", "30.000 MT", "Os 4 pilares, com a equipa fixa de 2 vendedoras."),
    ("Plus", "45.000 MT", "Standard (30.000 MT) + gestão de tráfego pago (15.000 MT)."),
    ("360", "63.000 MT", "Plus (45.000 MT) + produção de conteúdo orgânico (18.000 MT)."),
]

ESCOLHA = [
    ("Já tem uma base de contactos ou leads a chegar, e precisa de quem os converta em vendas.", "Standard"),
    ("Precisa de gerar leads com anúncios e de quem os converta em vendas.", "Plus"),
    ("Precisa de leads e de conteúdo orgânico nas redes, e de quem converta tudo em vendas.", "360"),
]

COMUM = [
    ("Duração:", "4 semanas a 6 meses, mais 1 semana de preparação."),
    ("Equipa comercial:", "2 vendedoras fixas, com 50 a 75 contactos cada por dia útil e follow-up no próprio dia."),
    ("Sistema de Vendas:", "CRM e dashboard ao vivo, com cada contacto e cada venda registados."),
    ("Acompanhamento:", "indicadores analisados todos os dias e reunião semanal de 30 minutos com o cliente."),
]

# pilar, [entregável], pacotes a partir dos quais está incluído (0=Standard, 1=Plus, 2=360)
MATRIZ = [
    ("Consultoria comercial", ["Diagnóstico do processo de vendas", "Consultoria de melhorias", "Estratégia de pricing"], 0),
    ("Sistema de Vendas", ["CRM de vendas em Excel", "Dashboard ao vivo", "Relatório semanal de inteligência comercial"], 0),
    ("Equipa comercial", ["Equipa de vendas", "Playbook de vendas", "Abordagem por WhatsApp", "Chamadas e follow-up"], 0),
    ("Inteligência comercial", ["Consolidação diária de indicadores", "Análise dos indicadores", "Relatório semanal de melhorias"], 0),
    ("Gestão de tráfego pago", ["Estratégia de anúncios", "Configuração das campanhas", "Gestão e otimização dos anúncios", "Relatório de tráfego pago"], 1),
    ("Produção de conteúdo orgânico", ["Plano de conteúdo", "Publicações para redes sociais", "Vídeos curtos", "Material da oferta"], 2),
]

EXTRAS = [  # pilar, pacotes, [(entregável, o que é, quando)]
    ("Gestão de tráfego pago", "Plus e 360", [
        ("Estratégia de anúncios", "Público, canais (Facebook e Instagram), orçamento diário e calendário dos anúncios.", "Preparação"),
        ("Configuração das campanhas", "Contas de anúncios, formulários de leads e WhatsApp ligados ao CRM: cada lead entra no CRM e recebe uma chamada.", "Preparação"),
        ("Gestão e otimização dos anúncios", "Acompanhamento diário dos anúncios e ajuste de públicos, orçamento e criativos.", "Toda a campanha"),
        ("Relatório de tráfego pago", "Alcance, leads, custo por lead e custo por venda, no relatório semanal.", "Todas as semanas"),
    ]),
    ("Produção de conteúdo orgânico", "360", [
        ("Plano de conteúdo", "Mensagens, formatos e calendário de publicações alinhados com a campanha.", "Preparação"),
        ("Publicações para redes sociais", "Imagens e textos publicados nas páginas do cliente, que sustentam a campanha.", "Todas as semanas"),
        ("Vídeos curtos", "Vídeos curtos (reels) sobre a oferta, para as páginas do cliente.", "Ao longo da campanha"),
        ("Material da oferta", "Cartaz, descrição, benefícios e respostas às perguntas frequentes, usados pela equipa e nos anúncios.", "Preparação"),
    ]),
]

PASSOS = [
    ("Reunião inicial", "Percebemos o tamanho do projeto, a oferta, a meta e as necessidades do cliente, e indicamos o pacote certo."),
    ("Proposta financeira", "Enviamos a proposta financeira do pacote escolhido, para aprovação do cliente."),
    ("Onboarding do cliente", "Recebemos os contactos, o material, os preços e os meios de pagamento, e definimos o ponto focal."),
    ("Início da implementação", "Começa a preparação. Na semana seguinte, a equipa está a vender."),
]

# ---------------------------------------------------------------- estilo
CSS = """
@page { size: A4; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
:root { --indigo:#2B2850; --tinta:#1C1A30; --texto:#2C2E4A; --cinza:#6A6682; --linha:#E8E4DC; --marfim:#FAF9F5;
  --laranja:#FF521A; --laranja-texto:#D63E12; --realce:#EFEDFB; }
body { font-family: 'Google Sans', 'Segoe UI', system-ui, sans-serif; color: var(--tinta); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pag { width: 210mm; height: 297mm; position: relative; overflow: hidden; background: #fff; page-break-after: always; }
.pag:last-child { page-break-after: auto; }
.globo { position: absolute; right: -48mm; bottom: -40mm; width: 150mm; height: 150mm; }
.globo path { fill: #F4F2ED; }
.topo { position: absolute; left: 20mm; top: 18mm; }
.marca-dir { position: absolute; right: 20mm; top: 22mm; font-size: 7.6pt; letter-spacing: .14em; text-transform: uppercase; color: var(--cinza); }
.linha { position: absolute; left: 20mm; top: 42mm; width: 14mm; height: 1.1mm; background: var(--laranja); border-radius: .6mm; }
.rodape { position: absolute; left: 20mm; right: 20mm; bottom: 14mm; display: flex; justify-content: space-between; align-items: flex-start;
  font-size: 7.6pt; line-height: 1.5; color: var(--cinza); border-top: .3mm solid var(--linha); padding-top: 3.4mm; white-space: nowrap; }
.rodape .dir { text-align: right; } .rodape b { color: var(--indigo); font-weight: 500; }
.corpo { position: absolute; left: 20mm; right: 20mm; top: 49mm; }

.kicker { font-size: 7.4pt; font-weight: 500; letter-spacing: .16em; text-transform: uppercase; color: var(--laranja-texto); }
h1 { margin-top: 2.4mm; font-size: 30pt; font-weight: 500; letter-spacing: -.035em; line-height: 1; color: var(--indigo); }
h2 { font-size: 15pt; font-weight: 500; letter-spacing: -.02em; color: var(--indigo); }
h2 + .sub { margin-top: 1.2mm; font-size: 9pt; color: var(--cinza); line-height: 1.45; }
.lead { margin-top: 4mm; font-size: 10.3pt; line-height: 1.5; color: var(--texto); }
.lead b { font-weight: 500; color: var(--tinta); }
.sec { margin-top: 5.2mm; }
.nota { margin-top: 2.6mm; font-size: 8.2pt; color: var(--cinza); line-height: 1.45; }
.nota b { color: var(--tinta); font-weight: 500; }

.pacotes { margin-top: 4.6mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
.pac { border: .25mm solid var(--linha); border-radius: 2.6mm; padding: 4.4mm 4.6mm 4.2mm; background: rgba(255,255,255,.92); display: flex; flex-direction: column; }
.pac.plus { background: var(--realce); border-color: #DCD8F2; }
.pac.p360 { background: var(--indigo); border-color: var(--indigo); color: #fff; }
.pac .tag { font-size: 7.2pt; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--laranja-texto); }
.pac.p360 .tag { color: var(--laranja); }
.pac h3 { margin-top: 1.4mm; font-size: 21pt; font-weight: 500; letter-spacing: -.03em; line-height: 1; color: var(--indigo); }
.pac.p360 h3 { color: #fff; }
.pac .frase { margin-top: 1.8mm; font-size: 9.2pt; font-weight: 500; color: var(--tinta); line-height: 1.35; }
.pac.p360 .frase { color: #fff; }
.pac .quem { margin-top: 1.8mm; font-size: 8.4pt; line-height: 1.45; color: var(--cinza); min-height: 13mm; }
.pac.p360 .quem { color: #D8D5E8; }
.pac ul { margin-top: 2.6mm; list-style: none; border-top: .25mm solid var(--linha); padding-top: 2mm; flex: 1; }
.pac.plus ul { border-color: #DCD8F2; } .pac.p360 ul { border-color: rgba(255,255,255,.22); }
.pac li { font-size: 8.8pt; line-height: 1.35; padding: .55mm 0 .55mm 4.2mm; position: relative; color: var(--texto); }
.pac.p360 li { color: #fff; }
.pac li::before { content: ""; position: absolute; left: 0; top: 2.05mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--laranja); }
.pac .conta { margin-top: 3mm; padding-top: 2.2mm; border-top: .25mm solid var(--linha); font-size: 8pt; color: var(--cinza); }
.pac .conta small { display: block; font-size: 7.2pt; letter-spacing: .1em; text-transform: uppercase; }
.pac .conta .v { display: block; margin: .4mm 0 .2mm; font-size: 15pt; font-weight: 500; letter-spacing: -.02em; color: var(--indigo); }
.pac.p360 .conta .v { color: #fff; }
.pac.plus .conta { border-color: #DCD8F2; }
.pac.p360 .conta { border-color: rgba(255,255,255,.22); color: #D8D5E8; }
.pac .conta b { font-weight: 500; color: var(--indigo); }
.pac.p360 .conta b { color: #fff; }

table.esc { width: 100%; border-collapse: collapse; margin-top: 3mm; font-size: 9pt; }
.esc td { padding: 2mm 0; border-top: .25mm solid var(--linha); color: var(--texto); line-height: 1.4; vertical-align: middle; }
.esc tr:first-child td { border-top: .3mm solid var(--tinta); }
.esc td.p { width: 30mm; text-align: right; font-weight: 500; color: var(--indigo); font-size: 10.4pt; }
.esc td.p span { color: var(--laranja-texto); margin-right: 2mm; font-size: 9pt; }
.esc.preco td.n { width: 38mm; font-weight: 500; color: var(--indigo); font-size: 10.4pt; }
.esc.preco td.v { width: 44mm; font-size: 13pt; font-weight: 500; color: var(--tinta); letter-spacing: -.01em; white-space: nowrap; }
.esc.preco td.v small { font-size: 8pt; font-weight: 400; color: var(--cinza); letter-spacing: 0; }
.esc.preco tr.adic td { border-top: .3mm solid #CFCAD9; background: #FBF4F0; }
.esc.preco tr.adic td.n { padding-left: 2mm; } .esc.preco tr.adic td:last-child { padding-right: 2mm; }
.esc.preco tr.adic td.v { color: var(--laranja-texto); }

.lista { margin-top: 3mm; list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 0 7mm; }
.lista li { font-size: 8.9pt; line-height: 1.45; color: var(--texto); padding: 1.7mm 0; border-top: .25mm solid var(--linha); }
.lista li b { font-weight: 500; color: var(--tinta); }

table.mat { width: 100%; border-collapse: collapse; margin-top: 4mm; font-size: 8.8pt; }
.mat th { padding: 0 0 2mm; font-size: 6.9pt; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--cinza); border-bottom: .3mm solid var(--tinta); text-align: left; }
.mat th.k { text-align: center; width: 21mm; font-size: 8.4pt; letter-spacing: .02em; text-transform: none; color: var(--indigo); }
.mat td { padding: 1.55mm 2mm 1.55mm 0; border-bottom: .25mm solid var(--linha); color: var(--texto); vertical-align: middle; }
.mat td.p { width: 38mm; font-weight: 500; color: var(--indigo); vertical-align: top; padding-top: 1.9mm; }
.mat td.p small { display: block; font-size: 7.2pt; font-weight: 500; color: var(--laranja-texto); letter-spacing: .08em; }
.mat td.k { text-align: center; padding-right: 0; }
.mat td.k.c360 { background: #F5F4FC; }
.mat tr.grupo td { border-top: .3mm solid #CFCAD9; }
.mat tbody tr:first-child td { border-top: 0; }
.sim { display: inline-block; width: 3.4mm; height: 3.4mm; vertical-align: middle; }
.nao { display: inline-block; width: 3mm; height: .3mm; background: #C9C5D6; vertical-align: middle; }
.mat tfoot td { border-bottom: 0; border-top: .3mm solid var(--tinta); padding-top: 2.2mm; font-weight: 500; color: var(--tinta); }
.mat tfoot td.k { color: var(--indigo); font-size: 10pt; }

table.ent { width: 100%; border-collapse: collapse; margin-top: 3.4mm; font-size: 8.6pt; }
.ent th { text-align: left; padding: 0 0 1.8mm; font-size: 6.9pt; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--cinza); border-bottom: .3mm solid var(--tinta); }
.ent td { padding: 1.5mm 3mm 1.5mm 0; border-bottom: .25mm solid var(--linha); vertical-align: top; color: var(--texto); line-height: 1.4; }
.ent td.t { width: 46mm; font-weight: 500; color: var(--tinta); }
.ent td.q { width: 30mm; padding-right: 0; color: var(--cinza); }
.extra-h { display: flex; align-items: baseline; gap: 3mm; }
.extra-h .em { font-size: 7.4pt; font-weight: 500; letter-spacing: .12em; text-transform: uppercase; color: var(--laranja-texto); }

.avancar { margin-top: 6mm; background: var(--indigo); color: #fff; border-radius: 2.6mm; padding: 5mm 6mm 5.4mm; }
.avancar h2 { color: #fff; font-size: 13pt; }
.avancar .sub { margin-top: 1mm; font-size: 8.8pt; color: #D8D5E8; }
.passos { margin-top: 3.6mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4.5mm; }
.passos div { border-top: .3mm solid rgba(255,255,255,.25); padding-top: 2.4mm; }
.passos .n { font-size: 7.4pt; font-weight: 500; letter-spacing: .12em; text-transform: uppercase; color: var(--laranja); }
.passos b { display: block; margin-top: .8mm; font-size: 10pt; font-weight: 500; }
.passos span { display: block; margin-top: .8mm; font-size: 8.3pt; line-height: 1.45; color: #D8D5E8; }
.contacto { margin-top: 4mm; font-size: 9pt; color: #fff; }
.contacto span { color: var(--laranja); font-weight: 500; }
"""


def pagina(conteudo, n_pag):
    return f"""<div class="pag">
  <svg class="globo" viewBox="0 0 480 480" aria-hidden="true"><path fill-rule="evenodd" d="{GLOBO}"/></svg>
  <div class="topo">{svg_logo(74)}</div><div class="marca-dir">Kingdom Sales Performance · Pacotes · {n_pag}/{PAGINAS}</div><div class="linha"></div>
  <div class="corpo">{conteudo}</div>
  <div class="rodape"><span><b>Kingdom Company</b><br>{MORADA}</span><span class="dir">{CONTACTOS}</span></div>
</div>"""


# ---------------------------------------------------------------- página 1: os três pacotes
cartoes = "".join(
    f'<div class="pac {cls}"><div class="tag">Pacote</div><h3>{e(nome)}</h3><p class="frase">{e(frase)}</p>'
    f'<p class="quem">{e(quem)}</p><ul>{"".join(f"<li>{e(i)}</li>" for i in itens)}</ul>'
    f'<div class="conta"><small>A partir de</small><span class="v">{preco} MT</span>por mês</div></div>'
    for nome, frase, quem, itens, n, cls, preco in PACOTES)
escolha = "".join(f'<tr><td>{e(s)}</td><td class="p"><span>→</span>{e(p)}</td></tr>' for s, p in ESCOLHA)
comum = "".join(f"<li><b>{e(t)}</b> {e(d)}</li>" for t, d in COMUM)

p1 = f"""
<div class="kicker">Pacotes do serviço</div>
<h1>Kingdom Sales Performance</h1>
<p class="lead">O <b>Kingdom Sales Performance</b> tem três pacotes. O <b>Standard</b> estrutura e mede o processo de vendas
e põe uma equipa comercial a vender. O <b>Plus</b> junta a gestão de tráfego pago. O <b>360</b> junta também a produção de conteúdo orgânico.</p>
<div class="pacotes">{cartoes}</div>
<div class="sec"><h2>Qual escolher</h2>
<table class="esc"><tbody>{escolha}</tbody></table></div>
<div class="sec"><h2>Comum aos três pacotes</h2>
<ul class="lista">{comum}</ul></div>
"""

# ---------------------------------------------------------------- página 2: o que inclui cada pacote
CERTO = ('<svg class="sim" viewBox="0 0 16 16" aria-label="incluído"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" '
         'stroke="#2B2850" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')
linhas = []
for i, (pilar, itens, desde) in enumerate(MATRIZ, 1):
    for j, item in enumerate(itens):
        cel = f'<td class="p" rowspan="{len(itens)}"><small>PILAR 0{i}</small>{e(pilar)}</td>' if j == 0 else ""
        marcas = "".join(
            f'<td class="k{" c360" if k == 2 else ""}">{CERTO if k >= desde else '<span class="nao"></span>'}</td>'
            for k in range(3))
        cls = ' class="grupo"' if j == 0 else ""
        linhas.append(f"<tr{cls}>{cel}<td>{e(item)}</td>{marcas}</tr>")
totais = "".join(f'<td class="k{" c360" if k == 2 else ""}">{n}</td>' for k, (_, _, _, _, n, _, _) in enumerate(PACOTES))

precos = "".join(f'<tr><td class="n">{e(n)}</td><td class="v">{e(v)} <small>/mês</small></td><td>{e(d)}</td></tr>' for n, v, d in PRECOS)

p2 = f"""
<h2>O que inclui cada pacote</h2>
<p class="sub">Cada pacote inclui tudo o que inclui o anterior.</p>
<table class="mat">
  <thead><tr><th>Pilar</th><th>Entregável</th><th class="k">Standard</th><th class="k">Plus</th><th class="k">360</th></tr></thead>
  <tbody>{''.join(linhas)}</tbody>
  <tfoot><tr><td colspan="2">Entregáveis incluídos</td>{totais}</tr></tfoot>
</table>
<p class="nota">A descrição completa dos 4 pilares do Standard está na descrição do serviço Kingdom Sales Performance.</p>
"""

# ---------------------------------------------------------------- página 3: tráfego pago e conteúdo; página 4: investimento e como avançar
blocos = []
for pilar, pacotes, itens in EXTRAS:
    rows = "".join(f'<tr><td class="t">{e(t)}</td><td>{e(d)}</td><td class="q">{e(q)}</td></tr>' for t, d, q in itens)
    blocos.append(f'<div class="sec"><div class="extra-h"><h2>{e(pilar)}</h2><span class="em">{e(pacotes)}</span></div>'
                  f'<table class="ent"><thead><tr><th>Entregável</th><th>O que é</th><th>Quando</th></tr></thead><tbody>{rows}</tbody></table></div>')
passos = "".join(f'<div><span class="n">Passo {k}</span><b>{e(t)}</b><span>{e(d)}</span></div>' for k, (t, d) in enumerate(PASSOS, 1))

p3 = f"""
{blocos[0].replace('<div class="sec">', '<div>', 1)}
{blocos[1]}
<p class="nota">As quantidades de publicações e de vídeos são definidas na proposta financeira.</p>
"""

p4 = f"""
<div><h2>Investimento</h2>
<p class="sub">Valores mensais, a partir de. Todos os projetos começam com a equipa fixa de 2 vendedoras.</p>
<table class="esc preco"><tbody>{precos}
<tr class="adic"><td class="n">Vendedora adicional</td><td class="v">15% <small>de cada venda</small></td><td>Acima das 2 vendedoras fixas, em qualquer pacote: 15% do valor de cada venda que a vendedora fizer.</td></tr>
</tbody></table>
<p class="nota">A verba dos anúncios do Plus e do 360 é paga pelo cliente diretamente às plataformas e não está incluída.
O valor final de cada projeto é confirmado na proposta financeira.</p></div>
<div class="avancar">
  <h2>Como avançar</h2>
  <p class="sub">Quatro passos até ao início da implementação.</p>
  <div class="passos">{passos}</div>
  <p class="contacto">Contacto: <span>+258 87 880 3178</span> &nbsp;ou&nbsp; <span>+258 85 187 7115</span> &nbsp;·&nbsp; <span>contact@kingdomcompany.co.za</span></p>
</div>
"""

doc = f"""<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Kingdom Sales Performance · Pacotes</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
{pagina(p1, 1)}
{pagina(p2, 2)}
{pagina(p3, 3)}
{pagina(p4, 4)}
</body></html>"""

(AQUI / "pacotes.html").write_text(doc, encoding="utf-8")
print("ok")
