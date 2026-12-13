# Vídeo de lançamento da Kingdom Company (50 s)

Vídeo institucional no estilo de lançamento de produto do vídeo de referência: fundo quase preto
com grelha de pontos, cenas numeradas («01 / Fale connosco»), alternância escuro e claro, cartões
planos e uma colagem final com as cenas em painéis verticais. Cores da Kingdom em vez do verde.

Feito em HTML e renderizado quadro a quadro com o Playwright (sem Remotion).

## Cenas (os cortes caem nas batidas da trilha, 120 BPM)

| Tempo | Cena |
|---|---|
| 0 – 4,1 s | Abertura: logótipo, slogan, etiquetas nos cantos |
| 4,1 – 9,1 s | 01 Fale connosco: o pedido escreve-se e é enviado |
| 9,1 – 14,1 s | 02 O método (claro): cinco passos, um por batida |
| 14,1 – 18,1 s | 03 Uma só equipa: as áreas rolam, à direita os serviços |
| 18,1 – 22,1 s | 04 Um parceiro estratégico: globo de partículas |
| 22,1 – 27,1 s | 05 Serviços (claro): grelha de cartões |
| 27,1 – 31,1 s | 06 Tecnologia: ecrã de gestão |
| 31,1 – 35,1 s | 07 Em números |
| 35,1 – 40,1 s | Chamada: «Vamos construir o futuro do seu negócio.» |
| 40,1 – 48,1 s | Colagem das cenas em painéis |
| 48,1 – 50 s | Logótipo final |

Números: só os publicados no site (kingdom-company/index.html, secção «Em números»):
+50 negócios atendidos, +6 anos de mercado, +13 mil alunos formados, +5 certificações; 4 áreas de serviço.

## Usar

```sh
node render.cjs quadros /tmp/q 2.9 10.6 25.9      # fotografias de instantes
node render.cjs video mudo.mp4 --escala 2         # 4K, sem som
scripts/finalizar.sh mudo.mp4 final.mp4           # junta a trilha
```

Pré-visualização no browser: abrir `index.html` (toca em tempo real) ou `index.html?t=12.5`.

## Licenças a confirmar

- Áudio (`audio/trilha-referencia.m4a`): tirado do vídeo de referência; confirmar a licença antes de publicar.
- Letras: Google Sans Flex e JetBrains Mono, ambas OFL.
