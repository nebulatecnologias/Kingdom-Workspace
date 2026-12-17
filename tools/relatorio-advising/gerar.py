#!/usr/bin/env python3
"""Gera o Relatório de Advising d'O Conselheiro em PDF (A4).

Uso:  python3 gerar.py dados.json [saida.pdf]

Lê os dados do cliente (ver exemplo.json), preenche modelo.html e imprime o PDF com o
Chromium do Playwright. Avisa se o texto de alguma página não couber.
"""
import json
import subprocess
import sys
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

AQUI = Path(__file__).resolve().parent

# Textos fixos do modelo, para um cliente («tu») ou para vários («voces»)
TRATAMENTO = {
    "tu": {"trouxe": "O que trouxeste para a sessão", "decidir": "O que querias decidir", "onde": "Onde estás",
           "custa": "O que isto te custa:", "parar": "O que deixas de fazer, para já",
           "trazer": "Antes da próxima revisão, traz", "ir": "Para ires", "rec": "Recomendado para ti",
           "porque": "Porquê para ti:"},
    "voces": {"trouxe": "O que trouxeram para a sessão", "decidir": "O que queriam decidir", "onde": "Onde estão",
              "custa": "O que isto vos custa:", "parar": "O que deixam de fazer, para já",
              "trazer": "Antes da próxima revisão, tragam", "ir": "Para irem", "rec": "Recomendado para vocês",
              "porque": "Porquê para vocês:"},
}

IMPRIMIR = r"""
const { chromium } = require('playwright');
(async () => {
  const [html, pdf] = process.argv.slice(1);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const cheias = await p.evaluate(() => [...document.querySelectorAll('.pagina:not(.capa)')]
    .map((s, i) => [i + 2, s.scrollHeight - s.clientHeight])
    .filter(([, d]) => d > 1));
  for (const [n, d] of cheias) console.log(`AVISO: a página ${n} passa ${d}px do limite; encurte o texto.`);
  await p.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
"""


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    dados_path = Path(sys.argv[1]).resolve()
    dados = json.loads(dados_path.read_text(encoding="utf-8"))
    dados.setdefault("exemplo", False)
    # Secções opcionais: sem add-ons não há página «mais longe» e a revisão fica no plano.
    for chave, vazio in (("addons", None), ("indicadores", None), ("recursos", []), ("trazer", [])):
        dados.setdefault(chave, vazio)
    dados["t"] = TRATAMENTO[dados.get("tratamento", "tu")]
    saida = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else dados_path.with_suffix(".pdf")

    env = Environment(loader=FileSystemLoader(AQUI), undefined=StrictUndefined, autoescape=True)
    html = env.get_template("modelo.html").render(**dados)
    html_path = AQUI / f".{saida.stem}.html"  # junto do modelo, para as imagens e a letra
    html_path.write_text(html, encoding="utf-8")
    try:
        subprocess.run(["node", "-e", IMPRIMIR, str(html_path), str(saida)], check=True)
    finally:
        html_path.unlink(missing_ok=True)
    print(f"PDF: {saida}")


if __name__ == "__main__":
    main()
