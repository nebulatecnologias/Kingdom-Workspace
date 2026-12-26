#!/usr/bin/env python3
"""Prepara o email de seguimento do Advising (HTML e texto) a partir do JSON do cliente.

Uso:  python3 seguimento.py clientes/cliente.json

Lê o bloco "email" do JSON (ver exemplo.json) e os dados da sessão, e cria, ao lado do JSON,
cliente-email.html (para enviar), cliente-email-previa.html (para ver no browser) e
cliente-email.txt (a versão em texto).
O envio é feito pela Resend, de «Shelton Douglas · O Conselheiro <oconselheiro@kingdomcompany.co.za>»,
com o PDF do relatório em anexo, só depois da confirmação do Shelton.
"""
import json
import sys
import textwrap
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

AQUI = Path(__file__).resolve().parent
IMG = "https://oconselheiro.kingdomcompny.com/img"
# As imagens vão dentro do email (anexos com contentId), para aparecerem também no telemóvel.
IMAGENS = {"logo-conselheiro": "logo-offwhite.png", "foto-shelton": "assinatura-shelton.png"}
REMETENTE = "Shelton Douglas · O Conselheiro <oconselheiro@kingdomcompany.co.za>"


def preparar(caminho):
    caminho = Path(caminho)
    dados = json.loads(caminho.read_text(encoding="utf-8"))
    e = dados["email"]
    sessao = dados.get("sessao", {})
    v = {
        "logo": "cid:logo-conselheiro",
        "foto": "cid:foto-shelton",
        "assunto": e["assunto"],
        "previa": e.get("previa", ""),
        "saudacao": e["saudacao"],
        "antes": e["antes"],
        "depois": e.get("depois", []),
        "fecho": e.get("fecho", "Vamos para cima!"),
        "cliente": e.get("cliente", dados["cliente"]["nome"]),
        "data_sessao": e.get("data_sessao", sessao.get("data", "")),
        "revisao": e.get("revisao", sessao.get("revisao", "")),
        "revisao_nota": e.get("revisao_nota", ""),
    }
    amb = Environment(loader=FileSystemLoader(AQUI / "email"), autoescape=select_autoescape(["html"]))
    html = amb.get_template("modelo.html").render(**v)
    # Pré-visualização para o browser, que não abre imagens «cid:».
    previa = html
    for cid, ficheiro in IMAGENS.items():
        previa = previa.replace(f"cid:{cid}", (AQUI.parent.parent / "site" / "img" / ficheiro).as_uri())

    linhas = [v["saudacao"], ""]
    for p in v["antes"]:
        linhas += [textwrap.fill(p, 78), ""]
    linhas += [f"Em anexo: Relatório de Advising · {v["cliente"]} · Sessão de {v['data_sessao']}"]
    if v["revisao"]:
        linhas += [f"Próxima revisão: {v['revisao']}" + (f" · {v['revisao_nota']}" if v["revisao_nota"] else "")]
    linhas += [""]
    for p in v["depois"]:
        linhas += [textwrap.fill(p, 78), ""]
    linhas += [v["fecho"], "", "Shelton Douglas", "Business Advisor · O Conselheiro", "+258 87 880 3178", "+258 85 1800 920"]
    texto = "\n".join(linhas) + "\n"

    base = caminho.with_suffix("")
    (Path(f"{base}-email.html")).write_text(html, encoding="utf-8")
    (Path(f"{base}-email-previa.html")).write_text(previa, encoding="utf-8")
    (Path(f"{base}-email.txt")).write_text(texto, encoding="utf-8")
    print(f"De: {REMETENTE}")
    print(f"Para: {', '.join(e.get('para', [])) or '(falta o email do cliente)'}")
    print(f"Assunto: {v['assunto']}")
    print(f"Criados: {base}-email.html (enviar), {base}-email-previa.html (ver) e {base}-email.txt")
    print("Anexar também, na Resend, as imagens com o contentId:")
    for cid, ficheiro in IMAGENS.items():
        print(f"  contentId={cid}  url={IMG}/{ficheiro}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    preparar(sys.argv[1])
