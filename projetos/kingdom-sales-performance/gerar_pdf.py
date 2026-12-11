"""Apresentação do serviço Kingdom Sales Performance (plano Standard) com a modalidade de pagamento.

Fonte: Claude Doc «Campanhas de Vendas Kingdom · Pacotes», aba Sales Performance Standard (11/12/2026).
Identidade: manual de marca v2 da Kingdom Company sobre o papel timbrado oficial (logótipo índigo,
traço laranja, globo claro, rodapé com os contactos oficiais). Google Sans.

Uso: python3 gerar_pdf.py && node ../o-despertar/relatorio/imprimir_pdf.js Kingdom-Sales-Performance.pdf servico.html
"""
import html
import pathlib
import re

AQUI = pathlib.Path(__file__).resolve().parent
MARCA = AQUI / "marca"


def svg_logo(largura_mm):
    s = (MARCA / "kingdom-company-horizontal-indigo.svg").read_text(encoding="utf-8").strip()
    return re.sub(r'width="\d+" height="\d+"', f'width="{largura_mm}mm"', s, count=1)


GLOBO = (MARCA / "globo-path.txt").read_text(encoding="utf-8").strip()
MORADA = "Edifício Millennium Park, Av. Vladimir Lenine, n.º 174<br>Maputo 1106, Moçambique"
CONTACTOS = "+258 87 664 1836 &nbsp;·&nbsp; +258 85 1800 920<br>contact@kingdomcompany.co.za<br>www.kingdomcompany.co.za"
NB = " "  # espaço fixo nos números (o fino desaparece no negrito)


def e(s):
    return html.escape(str(s))


# ---------------------------------------------------------------- conteúdo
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

ENTREGAVEIS = [  # pilar, entregável, o que é, quando
    ("Processo de vendas", [
        ("Diagnóstico do processo de vendas", "Mapeamento do processo atual: de onde vêm os contactos, por que canais se vende e onde se perdem vendas.", "Semana 0"),
        ("Consultoria de melhorias", "Metas realistas, projeção de vendas (quantos contactos para cada venda) e calendário da campanha.", "Semana 0"),
        ("Estratégia de pricing", "Apoio na definição de preços, pacotes e cupões de desconto, com as datas de início e de fim.", "Semana 0"),
    ]),
    ("Sistema de Vendas", [
        ("CRM de vendas em Excel", "Uma linha por contacto: estado, responsável, canal, follow-up e dados da compra. Guarda o histórico e alimenta o dashboard.", "Semana 0"),
        ("Dashboard ao vivo", "Página para o cliente com vendas, funil, calendário, equipa e lista de leads e clientes, em tempo real.", "Semana 0 ao fim"),
        ("Relatório de inteligência comercial", "Ficheiro HTML clicável com os principais insights da semana e sugestões de ações para o ciclo seguinte.", "Cada semana"),
    ]),
    ("Equipa comercial", [
        ("Equipa de vendas", "2 vendedoras treinadas no produto e nos guiões, com coordenação da Kingdom.", "Semanas 1 a 4"),
        ("Guiões e objeções", "Script de vendas com base na oferta, guião de abordagem por WhatsApp e respostas às objeções mais comuns.", "Semana 1"),
        ("Abordagem por WhatsApp", "Mensagens às faixas de menor prioridade da base, com o link de compra.", "Semana 1"),
        ("Chamadas e follow-up", "Ligações de vendas para leads qualificados e follow-up no próprio dia.", "Semanas 1 a 4"),
    ]),
    ("Inteligência comercial", [
        ("Consolidação diária de indicadores", "Contactos, atendimento, interessados, vendas e receita, consolidados no fim de cada dia.", "Cada dia útil"),
        ("Análise dos indicadores", "O que funcionou, o que travou e o plano de ação do dia seguinte.", "Cada dia útil"),
        ("Relatório semanal de melhorias", "Sugestões de melhorias no processo de vendas, apresentadas na reunião semanal de 30 minutos.", "Cada semana"),
    ]),
]

FASES = [
    ("Proposta", "Antes", "Conversa de qualificação, proposta e contrato. Pagamento de 50% do valor fixo."),
    ("Preparação", "Semana 0", "Diagnóstico, melhorias, pricing, CRM e dashboard. Compra de teste."),
    ("Lançamento", "Semana 1", "Treino da equipa, mensagens por WhatsApp e primeiras chamadas."),
    ("Execução", "Semanas 2 e 3", "Chamadas, follow-up e análise diária. Relatórios semanais."),
    ("Fecho", "Semana 4", "Fim dos cupões e último follow-up a quem ainda não pagou."),
    ("Encerramento", "+5 dias úteis", "Últimos relatórios, fatura da comissão e lições aprendidas."),
]

COMPONENTES = [  # componente, valor, como se cobra
    ("Valor fixo", f"40{NB}000 MT", "Por campanha de 4 semanas. 50% na assinatura do contrato e 50% no início da semana 3."),
    ("Comissão sobre as vendas", "10%", "Do valor arrecadado pela equipa, depois dos cupões. Faturada no encerramento, com base no dashboard."),
    ("Vendedora adicional", "15%", "Do valor que essa vendedora arrecadar. Opcional; faturada no encerramento, com o detalhe por vendedora."),
    ("Semana extra", f"10{NB}000 MT", "25% do valor fixo. Opcional; faturada antes de a semana extra começar."),
]

CALENDARIO = [
    ("Assinatura do contrato", f"20{NB}000 MT", "50% do valor fixo, antes de a campanha começar"),
    ("Início da semana 3", f"20{NB}000 MT", "Os outros 50% do valor fixo"),
    ("Encerramento", "10% das vendas", "Comissão sobre o valor arrecadado, com o relatório do dashboard"),
]

FORNECE = [
    ("Base de contactos", "com nome e telefone, de pessoas que aceitaram ser contactadas, ou o fluxo de leads dos anúncios ligado ao CRM."),
    ("Link de pagamento", "M-Pesa ou e-Mola, testado com uma compra real antes da primeira chamada."),
    ("Preços e cupões aprovados", "com as datas de início e de fim."),
    ("Material da oferta", "cartaz, descrição, benefícios de cada opção e respostas às perguntas frequentes."),
    ("Ponto focal", "com poder de decisão, disponível para responder em 24 horas."),
]

COMPROMISSOS = [
    ("Ritmo", "50 a 75 contactos por vendedora por dia útil"),
    ("Follow-up", "A quem diz que vai comprar, no próprio dia; nunca mais de 24 horas"),
    ("Registo", "Cada contacto no CRM no momento; o dashboard mostra-o em menos de 1 minuto"),
    ("Análise diária", "Indicadores consolidados e analisados até às 20h de cada dia útil"),
    ("Reunião semanal", "30 minutos, com o relatório de inteligência comercial e o de melhorias"),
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
h1 span { color: var(--laranja); }
h2 { font-size: 15pt; font-weight: 500; letter-spacing: -.02em; color: var(--indigo); }
h2 + .sub { margin-top: 1.2mm; font-size: 9pt; color: var(--cinza); line-height: 1.45; }
.lead { margin-top: 4mm; font-size: 10.4pt; line-height: 1.5; color: var(--texto); max-width: 158mm; }
.lead b { font-weight: 500; color: var(--tinta); }
.sec { margin-top: 6mm; }

.factos { margin-top: 5mm; display: grid; grid-template-columns: repeat(3, 1fr); border-top: .3mm solid var(--tinta); border-bottom: .25mm solid var(--linha); }
.factos div { padding: 3mm 3mm 3.2mm 0; }
.factos div + div { padding-left: 4mm; border-left: .25mm solid var(--linha); }
.factos b { display: block; font-size: 19pt; font-weight: 500; letter-spacing: -.02em; color: var(--indigo); line-height: 1; }
.factos span { display: block; margin-top: 1.4mm; font-size: 8.4pt; color: var(--cinza); }

.pilares { margin-top: 3.5mm; display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
.pilar { border: .25mm solid var(--linha); border-radius: 2.4mm; padding: 3.4mm 4.5mm 3.4mm; background: rgba(255,255,255,.9); }
.pilar .n { font-size: 8pt; font-weight: 500; color: var(--laranja-texto); letter-spacing: .08em; }
.pilar h3 { margin-top: 1mm; font-size: 11.5pt; font-weight: 500; color: var(--indigo); letter-spacing: -.01em; }
.pilar p { margin-top: 1.2mm; font-size: 8.6pt; line-height: 1.45; color: var(--cinza); }
.pilar ul { margin-top: 2mm; list-style: none; border-top: .25mm solid var(--linha); padding-top: 1.6mm; }
.pilar li { font-size: 8.8pt; line-height: 1.35; padding: .7mm 0 .7mm 4mm; position: relative; color: var(--texto); }
.pilar li::before { content: ""; position: absolute; left: 0; top: 2.3mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--laranja); }

.planos { margin-top: 4mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
.plano { border-radius: 2.2mm; padding: 3.4mm 4mm; border: .25mm solid var(--linha); background: rgba(255,255,255,.9); }
.plano.ativo { background: var(--indigo); border-color: var(--indigo); color: #fff; }
.plano b { display: block; font-size: 11pt; font-weight: 500; }
.plano span { display: block; margin-top: 1mm; font-size: 8.2pt; line-height: 1.4; color: var(--cinza); }
.plano.ativo span { color: #D8D5E8; }

table { width: 100%; border-collapse: collapse; }
.ent { margin-top: 4mm; font-size: 8.5pt; }
.ent th { text-align: left; padding: 0 0 1.8mm; font-size: 6.9pt; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--cinza); border-bottom: .3mm solid var(--tinta); }
.ent td { padding: 1.9mm 3mm 1.9mm 0; border-bottom: .25mm solid var(--linha); vertical-align: top; color: var(--texto); line-height: 1.4; }
.ent td.p { width: 30mm; font-weight: 500; color: var(--indigo); }
.ent td.p small { display: block; font-size: 7.4pt; font-weight: 500; color: var(--laranja-texto); letter-spacing: .08em; }
.ent td.t { width: 44mm; font-weight: 500; color: var(--tinta); }
.ent td.q { width: 25mm; padding-right: 0; color: var(--cinza); white-space: nowrap; }
.ent tr.grupo td { border-top: .3mm solid #CFCAD9; }
.ent tbody tr:first-child td { border-top: 0; }
.fora { margin-top: 2.4mm; font-size: 8pt; color: var(--cinza); }

.fases { margin-top: 4mm; display: grid; grid-template-columns: repeat(6, 1fr); gap: 2.4mm; position: relative; }
.fase { border-top: 1mm solid var(--linha); padding-top: 2.4mm; }
.fase.ctrl { border-top-color: var(--laranja); }
.fase .q { font-size: 7.2pt; letter-spacing: .1em; text-transform: uppercase; color: var(--cinza); }
.fase b { display: block; margin-top: .8mm; font-size: 9.6pt; font-weight: 500; color: var(--indigo); }
.fase p { margin-top: 1.2mm; font-size: 8pt; line-height: 1.42; color: var(--texto); }
.nota { margin-top: 3mm; font-size: 8pt; color: var(--cinza); line-height: 1.45; }
.nota b { color: var(--laranja-texto); font-weight: 500; }

.preco { margin-top: 4mm; display: flex; align-items: stretch; background: var(--indigo); color: #fff; border-radius: 2.6mm; overflow: hidden; }
.preco > div { padding: 5mm 6mm; }
.preco > div + div { border-left: .3mm solid rgba(255,255,255,.18); }
.preco small { display: block; font-size: 8pt; color: #D8D5E8; letter-spacing: .04em; }
.preco b { display: block; margin-top: 1.2mm; font-size: 22pt; font-weight: 500; letter-spacing: -.03em; line-height: 1; }
.preco span { display: block; margin-top: 1.6mm; font-size: 8.4pt; color: #D8D5E8; }
.preco .mais { display: flex; align-items: center; padding: 0 1mm; font-size: 18pt; color: var(--laranja); border-left: 0 !important; }

.comp { margin-top: 4mm; font-size: 8.8pt; }
.comp th { text-align: left; padding: 0 0 1.8mm; font-size: 6.9pt; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--cinza); border-bottom: .3mm solid var(--tinta); }
.comp td { padding: 2.2mm 3mm 2.2mm 0; border-bottom: .25mm solid var(--linha); vertical-align: top; line-height: 1.42; color: var(--texto); }
.comp td:first-child { width: 44mm; font-weight: 500; color: var(--tinta); }
.comp td.v { width: 26mm; font-weight: 500; color: var(--indigo); white-space: nowrap; font-variant-numeric: tabular-nums; }

.cal { margin-top: 4mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; counter-reset: passo; }
.cal > div { border: .25mm solid var(--linha); border-radius: 2.2mm; padding: 3.4mm 4mm; background: rgba(255,255,255,.9); }
.cal .n { display: block; font-size: 7.4pt; font-weight: 500; letter-spacing: .12em; text-transform: uppercase; color: var(--laranja-texto); }
.cal b { display: block; margin-top: 1mm; font-size: 13pt; font-weight: 500; color: var(--indigo); letter-spacing: -.015em; }
.cal span { display: block; margin-top: 1mm; font-size: 8.2pt; color: var(--cinza); line-height: 1.4; }
.cal em { font-style: normal; display: block; font-size: 9pt; font-weight: 500; color: var(--tinta); margin-top: .4mm; }

.duas { margin-top: 7mm; display: grid; grid-template-columns: 1fr 1fr; gap: 7mm; }
.duas h2 { font-size: 12pt; }
.lista { margin-top: 2.6mm; list-style: none; }
.lista li { font-size: 8.4pt; line-height: 1.42; color: var(--texto); padding: 1.4mm 0; border-top: .25mm solid var(--linha); }
.lista li b { font-weight: 500; color: var(--tinta); }
.cond { margin-top: 5mm; padding: 3.4mm 4.5mm; border-left: 1mm solid var(--laranja); background: var(--marfim); font-size: 8.6pt; line-height: 1.5; color: var(--texto); }
.cond b { font-weight: 500; color: var(--tinta); }
"""


def pagina(conteudo, n_pag):
    return f"""<div class="pag">
  <svg class="globo" viewBox="0 0 480 480" aria-hidden="true"><path fill-rule="evenodd" d="{GLOBO}"/></svg>
  <div class="topo">{svg_logo(74)}</div><div class="marca-dir">Kingdom Sales Performance · {n_pag}/4</div><div class="linha"></div>
  <div class="corpo">{conteudo}</div>
  <div class="rodape"><span><b>Kingdom Company</b><br>{MORADA}</span><span class="dir">{CONTACTOS}</span></div>
</div>"""


pilares = "".join(
    f'<div class="pilar"><div class="n">PILAR {n}</div><h3>{e(t)}</h3><p>{e(d)}</p><ul>'
    + "".join(f"<li>{e(i)}</li>" for i in itens) + "</ul></div>"
    for n, t, d, itens in PILARES)

p1 = f"""
<div class="kicker">Campanhas de vendas · Plano Standard</div>
<h1>Kingdom Sales Performance</h1>
<p class="lead">Estruturamos o <b>processo de vendas</b> do cliente, medimo-lo num <b>sistema de vendas</b> (CRM e dashboard),
pomos uma <b>equipa comercial</b> a converter e analisamos os indicadores todos os dias para melhorar o processo.
Tudo numa campanha de 4 semanas, com números que o cliente acompanha em tempo real.</p>
<div class="factos">
  <div><b>4 semanas</b><span>de campanha, depois de 1 semana de preparação</span></div>
  <div><b>4 pilares</b><span>do processo de vendas até ao pagamento</span></div>
  <div><b>13 entregáveis</b><span>todos incluídos no valor fixo</span></div>
</div>
<div class="sec"><h2>Para quem é</h2>
<p class="sub">Organizadores de eventos, conferências, lançamentos, cursos e outras ofertas com data e meta, que já têm uma base de contactos
(inscritos anteriores, membros, clientes) ou que a estão a gerar em tempo real com tráfego pago: cada lead que entra é registado no CRM e recebe uma chamada de venda.</p></div>
<div class="sec"><h2>Os 4 pilares do serviço</h2>
<div class="pilares">{pilares}</div></div>
"""

linhas = []
for i, (pilar, itens) in enumerate(ENTREGAVEIS, 1):
    for j, (t, d, q) in enumerate(itens):
        cel = f'<td class="p" rowspan="{len(itens)}"><small>PILAR 0{i}</small>{e(pilar)}</td>' if j == 0 else ""
        cls = ' class="grupo"' if j == 0 else ""
        linhas.append(f'<tr{cls}>{cel}<td class="t">{e(t)}</td><td>{e(d)}</td><td class="q">{e(q)}</td></tr>')

fases = "".join(
    f'<div class="fase{" ctrl" if k in (1, 2) else ""}"><div class="q">{e(q)}</div><b>{e(t)}</b><p>{e(d)}</p></div>'
    for k, (t, q, d) in enumerate(FASES))

p2 = f"""
<h2>O que entregamos</h2>
<p class="sub">13 entregáveis, organizados pelos 4 pilares e todos incluídos no valor fixo.</p>
<table class="ent">
  <thead><tr><th>Pilar</th><th>Entregável</th><th>O que é</th><th>Quando</th></tr></thead>
  <tbody>{''.join(linhas)}</tbody>
</table>
<p class="fora">Não estão incluídos no plano Standard: anúncios pagos, produção de conteúdo e a venda no local do evento.</p>
"""

fornece = "".join(f"<li><b>{e(t)}</b> {e(d)}</li>" for t, d in FORNECE)
compr = "".join(f"<li><b>{e(t)}:</b> {e(d)}</li>" for t, d in COMPROMISSOS)

p3b = f"""
<h2>Como funciona</h2>
<p class="sub">6 fases em cerca de 6 semanas, da proposta ao encerramento.</p>
<div class="fases">{fases}</div>
<p class="nota"><b>Dois pontos de controlo:</b> a campanha só é aceite com pelo menos 4 semanas até à data, pagamento testado e base com consentimento;
e nenhuma chamada sai antes de uma compra de teste paga.</p>
<div class="duas">
  <div><h2>O que o cliente fornece</h2><ul class="lista">{fornece}</ul></div>
  <div><h2>O que a Kingdom garante</h2><ul class="lista">{compr}</ul></div>
</div>
<div class="sec"><h2>Três planos, a mesma base</h2>
<div class="planos">
  <div class="plano ativo"><b>Standard</b><span>Prospeção e vendas: os 4 pilares deste documento.</span></div>
  <div class="plano"><b>Plus</b><span>O Standard e a gestão de tráfego pago.</span></div>
  <div class="plano"><b>360</b><span>O Standard, o tráfego pago e a produção de conteúdo.</span></div>
</div></div>
"""

comp = "".join(f'<tr><td>{e(c)}</td><td class="v">{v}</td><td>{e(d)}</td></tr>' for c, v, d in COMPONENTES)
cal = "".join(
    f'<div><span class="n">Pagamento {k}</span><b>{v}</b><em>{e(t)}</em><span>{e(d)}</span></div>'
    for k, (t, v, d) in enumerate(CALENDARIO, 1))

p3 = f"""
<h2>Investimento e modalidade de pagamento</h2>
<p class="sub">Um valor fixo que cobre a estrutura e a equipa, mais uma comissão que liga o nosso ganho às vendas do cliente.</p>
<div class="preco">
  <div><small>Valor fixo por campanha de 4 semanas</small><b>40{NB}000 MT</b><span>Inclui os 13 entregáveis e a equipa</span></div>
  <div class="mais">+</div>
  <div><small>Comissão sobre as vendas</small><b>10%</b><span>Do valor arrecadado pela equipa, depois dos cupões</span></div>
</div>
<table class="comp">
  <thead><tr><th>Componente</th><th>Valor</th><th>Como se cobra</th></tr></thead>
  <tbody>{comp}</tbody>
</table>
<div class="sec"><h2>Calendário de pagamentos</h2>
<div class="cal">{cal}</div>
<div class="cond"><b>Condições.</b> A Kingdom Company não pratica descontos: para baixar o valor, reduz-se o âmbito da campanha.
A comissão é calculada sobre o valor efetivamente pago pelos compradores, conforme registado no CRM e mostrado no dashboard.</div></div>
"""

doc = f"""<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>Kingdom Sales Performance · Kingdom Company</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
{pagina(p1, 1)}
{pagina(p2, 2)}
{pagina(p3b, 3)}
{pagina(p3, 4)}
</body></html>"""

(AQUI / "servico.html").write_text(doc, encoding="utf-8")
print("ok")
