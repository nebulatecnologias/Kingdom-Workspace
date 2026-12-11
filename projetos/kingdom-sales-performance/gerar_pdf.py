"""Proposta de serviço Kingdom Sales Performance (plano Standard): proposta, metodologia, entregáveis e prazo.

Sem preços nem condições de pagamento: este documento serve para o cliente perceber o serviço e decidir avançar.
Fonte: Claude Doc «Campanhas de Vendas Kingdom · Pacotes», aba Sales Performance Standard.
Identidade: manual de marca v2 da Kingdom Company sobre o papel timbrado oficial. Google Sans. Português de Portugal.

Uso: python3 gerar_pdf.py && node ../o-despertar/relatorio/imprimir_pdf.js "$PWD/Kingdom-Sales-Performance.pdf" servico.html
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
CONTACTOS = "+258 87 664 1836 &nbsp;·&nbsp; +258 85 1800 920<br>contact@kingdomcompany.co.za<br>www.kingdomcompany.co.za"


def e(s):
    return html.escape(str(s))


# ---------------------------------------------------------------- conteúdo
RESULTADOS = [
    ("Um processo de vendas claro", "com metas realistas, calendário e preços definidos antes da primeira chamada."),
    ("Um sistema que mede tudo", "um CRM com cada contacto registado e um dashboard que mostra as vendas em tempo real."),
    ("Uma equipa a vender por si", "vendedoras treinadas na sua oferta, a ligar e a fazer follow-up todos os dias."),
    ("Decisões com base em números", "indicadores analisados todos os dias e um relatório de melhorias em cada semana."),
]

PILARES = [
    ("01", "Processo de vendas", "Diagnóstico e estruturação do processo de vendas.",
     ["Diagnóstico do processo", "Consultoria de melhorias", "Estratégia de pricing"]),
    ("02", "Sistema de Vendas", "Um sistema para registar e medir cada contacto.",
     ["CRM de vendas em Excel", "Dashboard ao vivo", "Relatório semanal de inteligência comercial"]),
    ("03", "Equipa comercial", "Uma equipa a converter a base em vendas pagas.",
     ["Equipa de vendas", "Guiões e objeções", "Abordagem por WhatsApp", "Chamadas e follow-up"]),
    ("04", "Inteligência comercial", "Os números lidos todos os dias para melhorar.",
     ["Consolidação diária de indicadores", "Análise dos indicadores", "Relatório semanal de melhorias"]),
]

FASES = [  # nome, quando, o que acontece
    ("Arranque", "Antes de começar",
     "Conversa para conhecer a oferta, a meta, os contactos disponíveis e a data. Confirmamos que a campanha tem condições para resultar e assinamos o acordo."),
    ("Preparação", "1 semana",
     "Diagnóstico do processo de vendas, metas e calendário, estratégia de preços e cupões. Montamos o CRM e o dashboard e fazemos uma compra de teste."),
    ("Lançamento", "Semana 1",
     "Treinamos a equipa na oferta, nos guiões e nas objeções. Começam as mensagens por WhatsApp e as primeiras chamadas aos contactos prioritários."),
    ("Execução", "Ao longo da campanha",
     "Ciclos semanais: chamadas e follow-up todos os dias, cada contacto registado no CRM, análise diária dos números e ajustes à abordagem no fim de cada semana."),
    ("Fecho", "Última semana",
     "Últimos prazos da oferta e follow-up a todos os que disseram que iam comprar e ainda não pagaram."),
    ("Encerramento", "Até 5 dias úteis depois",
     "Entrega dos últimos relatórios e reunião de balanço, com as lições para a campanha seguinte."),
]

CRONOGRAMA = [  # linha, colunas ativas (0=preparação, 1=semana 1, 2=ciclos, 3=última semana, 4=encerramento)
    ("Processo de vendas", {0}),
    ("Sistema de Vendas", {0, 1, 2, 3, 4}),
    ("Equipa comercial", {1, 2, 3}),
    ("Inteligência comercial", {1, 2, 3, 4}),
]
COLUNAS = ["Preparação", "Semana 1", "Ciclos semanais", "Última semana", "Encerramento"]

ENTREGAVEIS = [  # pilar, [(entregável, o que é, quando)]
    ("Processo de vendas", [
        ("Diagnóstico do processo de vendas", "Mapa do processo atual: de onde vêm os contactos, por que canais se vende e onde se perdem vendas.", "Preparação"),
        ("Consultoria de melhorias", "Metas realistas, projeção de vendas (quantos contactos para cada venda) e calendário da campanha.", "Preparação"),
        ("Estratégia de pricing", "Apoio na definição de preços, pacotes e cupões de desconto, com datas de início e de fim.", "Preparação"),
    ]),
    ("Sistema de Vendas", [
        ("CRM de vendas em Excel", "Uma linha por contacto: estado, responsável, canal, follow-up e dados da compra.", "Preparação"),
        ("Dashboard ao vivo", "Página com vendas, funil, calendário, equipa e lista de clientes, atualizada em tempo real.", "Da preparação ao fim"),
        ("Relatório de inteligência comercial", "Ficheiro clicável com os principais resultados da semana e as ações sugeridas para a seguinte.", "Todas as semanas"),
    ]),
    ("Equipa comercial", [
        ("Equipa de vendas", "2 vendedoras treinadas na oferta e nos guiões, coordenadas pela Kingdom.", "Toda a campanha"),
        ("Guiões e objeções", "Guião de chamada, guião de mensagens e respostas às objeções mais comuns.", "Semana 1"),
        ("Abordagem por WhatsApp", "Mensagens aos contactos de menor prioridade, com o link de compra.", "Semana 1"),
        ("Chamadas e follow-up", "Chamadas de venda aos contactos qualificados e follow-up no próprio dia.", "Toda a campanha"),
    ]),
    ("Inteligência comercial", [
        ("Consolidação diária de indicadores", "Contactos, atendimento, interessados, vendas e receita, fechados no fim de cada dia.", "Todos os dias úteis"),
        ("Análise dos indicadores", "O que funcionou, o que travou e o plano de ação para o dia seguinte.", "Todos os dias úteis"),
        ("Relatório semanal de melhorias", "Melhorias ao processo de vendas, apresentadas numa reunião de 30 minutos.", "Todas as semanas"),
    ]),
]

PRECISAMOS = [
    ("Contactos", "de pessoas que aceitaram ser contactadas, ou os leads dos seus anúncios."),
    ("Link de pagamento", "a funcionar (M-Pesa ou e-Mola), testado antes da primeira chamada."),
    ("Preços e cupões", "aprovados, com datas de início e de fim."),
    ("Material da oferta", "cartaz, descrição, benefícios e respostas às perguntas frequentes."),
    ("Um ponto focal", "que decida e responda em 24 horas."),
]

COMPROMISSOS = [
    ("50 a 75 contactos", "por vendedora, por dia útil"),
    ("Follow-up em 24 horas", "a quem diz que vai comprar, de preferência no próprio dia"),
    ("Números até às 20h", "indicadores do dia consolidados e analisados"),
    ("Reunião semanal", "30 minutos com os resultados e as melhorias"),
]

PASSOS = [
    ("Conversa de arranque", "30 minutos para conhecermos a sua oferta, a meta e a data."),
    ("Confirmação", "Validamos as condições da campanha e formalizamos o acordo."),
    ("Preparação", "Uma semana para montar tudo; na semana seguinte, a equipa já está a vender."),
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
.sec { margin-top: 5.5mm; }

.factos { margin-top: 5mm; display: grid; grid-template-columns: repeat(3, 1fr); border-top: .3mm solid var(--tinta); border-bottom: .25mm solid var(--linha); }
.factos div { padding: 2.6mm 3mm 2.6mm 0; }
.factos div + div { padding-left: 4mm; border-left: .25mm solid var(--linha); }
.factos b { display: block; font-size: 17pt; font-weight: 500; letter-spacing: -.02em; color: var(--indigo); line-height: 1; }
.factos span { display: block; margin-top: 1.4mm; font-size: 8.4pt; color: var(--cinza); }

.res { margin-top: 3mm; display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 6mm; }
.res div { padding-left: 5mm; position: relative; font-size: 8.8pt; line-height: 1.45; color: var(--texto); }
.res div::before { content: ""; position: absolute; left: 0; top: 1.5mm; width: 2mm; height: 2mm; border-radius: 50%; background: var(--laranja); }
.res b { display: block; font-weight: 500; color: var(--tinta); font-size: 9.6pt; }

.pilares { margin-top: 3.5mm; display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
.pilar { border: .25mm solid var(--linha); border-radius: 2.4mm; padding: 2.8mm 4.5mm 2.6mm; background: rgba(255,255,255,.9); }
.pilar .n { font-size: 8pt; font-weight: 500; color: var(--laranja-texto); letter-spacing: .08em; }
.pilar h3 { margin-top: 1mm; font-size: 11.5pt; font-weight: 500; color: var(--indigo); letter-spacing: -.01em; }
.pilar p { margin-top: 1.2mm; font-size: 8.6pt; line-height: 1.45; color: var(--cinza); }
.pilar ul { margin-top: 2mm; list-style: none; border-top: .25mm solid var(--linha); padding-top: 1.6mm; }
.pilar li { font-size: 8.8pt; line-height: 1.35; padding: .7mm 0 .7mm 4mm; position: relative; color: var(--texto); }
.pilar li::before { content: ""; position: absolute; left: 0; top: 2.3mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--laranja); }

.fases { margin-top: 3.5mm; }
.fase { display: grid; grid-template-columns: 9mm 38mm 1fr; gap: 0 3mm; padding: 2.6mm 0; border-top: .25mm solid var(--linha); }
.fase:first-child { border-top: .3mm solid var(--tinta); }
.fase .n { font-size: 9pt; font-weight: 500; color: var(--laranja-texto); }
.fase b { display: block; font-size: 10.4pt; font-weight: 500; color: var(--indigo); }
.fase small { display: block; margin-top: .6mm; font-size: 7.8pt; letter-spacing: .06em; text-transform: uppercase; color: var(--cinza); }
.fase p { font-size: 8.9pt; line-height: 1.48; color: var(--texto); }

.prazo { margin-top: 3.5mm; display: flex; gap: 6mm; align-items: stretch; }
.prazo .total { flex: 0 0 56mm; background: var(--indigo); color: #fff; border-radius: 2.4mm; padding: 4.4mm 5mm; }
.prazo .total small { display: block; font-size: 7.8pt; color: #D8D5E8; letter-spacing: .04em; }
.prazo .total b { display: block; margin-top: 1.4mm; font-size: 15pt; font-weight: 500; letter-spacing: -.03em; line-height: 1; white-space: nowrap; }
.prazo .total span { display: block; margin-top: 2mm; font-size: 8.2pt; line-height: 1.45; color: #D8D5E8; }
.gantt { flex: 1; table-layout: fixed; border-collapse: separate; border-spacing: 1.2mm 1.6mm; font-size: 8.2pt; margin: -1.6mm -1.2mm; }
.gantt th { font-size: 6.9pt; font-weight: 500; letter-spacing: .1em; text-transform: uppercase; color: var(--cinza); text-align: center; padding-bottom: .4mm; }
.gantt td.r, .gantt th:first-child { width: 34mm; }
.gantt td.r { color: var(--tinta); font-weight: 500; white-space: nowrap; padding-right: 2mm; text-align: left; }
.gantt td.c { height: 5.2mm; border-radius: 1.2mm; background: #F1EFEA; }
.gantt td.c.on { background: var(--indigo); }
.gantt td.c.fim { background: #8D89B3; }
.nota { margin-top: 2.6mm; font-size: 8.2pt; color: var(--cinza); line-height: 1.45; }
.nota b { color: var(--tinta); font-weight: 500; }

.duas { margin-top: 6mm; display: grid; grid-template-columns: 1fr 1fr; gap: 7mm; }
.duas h2 { font-size: 12pt; }
.lista { margin-top: 2.4mm; list-style: none; }
.lista li { font-size: 9pt; line-height: 1.45; color: var(--texto); padding: 2mm 0; border-top: .25mm solid var(--linha); }
.lista li b { font-weight: 500; color: var(--tinta); }

table.ent { width: 100%; border-collapse: collapse; margin-top: 4mm; font-size: 8.6pt; }
.ent th { text-align: left; padding: 0 0 1.8mm; font-size: 6.9pt; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--cinza); border-bottom: .3mm solid var(--tinta); }
.ent td { padding: 1.7mm 3mm 1.7mm 0; border-bottom: .25mm solid var(--linha); vertical-align: top; color: var(--texto); line-height: 1.4; }
.ent td.p { width: 30mm; font-weight: 500; color: var(--indigo); }
.ent td.p small { display: block; font-size: 7.4pt; font-weight: 500; color: var(--laranja-texto); letter-spacing: .08em; }
.ent td.t { width: 44mm; font-weight: 500; color: var(--tinta); }
.ent td.q { width: 27mm; padding-right: 0; color: var(--cinza); }
.ent tr.grupo td { border-top: .3mm solid #CFCAD9; }
.ent tbody tr:first-child td { border-top: 0; }

.avancar { margin-top: 10mm; background: var(--indigo); color: #fff; border-radius: 2.6mm; padding: 5mm 6mm 5.4mm; }
.avancar h2 { color: #fff; font-size: 13pt; }
.avancar .sub { margin-top: 1mm; font-size: 8.8pt; color: #D8D5E8; }
.passos { margin-top: 3.6mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; }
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
  <div class="topo">{svg_logo(74)}</div><div class="marca-dir">Kingdom Sales Performance · {n_pag}/{PAGINAS}</div><div class="linha"></div>
  <div class="corpo">{conteudo}</div>
  <div class="rodape"><span><b>Kingdom Company</b><br>{MORADA}</span><span class="dir">{CONTACTOS}</span></div>
</div>"""


# ---------------------------------------------------------------- página 1: a proposta
resultados = "".join(f"<div><b>{e(t)}</b>{e(d)}</div>" for t, d in RESULTADOS)
pilares = "".join(
    f'<div class="pilar"><div class="n">PILAR {n}</div><h3>{e(t)}</h3><ul>'
    + "".join(f"<li>{e(i)}</li>" for i in itens) + "</ul></div>"
    for n, t, d, itens in PILARES)

p1 = f"""
<div class="kicker">Proposta de serviço · Campanhas de vendas</div>
<h1>Kingdom Sales Performance</h1>
<p class="lead">Tem uma oferta com data e meta: um evento, uma conferência, um curso ou um lançamento. Tem contactos para trabalhar,
numa base ou a chegar dos seus anúncios. O que falta é <b>uma equipa e um método para os transformar em vendas pagas</b>.
É isso que entregamos, numa campanha de 4 semanas a 6 meses, ajustada à sua oferta e com resultados que acompanha todos os dias.</p>
<div class="factos">
  <div><b>4 sem. a 6 meses</b><span>de campanha, conforme a meta e a data</span></div>
  <div><b>4 pilares</b><span>do processo de vendas ao pagamento</span></div>
  <div><b>13 entregáveis</b><span>concretos e com data marcada</span></div>
</div>
<div class="sec"><h2>O que ganha</h2><div class="res">{resultados}</div></div>
<div class="sec"><h2>Como está organizado</h2>
<p class="sub">O serviço assenta em 4 pilares que trabalham em conjunto.</p>
<div class="pilares">{pilares}</div></div>
"""

# ---------------------------------------------------------------- página 2: metodologia e prazo
fases = "".join(
    f'<div class="fase"><div class="n">0{k}</div><div><b>{e(t)}</b><small>{e(q)}</small></div><p>{e(d)}</p></div>'
    for k, (t, q, d) in enumerate(FASES, 1))
cab = "".join(f"<th>{c}</th>" for c in COLUNAS)
linhas_g = "".join(
    f'<tr><td class="r">{e(nome)}</td>'
    + "".join(f'<td class="c{" on" if i in ativas and i < 4 else (" fim" if i in ativas else "")}"></td>' for i in range(5))
    + "</tr>"
    for nome, ativas in CRONOGRAMA)
precisamos = "".join(f"<li><b>{e(t)}</b> {e(d)}</li>" for t, d in PRECISAMOS)
compromissos = "".join(f"<li><b>{e(t)}</b> {e(d)}</li>" for t, d in COMPROMISSOS)

p2 = f"""
<h2>Metodologia</h2>
<p class="sub">Seis fases, sempre pela mesma ordem. Nenhuma chamada sai antes de o processo, o sistema e o pagamento estarem prontos.</p>
<div class="fases">{fases}</div>
<div class="sec"><h2>Prazo de execução</h2>
<div class="prazo">
  <div class="total"><small>Duração da campanha</small><b>4 semanas a 6 meses</b><span>Mais 1 semana de preparação antes e até 5 dias úteis de encerramento depois. A duração é definida na conversa de arranque.</span></div>
  <table class="gantt"><colgroup><col style="width:34mm">{"".join("<col>" for _ in COLUNAS)}</colgroup><thead><tr><th></th>{cab}</tr></thead><tbody>{linhas_g}</tbody></table>
</div>
<p class="nota"><b>Quando começar:</b> pelo menos 4 semanas antes da data do evento ou do fim da oferta, para dar tempo à equipa de chegar a todos os contactos.</p></div>
"""

# ---------------------------------------------------------------- página 3: entregáveis e próximo passo
linhas = []
for i, (pilar, itens) in enumerate(ENTREGAVEIS, 1):
    for j, (t, d, q) in enumerate(itens):
        cel = f'<td class="p" rowspan="{len(itens)}"><small>PILAR 0{i}</small>{e(pilar)}</td>' if j == 0 else ""
        cls = ' class="grupo"' if j == 0 else ""
        linhas.append(f'<tr{cls}>{cel}<td class="t">{e(t)}</td><td>{e(d)}</td><td class="q">{e(q)}</td></tr>')
passos = "".join(f'<div><span class="n">Passo {k}</span><b>{e(t)}</b><span>{e(d)}</span></div>' for k, (t, d) in enumerate(PASSOS, 1))

p3 = f"""
<h2>Entregáveis</h2>
<p class="sub">O que recebe, pilar a pilar, e quando.</p>
<table class="ent">
  <thead><tr><th>Pilar</th><th>Entregável</th><th>O que é</th><th>Quando</th></tr></thead>
  <tbody>{''.join(linhas)}</tbody>
</table>
"""

p4 = f"""
<h2>Antes de começar</h2>
<p class="sub">Para que a campanha resulte, cada lado tem a sua parte.</p>
<div class="duas" style="margin-top:4mm">
  <div><h2>O que precisamos de si</h2><ul class="lista">{precisamos}</ul></div>
  <div><h2>O que garantimos</h2><ul class="lista">{compromissos}</ul></div>
</div>
<div class="avancar">
  <h2>Como avançar</h2>
  <p class="sub">Da primeira conversa à equipa a vender, em cerca de duas semanas.</p>
  <div class="passos">{passos}</div>
  <p class="contacto">Fale connosco: <span>+258 87 664 1836</span> &nbsp;·&nbsp; <span>contact@kingdomcompany.co.za</span></p>
</div>
"""

doc = f"""<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Kingdom Sales Performance · Proposta de serviço</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
{pagina(p1, 1)}
{pagina(p2, 2)}
{pagina(p3, 3)}
{pagina(p4, 4)}
</body></html>"""

(AQUI / "servico.html").write_text(doc, encoding="utf-8")
print("ok")
