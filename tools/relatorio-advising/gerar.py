#!/usr/bin/env python3
"""Gera o Relatório de Advising d'O Conselheiro em PDF (A4, ou A3 em paisagem com --a3).

Uso:  python3 gerar.py dados.json [saida.pdf] [--a3]

Lê os dados do cliente (ver exemplo.json), preenche modelo.html e imprime o PDF com o
Chromium do Playwright. Avisa se o texto de alguma página não couber.
"""
import json
import math
import random
import subprocess
import sys
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markupsafe import Markup

AQUI = Path(__file__).resolve().parent

# Textos fixos do modelo, para um cliente («tu») ou para vários («voces»)
COMUM = {"vimos": "O que vimos:", "onde_em": "hoje.", "conversa": "O que conversámos",
         "resumo": "A sessão", "resumo_em": "em resumo.", "revisao": "Próximo passo"}
TRATAMENTO = {
    "tu": {**COMUM, "trouxe": "O que trouxeste para a sessão", "decidir": "O que querias decidir", "onde": "Onde estás",
           "custa": "O que isto te custa:", "parar": "O que deixas de fazer, para já",
           "trazer": "Antes da próxima revisão, traz", "ir": "Para ires", "rec": "Recomendado para ti",
           "porque": "Porquê para ti:"},
    "voces": {**COMUM, "trouxe": "O que trouxeram para a sessão", "decidir": "O que queriam decidir", "onde": "Onde estão",
              "custa": "O que isto vos custa:", "parar": "O que deixam de fazer, para já",
              "trazer": "Antes da próxima revisão, tragam", "ir": "Para irem", "rec": "Recomendado para vocês",
              "porque": "Porquê para vocês:"},
}
# Tom informativo, de relatório: para vários sócios, sem frases de conversa.
TRATAMENTO["informativo"] = {**TRATAMENTO["voces"], "vimos": "Constatação:", "custa": "Impacto:",
                             "onde": "Situação", "onde_em": "actual.", "conversa": "Pontos abordados",
                             "resumo": "Resumo", "resumo_em": "da sessão.", "revisao": "Revisão",
                             "trazer": "Elementos a apresentar na revisão"}

IMPRIMIR = r"""
const { chromium } = require('playwright');
(async () => {
  const [html, pdf, escala] = process.argv.slice(1);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.esbocar && window.esbocar());
  // Conteúdo que passa da caixa da página, ou que entra na margem de baixo (onde está o rodapé)
  const cheias = await p.evaluate(() => [...document.querySelectorAll('.pagina:not(.capa)')]
    .map((s, i) => {
      const fundo = s.getBoundingClientRect().bottom - parseFloat(getComputedStyle(s).paddingBottom);
      const filhos = [...s.querySelectorAll('.colunas *')].filter((e) => !e.closest('.e-contorno'));
      const baixo = Math.max(0, ...filhos.map((e) => e.getBoundingClientRect().bottom - fundo));
      return [i + 1, Math.round(Math.max(s.scrollHeight - s.clientHeight, baixo - 3))];
    })
    .filter(([, d]) => d > 1));
  for (const [n, d] of cheias) console.log(`AVISO: a página ${n} passa ${d}px do limite; encurte o texto.`);
  await p.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true, scale: Number(escala || 1) });
  await b.close();
})();
"""


# ── Traços a lápis para o esboço da jornada (SVG em mm, sempre iguais para o mesmo desenho) ──
GRAFITE = "#3d3632"
LAPIS = '<path d="{d}" fill="none" stroke="#3d3632" stroke-width="{w}" stroke-opacity="{o}" stroke-linecap="round" stroke-linejoin="round" filter="url(#grafite)"/>'
PASSAGENS = ((0.36, 0.7), (0.22, 0.5), (0.16, 0.35))  # três passagens, como um traço feito à mão


def _rng(*chaves):
    return random.Random(hash(tuple(round(c, 2) for c in chaves)) & 0xFFFFFFFF)


def traco(x1, y1, x2, y2, tremor=1.5, cor=GRAFITE, passagens=PASSAGENS, excesso=1.0):
    """Linha a lápis: duas passagens ligeiramente tortas, com pontas que passam um pouco do canto."""
    r = _rng(x1, y1, x2, y2)
    comp = math.hypot(x2 - x1, y2 - y1) or 1
    ux, uy = (x2 - x1) / comp, (y2 - y1) / comp
    nx, ny = -uy, ux
    saida = []
    for largura, opac in passagens:
        a0, a1 = r.uniform(-2.0, 0.6) * excesso, r.uniform(-0.6, 2.2) * excesso  # recuos e excessos nas pontas
        j = .7 * min(1, excesso * 2)
        p0 = (x1 + ux * a0 + nx * r.uniform(-j, j), y1 + uy * a0 + ny * r.uniform(-j, j))
        p3 = (x2 + ux * a1 + nx * r.uniform(-j, j), y2 + uy * a1 + ny * r.uniform(-j, j))
        c = []
        for t in (r.uniform(.25, .4), r.uniform(.6, .75)):
            d = r.uniform(-tremor, tremor) * min(1, comp / 40)
            c.append((p0[0] + (p3[0] - p0[0]) * t + nx * d, p0[1] + (p3[1] - p0[1]) * t + ny * d))
        dd = "M{:.2f} {:.2f} C{:.2f} {:.2f} {:.2f} {:.2f} {:.2f} {:.2f}".format(*p0, *c[0], *c[1], *p3)
        saida.append(LAPIS.format(d=dd, w=largura, o=opac))
    return Markup("".join(saida).replace(GRAFITE, cor))


def circulo(cx, cy, raio, cor=GRAFITE):
    """Círculo à mão: uma volta e um bocado, que não fecha certinho."""
    r = _rng(cx, cy, raio)
    inicio = r.uniform(0, 2 * math.pi)
    pts = []
    voltas = r.uniform(1.08, 1.18)
    n = 28
    for i in range(n + 1):
        ang = inicio + 2 * math.pi * voltas * i / n
        rr = raio * (1 + r.uniform(-.07, .07) + .08 * i / n)
        pts.append((cx + rr * math.cos(ang) * 1.06, cy + rr * math.sin(ang)))
    d = "M{:.2f} {:.2f}".format(*pts[0])
    for i in range(1, len(pts) - 1):  # curvas suaves pelos pontos médios
        mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
        d += " Q{:.2f} {:.2f} {:.2f} {:.2f}".format(*pts[i], mx, my)
    return Markup((LAPIS.format(d=d, w=0.38, o=0.8) + LAPIS.format(d=d, w=0.2, o=0.45)).replace(GRAFITE, cor))


def tracejado(x1, y, x2, cor="#FF5E1E", traco_mm=2.8, espaco_mm=1.9):
    """Caminho tracejado a lápis de cor, da esquerda para a direita."""
    r = _rng(x1, y, x2)
    saida, x = [], x1
    while x < x2 - 1:
        fim = min(x + traco_mm * r.uniform(.8, 1.2), x2)
        dy = r.uniform(-.35, .35)
        saida.append(traco(x, y + dy, fim, y + dy + r.uniform(-.2, .2), tremor=.25, cor=cor, passagens=((0.45, 0.9), (0.26, 0.5)), excesso=.12))
        x = fim + espaco_mm * r.uniform(.8, 1.2)
    return Markup("".join(saida))


def pessoa(x, pes):
    """Boneco de palitos, de pé, com os pés na altura `pes`."""
    cabeca = pes - 13.5
    t = dict(tremor=.15, excesso=.15)
    return (circulo(x, cabeca, 2.3) + traco(x, cabeca + 2.4, x, pes - 5, **t)
            + traco(x - 3, cabeca + 7.2, x, cabeca + 4.4, **t) + traco(x, cabeca + 4.4, x + 3, cabeca + 7.2, **t)
            + traco(x - 2.6, pes, x, pes - 5, **t) + traco(x, pes - 5, x + 2.6, pes, **t))


def seta(x1, y, x2):
    """Seta a lápis da esquerda para a direita."""
    return traco(x1, y, x2, y, tremor=0.9) + traco(x2 - 3.4, y - 2.1, x2 + .6, y) + traco(x2 - 3.4, y + 2.2, x2 + .6, y)


def main():
    args = [a for a in sys.argv[1:] if a != "--a3"]
    paisagem = "--a3" in sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    dados_path = Path(args[0]).resolve()
    dados = json.loads(dados_path.read_text(encoding="utf-8"))
    dados.setdefault("exemplo", False)
    # Secções opcionais: sem add-ons não há página «mais longe» e a revisão fica no plano.
    for chave, vazio in (("addons", None), ("indicadores", None), ("recursos", []), ("trazer", [])):
        dados.setdefault(chave, vazio)
    dados["t"] = TRATAMENTO[dados.get("tratamento", "tu")]
    dados["paisagem"] = paisagem
    saida = Path(args[1]).resolve() if len(args) > 1 else dados_path.with_name(dados_path.stem + ("-a3" if paisagem else "") + ".pdf")

    env = Environment(loader=FileSystemLoader(AQUI), undefined=StrictUndefined, autoescape=True)
    env.globals.update(traco=traco, circulo=circulo, seta=seta, tracejado=tracejado, pessoa=pessoa)
    html = env.get_template("modelo.html").render(**dados)
    html_path = AQUI / f".{saida.stem}.html"  # junto do modelo, para as imagens e a letra
    html_path.write_text(html, encoding="utf-8")
    try:
        subprocess.run(["node", "-e", IMPRIMIR, str(html_path), str(saida), "1.25" if paisagem else "1"], check=True)
    finally:
        html_path.unlink(missing_ok=True)
    print(f"PDF: {saida}")


if __name__ == "__main__":
    main()
