#!/usr/bin/env python3
"""Casos de clientes da Kingdom Company.

Lê fonte/casos.json e as imagens de cada caso em fonte/casos/<slug>/ e gera:
  - img/casos/<slug>/*.webp (imagens convertidas e comprimidas: 1600 e 800 px de largura);
  - /cases/<slug> (uma página por caso, com galeria em carrossel);
  - /cases (todos os casos) e o link «Cases» do menu a apontar para lá.
O banner de cada página de serviço (fonte/servicos.py) usa banner().
Só entram casos com "autorizado": true. Sem casos, nada é publicado e o menu leva aos clientes na página inicial.

A página de serviço mostra o carrossel do caso (imagem principal e faixas) com o botão para /cases/<slug>;
os números, os gráficos, o vídeo e a citação ficam só na página do caso.

Uso (na pasta kingdom-company), antes de servicos.py:
    python3 fonte/casos.py
"""
import html
import json
import re
import shutil
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
FONTE = SITE / 'fonte' / 'casos'
E = html.escape
SETA = '<svg aria-hidden="true"><use href="#i-seta"/></svg>'
ANT = '<svg aria-hidden="true"><use href="#i-ant"/></svg>'


def carregar():
    f = SITE / 'fonte' / 'casos.json'
    if not f.exists():
        return []
    casos = json.loads(f.read_text(encoding='utf-8')).get('casos', [])
    return [c for c in casos if c.get('autorizado')]


CASOS = carregar()


def por_servico(area, slug):
    return next((c for c in CASOS if c['servico'] == [area, slug]), None)


# ---------- cores ----------

def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def luz(h):
    def canal(v):
        v /= 255
        return v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    r, g, b = (canal(v) for v in rgb(h))
    return .2126 * r + .7152 * g + .0722 * b


def mistura(h, outra, peso):
    a, b = rgb(h), rgb(outra)
    return '#' + ''.join(f'{round(x * (1 - peso) + y * peso):02X}' for x, y in zip(a, b))


def claro(c):
    """Cor principal clara: o texto passa a escuro para manter a cor original da marca."""
    return 1.05 / (luz(c['cores'][0]) + .05) < 4.5


def estilo(c):
    c1 = c['cores'][0]
    c2 = c['cores'][1] if len(c['cores']) > 1 else c1
    return f'--c1:{c1};--c2:{c2};--ct:{"#1C1A30" if claro(c) else "#FFFFFF"}'


def classe(c):
    return ' claro' if claro(c) else ''


def nome(c):
    return c['cliente'] if c.get('mostrar_nome', True) else c['descricao_anonima']


# ---------- imagens ----------

def webp(origem, destino, largura, recorte=None):
    from PIL import Image, ImageOps
    if destino.exists() and destino.stat().st_mtime >= max(origem.stat().st_mtime, (SITE / 'fonte' / 'casos.json').stat().st_mtime):
        with Image.open(destino) as im:
            return im.size
    with Image.open(origem) as im:
        im = ImageOps.exif_transpose(im).convert('RGB')
        if recorte:
            im = im.crop(tuple(recorte))
        if im.width > largura:
            im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
        destino.parent.mkdir(parents=True, exist_ok=True)
        im.save(destino, 'WEBP', quality=78, method=6)
        return im.size


def imagens(c):
    """Cada imagem: [ficheiro, legenda] ou [ficheiro, legenda, [x0, y0, x1, y1]] (recorte em píxeis do original)."""
    saida = SITE / 'img' / 'casos' / c['slug']
    res = []
    for ficheiro, legenda, *resto in c['imagens']:
        recorte = resto[0] if resto else None
        origem = FONTE / c['slug'] / ficheiro
        base = re.sub(r'[^a-z0-9-]+', '-', Path(ficheiro).stem.lower()).strip('-')
        g = webp(origem, saida / f'{base}-1600.webp', 1600, recorte)
        p = webp(origem, saida / f'{base}-800.webp', 800, recorte)
        res.append({'src': f'/img/casos/{c["slug"]}/{base}-1600.webp', 'p': f'/img/casos/{c["slug"]}/{base}-800.webp',
                    'w': g[0], 'h': g[1], 'pw': p[0], 'legenda': legenda})
    return res


def video(c):
    v = c.get('video')
    if not v:
        return None
    saida = SITE / 'img' / 'casos' / c['slug']
    saida.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(FONTE / c['slug'] / v['ficheiro'], saida / v['ficheiro'])
    base = Path(v['poster']).stem
    webp(FONTE / c['slug'] / v['poster'], saida / f'{base}-1080.webp', 1080)
    webp(FONTE / c['slug'] / v['poster'], saida / f'{base}-720.webp', 720)
    return {**v, 'src': f'/img/casos/{c["slug"]}/{v["ficheiro"]}', 'poster_src': f'/img/casos/{c["slug"]}/{base}-720.webp',
            'poster_1080': f'/img/casos/{c["slug"]}/{base}-1080.webp'}


def logotipo(c):
    if not c.get('logo'):
        return None
    origem = FONTE / c['slug'] / c['logo']
    destino = SITE / 'img' / 'casos' / c['slug'] / ('logo' + origem.suffix.lower())
    destino.parent.mkdir(parents=True, exist_ok=True)
    if origem.suffix.lower() == '.svg':
        shutil.copyfile(origem, destino)
    else:
        from PIL import Image
        with Image.open(origem) as im:
            im = im.convert('RGBA')
            if im.width > 640:
                im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
            destino = destino.with_suffix('.png')
            im.save(destino, optimize=True)
    return '/' + destino.relative_to(SITE).as_posix()


def preparar(c):
    if '_imagens' not in c:
        c['_imagens'] = imagens(c)
        c['_logo'] = logotipo(c)
        c['_video'] = video(c)
    return c


def srcset(i):
    return f'{i["p"]} {i["pw"]}w, {i["src"]} {i["w"]}w'


# ---------- carrossel do caso (página de serviço) e cartões (/cases) ----------

def meta(c):
    return f'{E(c["sector"])} · {E(nome(c))}, em {E(c["cidade"])}'


def selo(c):
    s = c.get('selo') or (c['resultados'][0] if c.get('resultados') else None)
    return f'<p class="caso-selo"><b>{E(s[0])}</b> {E(s[1])}</p>' if s else ''


def faixas(c, sizes, texto=''):
    """Imagem principal com faixas de fotografias ao lado (todas recortadas na mesma proporção)."""
    imgs = c['_imagens']
    i0 = imgs[0]
    botoes = ''.join(f'''<li><button type="button" aria-pressed="{'true' if k == 0 else 'false'}" data-src="{i["src"]}" data-srcset="{srcset(i)}" data-alt="{E(i["legenda"])}"><img src="{i["p"]}" width="{i["pw"]}" height="{round(i["h"] * i["pw"] / i["w"])}" loading="lazy" decoding="async" alt=""><span class="visual-oculto">Ver a fotografia {k + 1} de {len(imgs)}</span></button></li>''' for k, i in enumerate(imgs))
    return f'''<div class="caso-destaque">
      <div class="caso-destaque-principal{' sem-texto' if not texto else ''}">
        <img class="caso-destaque-img" data-faixa-alvo src="{i0["src"]}" srcset="{srcset(i0)}" sizes="{sizes}" width="{i0["w"]}" height="{i0["h"]}" alt="{E(i0["legenda"])}">
        {texto}
      </div>
      <ul class="caso-faixas" data-faixas aria-label="Fotografias de {E(nome(c))}">{botoes}</ul>
    </div>'''


def cartao(c):
    """Cartão de um caso para /cases e «Outros casos»: fotografia com o texto por cima."""
    preparar(c)
    i = c['_imagens'][0]
    return f'''<a class="caso-cartao-link" href="/cases/{c["slug"]}">
      <img src="{i["p"]}" srcset="{srcset(i)}" sizes="(max-width: 860px) 100vw, 50vw" width="{i["w"]}" height="{i["h"]}" alt="" loading="lazy" decoding="async">
      <span class="caso-cartao-texto">
        {selo(c).replace('<p ', '<span ').replace('</p>', '</span>')}
        <span class="caso-destaque-meta">{meta(c)}</span>
        <span class="caso-cartao-titulo">{E(c["titulo"])}</span>
        <span class="caso-destaque-ir">Leia o caso {SETA}</span>
      </span>
    </a>'''


def banner(c, contexto=True):
    return cartao(c)


def seccao_servico(area, slug):
    """Secção da página de serviço: o carrossel do caso com o botão para a página do caso, ou o lugar reservado (só na pré-visualização)."""
    c = por_servico(area, slug)
    if c:
        preparar(c)
        texto = f'''<div class="caso-destaque-texto">
          {selo(c)}
          <p class="caso-destaque-meta">{meta(c)}</p>
          <h3 id="t-caso-titulo">{E(c["titulo"])}</h3>
          <a class="botao botao-claro caso-destaque-botao" href="/cases/{c["slug"]}">Leia o caso {SETA}</a>
        </div>'''
        return f'''<section class="seccao marfim serv-caso" id="caso" aria-labelledby="t-caso">
  <div class="moldura">
    <div class="cabeca">
      <p class="contexto">Um caso real deste serviço</p>
      <h2 id="t-caso">{E(c.get("chamada", c["titulo"]))}</h2>
    </div>
    {faixas(c, "(max-width: 860px) 100vw, 66vw", texto)}
  </div>
</section>'''
    return '''<section class="seccao serv-caso so-previa" aria-labelledby="t-caso">
  <div class="moldura">
    <p class="contexto" id="t-caso">Um caso real deste serviço</p>
    <div class="caso-banner caso-banner-vazio"><span class="caso-banner-texto"><span class="caso-banner-meta">Caso por receber</span><span class="caso-banner-titulo">O carrossel do caso aparece aqui, com as fotografias do projecto</span><span class="caso-banner-res">Preencha a ficha no documento «Casos por serviço»</span></span></div>
  </div>
</section>'''


# ---------- gráficos da página do caso ----------

def grafico(g):
    cab = f'<p class="grafico-rot">{E(g["rotulo"])}</p><p class="grafico-num">{E(g["numero"])}</p><p class="grafico-desc">{E(g["texto"])}</p>'
    t = g['tipo']
    if t == 'linha':
        v = g['valores']
        pts = [(round(k * 300 / (len(v) - 1), 1), round(112 - x * 100, 1)) for k, x in enumerate(v)]
        linha = 'M' + ' L'.join(f'{a} {b}' for a, b in pts)
        chip = f'<span class="grafico-chip">{E(g["chip"])}</span>' if g.get('chip') else ''
        fonte = f'<p class="grafico-fonte">{E(g["fonte"])}</p>' if g.get('fonte') else ''
        return f'''<li class="grafico grafico-largo">{cab}{chip}
        <figure class="grafico-linha">
          <svg viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="{E(g["descricao"])}">
            <defs><linearGradient id="g-linha" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF521A" stop-opacity=".32"/><stop offset="1" stop-color="#FF521A" stop-opacity="0"/></linearGradient></defs>
            <path d="M0 112 L300 112" stroke="#ECEAF4" stroke-width="1" vector-effect="non-scaling-stroke"/>
            <path d="{linha} L300 112 L0 112 Z" fill="url(#g-linha)"/>
            <path d="{linha}" fill="none" stroke="#FF521A" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
          </svg>
          <figcaption><span>{E(g["inicio"])}</span><span>{E(g["fim"])}</span></figcaption>
        </figure>{fonte}</li>'''
    if t == 'passos':
        return f'<li class="grafico">{cab}<ol class="grafico-passos">{"".join(f"<li>{E(p)}</li>" for p in g["passos"])}</ol></li>'
    if t == 'funil':
        et = ''.join(f'<div><span>{E(a)}</span><b>{E(b)}</b><i style="--v:{v}%"></i></div>' for a, b, v in g['etapas'])
        canais = ''.join(f'<span>{E(x)}</span>' for x in g.get('canais', []))
        return f'''<li class="grafico">{cab}<div class="grafico-funil" role="img" aria-label="{E(g["descricao"])}">{et}</div>{f'<p class="grafico-canais">{canais}</p>' if canais else ''}</li>'''
    if t == 'barras':
        bs = ''.join(f'''<div{' class="destaque-barra"' if r else ''} style="--v:{v}"><i>{f'<em>{E(r)}</em>' if r else ''}</i><span>{E(n)}</span></div>''' for n, v, r in g['barras'])
        return f'<li class="grafico">{cab}<div class="grafico-barras" role="img" aria-label="{E(g["descricao"])}">{bs}</div></li>'
    raise ValueError(f'gráfico desconhecido: {t}')


# ---------- página de cada caso ----------

def pagina_caso(c, servicos, outros):
    s = servicos[tuple(c['servico'])]
    preparar(c)
    kpis = ''.join(f'<div><dt>{E(n)}</dt><dd>{E(t)}</dd></div>' for n, t in c.get('resultados', []))
    par = lambda xs: ''.join(f'<p>{E(x)}</p>' for x in xs)
    frentes = ''.join(f'<li><b>{E(a)}.</b> {E(b)}</li>' for a, b in c.get('frentes', []))
    ficha = [('Cliente', E(nome(c)))]
    if c.get('realizacao'):
        ficha.append(('Realização', E(c['realizacao'])))
    ficha += [('Sector', E(c['sector'])), ('Serviço', f'<a class="caso-pilula" href="/{s["area_slug"]}/{s["slug"]}">{E(s["nome"])}</a>'),
              ('Local', E(c['cidade'] + (', ' + c['pais'] if c.get('pais') else '')))]
    if c.get('ano'):
        ficha.append(('Ano', E(c['ano'])))
    ficha = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in ficha)
    graficos = ''.join(grafico(g) for g in c.get('graficos', []))
    v = c.get('_video')
    vid = f'''<figure class="caso-video">
        <video src="{v["src"]}" poster="{v["poster_src"]}" width="720" height="1280" muted loop playsinline autoplay preload="metadata" aria-label="{E(v["descricao"])}"></video>
        <figcaption><b>{E(v["numero"])}</b><span>{E(v["texto"])}</span></figcaption>
      </figure>''' if v else ''
    frase = f'''<figure class="caso-citacao">
        <svg class="caso-aspas" viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V22C0 9.5 6.4 2.2 19.2 0l2 5.2C14.6 7 11.4 11 11 17h9v19Zm27 0V22c0-12.5 6.4-19.8 19.2-22l2 5.2C41.6 7 38.4 11 38 17h9v19Z" fill="currentColor"/></svg>
        <blockquote><p>{E(c["frase"])}</p></blockquote>
        <figcaption><b>{E(c["autor"])}</b>{f'<span>{E(c["autor_info"])}</span>' if c.get("autor_info") else ''}</figcaption>
      </figure>''' if c.get('frase') else ''
    vozes = f'<div class="caso-vozes{" so-frase" if not vid else ""}">{vid}{frase}</div>' if (vid or frase) else ''
    mais = ''.join(f'<li>{cartao(o)}</li>' for o in outros[:2])
    mais = f'''<div>
      <p class="contexto">Outros casos</p>
      <ul class="caso-outros">{mais}</ul>
    </div>''' if mais else f'''<div>
      <p class="contexto">O serviço deste caso</p>
      <ul class="serv-rel"><li><a href="/{s["area_slug"]}/{s["slug"]}"><span class="serv-rel-ico" aria-hidden="true"><svg><use href="#i-grafico"/></svg></span><b>{E(s["nome"])}</b><span>{E(s["oque"])}</span><i>Ver o serviço {SETA}</i></a></li></ul>
    </div>'''
    return f'''<main id="conteudo" class="pag-servico pag-caso">

<section class="abertura abertura-curta caso-pag-abertura" aria-labelledby="t-caso-titulo">
  <div class="abertura-luz" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="moldura abertura-in">
    <div class="abertura-arte" aria-hidden="true"><img src="/assets/marca/globo-luz.svg" alt="" width="480" height="480"></div>
    <div class="abertura-texto">
      <nav class="migalhas" aria-label="Caminho"><a href="/cases">Cases</a><span aria-hidden="true">/</span><a href="/{s["area_slug"]}/{s["slug"]}">{E(s["nome"])}</a></nav>
      <p class="caso-pag-meta">{E(c["sector"])} · {E(c["cidade"])}{' · ' + E(c["ano"]) if c.get("ano") else ''}</p>
      <h1 id="t-caso-titulo">{E(c["titulo"])}</h1>
      <p class="abertura-desc">{E(c["resumo"])}</p>
      {f'<dl class="caso-kpis">{kpis}</dl>' if kpis else ''}
    </div>
  </div>
</section>

<section class="seccao caso-pag-imagens" aria-label="Fotografias do projecto">
  <div class="moldura">
    {faixas(c, "(max-width: 860px) 100vw, 80vw")}
  </div>
</section>

<section class="seccao caso-pag-corpo" aria-labelledby="t-desafio">
  <div class="moldura">
    <div class="caso-corpo">
      <aside class="caso-lado" aria-label="Ficha do caso"><dl>{ficha}</dl></aside>
      <div class="caso-texto">
        <h2 id="t-desafio">O desafio</h2>
        {par(c["desafio"] if isinstance(c["desafio"], list) else [c["desafio"]])}
        <h2>O que fizemos</h2>
        {par(c["fizemos"])}
        {f'<ol class="caso-frentes">{frentes}</ol>' if frentes else ''}
        {par(c.get("fizemos_fim", []))}
        {f'<h2>O resultado</h2>{par(c["resultado"])}' if c.get("resultado") else ''}
      </div>
    </div>
  </div>
</section>

{f"""<section class="seccao marfim caso-pag-numeros" aria-labelledby="t-numeros">
  <div class="moldura">
    <div class="cabeca"><p class="contexto">Os números do caso</p><h2 id="t-numeros">O que mudou, em números</h2></div>
    <ul class="caso-graficos">{graficos}</ul>
    {vozes}
  </div>
</section>""" if graficos or vozes else ''}

<section class="seccao serv-fecho" aria-labelledby="t-fecho">
  <div class="moldura serv-duas">
    <div>
      <p class="contexto">O seu caso pode ser o próximo</p>
      <h2 id="t-fecho">Quer um resultado assim?</h2>
      <p class="entrada">{E(s["pitch"].partition(". ")[0])}.</p>
      <p class="serv-fecho-passo">Peça hoje a cotação ou a avaliação inicial e saiba por onde começar.</p>
      <div class="acoes">
        <a class="botao botao-acao" href="/pedido-de-cotacao?servico={s["slug"]}">Pedir cotação {SETA}</a>
        <a class="ligacao" href="/{s["area_slug"]}/{s["slug"]}">Ver o serviço {SETA}</a>
      </div>
    </div>
    {mais}
  </div>
</section>

</main>'''


def pagina_todos(casos, areas):
    usadas = [a for a in areas if any(c['servico'][0] == a['slug'] for c in casos)]
    filtros = '<button type="button" data-filtro="" aria-pressed="true">Todos</button>' + ''.join(
        f'<button type="button" data-filtro="{a["slug"]}" aria-pressed="false">{E(a["nome"])}</button>' for a in usadas)
    itens = ''.join(f'<li class="caso-item" data-categoria="{c["servico"][0]}">{cartao(c)}</li>' for c in casos)
    return f'''<main id="conteudo" class="pag-servico pag-cases">

<section class="abertura abertura-curta" aria-labelledby="t-cases">
  <div class="abertura-luz" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="moldura abertura-in">
    <div class="abertura-arte" aria-hidden="true"><img src="/assets/marca/globo-luz.svg" alt="" width="480" height="480"></div>
    <div class="abertura-texto">
      <h1 id="t-cases">Cases</h1>
      <p class="abertura-desc">Projectos reais, com o desafio de cada cliente, o que fizemos e o resultado.</p>
    </div>
  </div>
</section>

<section class="seccao" aria-label="Lista de casos">
  <div class="moldura">
    {f'<div class="blog-filtros" role="group" aria-label="Filtrar por área">{filtros}</div>' if len(usadas) > 1 else ''}
    <ul class="cases-lista" data-posts>{itens}</ul>
  </div>
</section>

</main>'''


def menu(tem):
    alvo = '/cases' if tem else None
    for f in [SITE / 'index.html', SITE / 'contactos.html'] + sorted((SITE / 'blog').glob('*.html')):
        t = f.read_text(encoding='utf-8')
        casa = '#clientes' if f.name == 'index.html' and f.parent == SITE else '/#clientes'
        novo = re.sub(r'(<a class="nav-botao" href=")[^"]*(">Cases</a>)', lambda m: m.group(1) + (alvo or casa) + m.group(2), t)
        if novo != t:
            f.write_text(novo, encoding='utf-8')


def main():
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    menu(bool(CASOS))
    from servicos import AREAS, DADOS, escreve, partes_base  # noqa: E402
    servicos = {(s['area_slug'], s['slug']): s for s in DADOS}
    pasta = SITE / 'cases'
    if pasta.exists():
        shutil.rmtree(pasta)
    if not CASOS:
        (SITE / 'cases.html').unlink(missing_ok=True)
        print('0 casos autorizados: /cases não é publicado')
        return
    antes, depois = partes_base()
    for c in CASOS:
        preparar(c)
    for c in CASOS:
        outros = [o for o in CASOS if o is not c]
        s = servicos[tuple(c['servico'])]
        escreve(antes, depois, f'/cases/{c["slug"]}', f'{c["titulo"]} · Caso {s["nome"]} · Kingdom Company', c['resumo'],
                None, pagina_caso(c, servicos, outros), pasta / f'{c["slug"]}.html')
    escreve(antes, depois, '/cases', 'Cases: Projectos de Clientes · Kingdom Company',
            'Casos reais da Kingdom Company em Moçambique: o desafio de cada cliente, o que fizemos e os resultados, em identidade visual, consultoria, marketing e tecnologia.',
            None, pagina_todos(CASOS, AREAS), SITE / 'cases.html')
    print(f'{len(CASOS)} casos publicados em /cases')


if __name__ == '__main__':
    main()
