# Fonte do site

Os ficheiros desta pasta geram páginas do site. Não são publicados (estão no `.vercelignore`).

## Gerar o site

Na pasta `kingdom-company`, por esta ordem:

```
python3 fonte/casos.py      # casos de clientes: /cases, /cases/<slug> e imagens WebP (antes de servicos.py)
python3 fonte/servicos.py   # 13 serviços, 4 áreas, pedido de cotação, privacidade, termos, 404
python3 fonte/paginas.py    # ferramentas gratuitas, materiais gratuitos (3 guias)
python3 blog/construir.py   # blog (só quando há artigos novos; precisa de: pip install markdown)
python3 fonte/seo.py        # SEO em todas as páginas + sitemap.xml, robots.txt e llms.txt
```

Corra sempre o `seo.py` no fim: os outros refazem as páginas e o SEO tem de ser reposto.

## Ficheiros

| Ficheiro | O que tem |
|---|---|
| `servicos.json` | As fichas dos serviços (13): textos, dores, entregáveis, urgência e título e descrição de SEO (`seo`) |
| `areas.json` | As 4 áreas: resumo, proposta de valor, urgência e SEO |
| `privacidade.html`, `termos.html` | Os textos da política de privacidade e dos termos de utilização |
| `casos.json` e `casos/<slug>/` | Os casos de clientes (só entram os que têm `"autorizado": true`) e as suas imagens originais |
| `materiais.json` | Os guias e checklists gratuitos (cada um gera uma página em /materiais-gratuitos) |
| `seo.json` | Domínio, ID do Google Analytics 4, códigos de verificação do Search Console e do Bing, redes sociais |

## Ligar o Google Analytics e o Search Console

1. Ponha o ID de medição (`G-XXXXXXXXXX`) em `ga4` e o código da meta tag do Search Console em `google_site_verification`, no `seo.json`.
2. Ponha os links das páginas oficiais nas redes sociais em `redes`.
3. Corra `python3 fonte/seo.py` e publique.

Com o ID preenchido, o site mostra um aviso de cookies e só grava cookies de análise depois de o visitante aceitar (Consent Mode). Envia estes eventos:

| Evento | Quando |
|---|---|
| `generate_lead` | Pedido de cotação ou avaliação inicial enviado (com `tipo` e `servico`) |
| `descarregar_material` | Clique em «Guardar em PDF ou imprimir» num guia |
| `clique_cotacao` | Clique num botão que leva ao pedido de cotação |
| `contacto` | Clique num telefone, num email ou no WhatsApp (`metodo`) |

No Google Analytics, marque `generate_lead` como evento-chave (conversão).

## Publicar um caso de cliente

Os dados vêm da ficha preenchida no documento «Casos de clientes · Kingdom Company» (https://claude.ai/artifact/W6gb5bXbthJYdfaZ5F75sV), com um separador por serviço.

1. Criar a pasta `fonte/casos/<slug>/` com as imagens originais do projecto (5 ou 6, com nomes que digam o que mostram), o logótipo se houver, e o vídeo (MP4 H.264 sem som) com uma imagem de capa.
2. Acrescentar o caso a `fonte/casos.json` (o caso O Despertar serve de exemplo completo):

```json
{
 "slug": "nome-do-cliente",
 "servico": ["assessoria", "sales-performance"],
 "autorizado": true,
 "cliente": "Nome do Cliente", "realizacao": "Quem organizou (opcional)",
 "sector": "Eventos", "cidade": "Maputo", "pais": "Moçambique", "ano": "2026",
 "chamada": "Título da secção na página do serviço",
 "titulo": "Frase com o resultado", "resumo": "Duas frases sobre o caso (só na página do caso).",
 "selo": ["+35 %", "média de vendas diárias"],
 "resultados": [["< 24 h", "para montar a estrutura comercial"]],
 "desafio": ["Parágrafo"], "fizemos": ["Parágrafo"], "frentes": [["Nome", "Texto"]], "fizemos_fim": ["Parágrafo"], "resultado": ["Parágrafo"],
 "graficos": {"linha": {}, "passos": {}, "funil": {}, "barras": {}},
 "video": {"ficheiro": "equipa.mp4", "poster": "equipa.jpg", "numero": "1.294", "texto": "legenda", "descricao": "texto alternativo"},
 "frase": "Frase do cliente, palavra por palavra", "autor": "Quem disse", "autor_info": "Onde disse",
 "imagens": [["capa.jpg", "Texto alternativo", [x0, y0, x1, y1]]]
}
```

O terceiro valor de cada imagem é o recorte, em píxeis da imagem original. Use sempre a proporção 4:5 e enquadre as pessoas com o mesmo espaço à volta, para que todas as imagens do carrossel fiquem iguais. `logo`, `realizacao`, `video`, `graficos`, `frentes` e `frase` são opcionais. No telemóvel o carrossel mostra só 4 fotografias: indique em `"ocultar_movel": ["ficheiro.jpg", …]` as que ficam de fora (a primeira nunca); sem esse campo, saem da 5.ª em diante.

3. Correr os scripts pela ordem acima. A página do serviço mostra só o carrossel do caso, com a etiqueta do `selo`, o título e o botão «Leia o caso». Os números, a narrativa, os gráficos, o vídeo e a frase ficam na página `/cases/<slug>`. O caso aparece também na lista `/cases`.

As imagens são convertidas para WebP (1600 e 800 px).

## Página de serviço no modelo novo

Um serviço com `"modelo": 2` em `servicos.json` usa a ordem problema, solução, entregáveis e caso, sem «Como trabalhamos». Campos extra:

- `abertura_img`: `[imagem 720, imagem 1080, texto alternativo]` para a abertura.
- `entregaveis`: lista de `{"titulo", "descricao", "tipo"}`. A descrição diz o que o entregável significa para a empresa; o `tipo` é a etiqueta por baixo (Documento, Ferramenta, Equipa, Todos os dias…). Sem números.
- `entrega_icones`: um ícone por entregável, pela mesma ordem.

## Flyers dos serviços

`fonte/flyers.json` tem um flyer por serviço do Google Meu Negócio (título, frase, quatro pontos e a página do site). Para os gerar de novo: `node tools/flyers-servicos/render.js` (ou só alguns: `node tools/flyers-servicos/render.js marketing-digital`). As imagens ficam em `img/flyers/` (JPG 1600 × 1200, para o Google Meu Negócio) e `img/flyers/og/` (1200 × 630, para a partilha). Depois corra `servicos.py` e `seo.py`. Os flyers não aparecem nas páginas: são a imagem de partilha (og:image) das páginas dos serviços, entram no JSON-LD do serviço e o sitemap lista-os como imagens.