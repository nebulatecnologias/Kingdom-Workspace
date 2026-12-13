# Vídeo institucional em vidro (Kingdom Company)

Motion design de 84 s, sem locução, cortado na grelha da trilha «Percussion Trailer» (134 BPM).
Os quadros são uma página HTML: `window.render(T)` põe a página no instante T (segundos) e o
Chromium do Playwright fotografa cada quadro. Não usa Remotion.

## Ficheiros

| Ficheiro | O que tem |
|---|---|
| `index.html` | palco 1920×1080, letra, fundo, grão e `window.render` / `window.pronto` / `DUR` |
| `motor.js` | ritmo (`batida`, `compasso`), easing, mola, e os componentes: `painelVidro`, `subCartao`, `traco` (linhas de gráfico), ícones de linha e controlos (`iconeLinha`, `botaoRedondo`, `quadradoVidro`, `rotulo`), `iconeVidro`, `logoGlobo`, `texto`, `criarFundo` |
| `cenas-1.js` | abertura (logótipo), problema, solução |
| `cenas-2.js` | serviços (carrossel e colagem), método, fecho |
| `dados.js` | caminhos do logótipo e dos ícones de vidro (gerado; não editar) |
| `img/grao.png` | grão do site (kingdom-company/assets) |
| `fontes/` | Google Sans Flex variável 300–700 (Google Fonts, licença OFL) |
| `audio/` | trilha sonora |
| `render.cjs` | fotografias e vídeo |
| `scripts/finalizar.sh` | junta a trilha (-14 LUFS, -1 dBTP) |
| `scripts/icones_vidro.py`, `scripts/dados.cjs` | regeneram `dados.js` a partir do ficheiro Sketch dos ícones |

## Usar

```sh
# ver no browser (toca em tempo real; ?t=37.6 fixa um instante)
python3 -m http.server -d tools/motion-vidro 8000

# quadros soltos para rever
node render.cjs quadros /tmp/quadros 2.4 37.6 80.2

# vídeo mudo em 4K (deviceScaleFactor 2) e depois com a trilha
node render.cjs video /tmp/mudo.mp4 --escala 2
scripts/finalizar.sh /tmp/mudo.mp4 kingdom-company-vidro-4k.mp4
```

`--de` e `--ate` renderizam só um troço (em segundos).

## Ritmo

`batida(n) = 1,8631 + n × 0,44775` e `compasso(n) = 0,968 + n × 1,791` (medido com librosa).
Abertura nos compassos 0–6, problema 7–13, solução 14–17 (o fundo passa a claro em diagonal),
serviços 18–29, método 30–36 (volta ao escuro na pausa da trilha) e fecho do 37 ao fim.

## Notas

- O fundo escuro é o da abertura do site (`kingdom-company/assets/site.css`, `.abertura`), sem o globo de marca de água.
- Os elementos assentam nos eixos X e Y: sem planos inclinados nem rotações. Só o globo do logótipo gira, sobre o seu eixo.
- Sem tubos de luz.

- Opacidade abaixo de 1 num elemento ou num pai corta o desfoque do vidro (`backdrop-filter`).
  Os cartões ativos ficam a 1.
- O logótipo segue o manual de marca: no fim fica numa só cor (branco sobre escuro).
- Licenças por confirmar antes de publicar: a trilha (o nome sugere Pixabay) e o pacote de ícones
  «New Glass icon Set v2.0» (gratuito, licença comercial por confirmar).
