"""Gera o dashboard de vendas da bilheteira de O Despertar a partir da exportação "attendees" (.xlsx).

Uso:  python3 construir.py caminho/para/attendees.xlsx [saida.html] [--compradores]

O HTML leva só dados sem identificação pessoal: data e hora de cada ingresso, tipo, preço,
um número de pedido, um número de comprador (a partir do email, sem o guardar) e a operadora do
número de WhatsApp.

Com --compradores, escreve também compradores.json ao lado do HTML, com nome, email, WhatsApp,
bilhete e check-in de cada ingresso, para a secção "Buscar compradores". Este ficheiro tem dados
pessoais: publique-o só no artefacto privado e nunca o coloque no repositório.
"""
import base64
import datetime as dt
import json
import pathlib
import re
import sys

import openpyxl

AQUI = pathlib.Path(__file__).resolve().parent


def sector_e_modalidade(tipo, preco):
    t = (tipo or "").upper().replace("SETOR", "SECTOR").strip()
    m = re.match(r"SECTOR\s+([ABC])\s*(?:\((.+)\))?", t)
    sector = m.group(1) if m else "?"
    extra = (m.group(2) or "") if m else ""
    if "BLACK" in extra:
        mod = "Black Friday"
    elif "PROMO" in extra:
        mod = "Promo 15%"
    elif "PACK" in extra:
        mod = "Pack 10 pessoas"
    elif not preco:
        mod = "Incluído no pack"
    else:
        mod = "Preço normal"
    return sector, mod


def operadora(numero):
    d = re.sub(r"\D", "", str(numero or ""))
    if d.startswith("00"):
        d = d[2:]
    if d.startswith("258") and len(d) == 12:
        d = d[3:]
    if len(d) != 9 or d[0] != "8":
        return "X"  # estrangeiro ou inválido
    return {"84": "V", "85": "V", "86": "M", "87": "M", "82": "T", "83": "T"}.get(d[:2], "X")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    com_compradores = "--compradores" in sys.argv
    origem = pathlib.Path(args[0])
    saida = pathlib.Path(args[1]) if len(args) > 1 else AQUI / "index.html"
    ws = openpyxl.load_workbook(origem, data_only=True, read_only=True).active
    linhas = list(ws.iter_rows(values_only=True))
    cab = [str(c or "").strip() for c in linhas[0]]
    col = {n: cab.index(n) for n in ["Email", "Whatsapp", "Referencia", "Tipo de Ingresso", "Preco", "Data da Enc.", "Chegou"]}
    opcional = {n: (cab.index(n) if n in cab else None) for n in ["Nome", "Apelido", "Ticket ID", "Hora de Chegada"]}
    val = lambda r, n: ("" if opcional[n] is None or r[opcional[n]] is None else str(r[opcional[n]]).strip())

    tipos, pedidos, compradores, registos, pessoas = [], {}, {}, [], []
    for r in linhas[1:]:
        if not r or not any(r):
            continue
        tipo = str(r[col["Tipo de Ingresso"]] or "").strip()
        preco = float(r[col["Preco"]] or 0)
        sector, mod = sector_e_modalidade(tipo, preco)
        chave = (tipo, preco)
        if chave not in tipos:
            tipos.append(chave)
        quando = r[col["Data da Enc."]]
        if not isinstance(quando, dt.datetime):
            quando = dt.datetime.strptime(str(quando).strip()[:19], "%Y-%m-%d %H:%M:%S")
        ref = str(r[col["Referencia"]] or "").strip()
        email = str(r[col["Email"]] or "").strip().lower()
        chegou = str(r[col["Chegou"]] or "").strip().upper() in ("SIM", "S", "YES", "1", "TRUE")
        tel = r[col["Whatsapp"]]
        tel = str(int(tel)) if isinstance(tel, float) else str(tel or "").strip()
        pessoas.append([
            " ".join(x for x in (val(r, "Nome"), val(r, "Apelido")) if x),
            str(r[col["Email"]] or "").strip(),
            tel,
            val(r, "Ticket ID"),
            ref,
            tipos.index(chave),
            quando.strftime("%Y-%m-%dT%H:%M"),
            1 if chegou else 0,
            val(r, "Hora de Chegada")[:16],
        ])
        registos.append([
            quando.strftime("%Y-%m-%dT%H:%M"),
            tipos.index(chave),
            pedidos.setdefault(ref, len(pedidos)),
            compradores.setdefault(email or ref, len(compradores)),
            operadora(r[col["Whatsapp"]]),
            1 if chegou else 0,
        ])
    registos.sort(key=lambda x: x[0])

    # "attendees-as-of-30-11-2026-11.47.am" → 2026-11-30T11:47
    m = re.search(r"as-of-(\d{2})-(\d{2})-(\d{4})-(\d{1,2})\.(\d{2})\.(am|pm)", origem.stem, re.I)
    if m:
        h = int(m.group(4)) % 12 + (12 if m.group(6).lower() == "pm" else 0)
        exportado = f"{m.group(3)}-{m.group(2)}-{m.group(1)}T{h:02d}:{m.group(5)}"
    else:
        exportado = registos[-1][0] if registos else ""

    dados = {
        "exportadoEm": exportado,
        "tipos": [
            {"nome": t, "preco": p, "sector": sector_e_modalidade(t, p)[0], "mod": sector_e_modalidade(t, p)[1]}
            for t, p in tipos
        ],
        "colunas": ["quando", "tipo", "pedido", "comprador", "operadora", "chegou"],
        "linhas": registos,
    }
    logo = base64.b64encode((AQUI / "logo-azul.png").read_bytes()).decode()
    html = (AQUI / "modelo.html").read_text(encoding="utf-8")
    html = html.replace("__DADOS__", json.dumps(dados, ensure_ascii=False, separators=(",", ":")))
    html = html.replace("__LOGO__", "data:image/png;base64," + logo)
    saida.write_text(html, encoding="utf-8")
    print(f"{len(registos)} ingressos, {len(pedidos)} pedidos, {len(compradores)} compradores -> {saida}")
    if com_compradores:
        pessoas.sort(key=lambda x: x[6], reverse=True)
        lista = saida.parent / "compradores.json"
        lista.write_text(json.dumps({"exportadoEm": exportado, "linhas": pessoas}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"lista de compradores com dados pessoais -> {lista}")


if __name__ == "__main__":
    main()
