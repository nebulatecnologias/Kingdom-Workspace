# Kingdom Company — vídeo institucional (motion design)

Vídeo institucional de cerca de 60 segundos (65 s com o fecho), 16:9, 30 fps, feito em
[Remotion](https://www.remotion.dev) com React e TypeScript. Composição em 1920×1080;
a exportação final usa `--scale=2` para sair em 3840×2160 (4K).

Narrativa: Identidade → Desafios → Solução → Serviços → Transformação → Ação.

| Cena | Tempo | Componente |
|---|---|---|
| Abertura e revelação do logótipo | 0–8 s | `src/scenes/IntroLogoReveal.tsx` |
| O problema | 8–21 s | `src/scenes/ProblemSequence.tsx` |
| A solução | 21–29 s | `src/scenes/SolutionMorph.tsx` |
| Serviços (cartões 3D) | 29–44 s | `src/scenes/ServicesCardStack.tsx` + `src/components/ServiceCard.tsx` |
| Caso de uso (cenário ilustrativo) | 44–54 s | `src/scenes/UseCaseTransformation.tsx` |
| Chamada à ação e fecho | 54–65 s | `src/scenes/CallToAction.tsx` |

Todo o conteúdo vem do site www.kingdomcompany.co.za. O vídeo não mostra números,
clientes nem resultados: o caso de uso é um cenário ilustrativo.

## Instalar

Requer Node 18 ou mais recente.

```bash
cd tools/motion-institucional
npm install
```

### Letra (não incluída no repositório)

O vídeo usa a Google Sans 400, 500 e 700. Os ficheiros não estão no repositório.
Coloque-os em `public/fonts/` com estes nomes:

```
public/fonts/gs400.ttf
public/fonts/gs500.ttf
public/fonts/gs700.ttf
```

### Fotografias (opcionais)

O vídeo tem três lugares para fotografias. Se o ficheiro existir, entra; se não existir, a cena
usa o fundo da marca.

| Ficheiro | Onde aparece |
|---|---|
| `public/imagens/deserto.jpg` | Janela atrás do último cartão de serviços e abertura do caso de uso («uma empresa com potencial, mas sem direção») |
| `public/imagens/lago.jpg` | Dentro da grelha organizada do caso de uso («Mais clareza…») |
| `public/imagens/montanha.jpg` | Atrás de «Vamos construir o futuro do seu negócio» |

Use JPEG de qualidade 90 com até 2400 px de largura. Confirme que tem direitos de uso
de cada imagem.

## Pré-visualizar

```bash
npm run estudio      # abre o Remotion Studio no navegador
npm run still -- --frame=150 out/quadro.png   # um quadro isolado
```

Num ambiente sem Chrome instalado, indique o executável com
`REMOTION_CHROME=/caminho/para/chrome-headless-shell`.

## Exportar

```bash
npm run render              # 4K, com locução  → out/kingdom-company-institucional-4k.mp4
npm run render:hd           # 1080p, com locução
npm run render:sem-locucao  # 4K, só música e efeitos
```

Depois de exportar, normalize o som (−14 LUFS, pico −1 dBFS) sem voltar a codificar a imagem:

```bash
scripts/finalizar.sh out/kingdom-company-institucional-4k.mp4 out/kingdom-company-institucional-4k-final.mp4
```

O 4K leva cerca de 15 a 20 minutos numa máquina de 4 núcleos.

Para verificar, `scripts/folha.sh video.mp4 folha.png "1 5 9 …"` faz uma folha de contacto
com quadros nos segundos indicados.

## Onde mudar as coisas

- **`src/config/BrandConfig.ts`**: cores, letra, textos de todas as cenas, os quatro
  problemas, as palavras da solução, os **serviços** (lista editável: número, área, título,
  benefício, itens e ilustração), o caso de uso e os contactos da chamada à ação.
- **`src/config/timeline.ts`**: duração total, início e fim de cada cena, tempos da locução,
  da música e de cada efeito sonoro (com volume).
- **`src/components/`**: tipografia animada (`AnimatedTypography`), fundos, partículas, grão
  e fotografias (`BackgroundEffects`), logótipo e globo (`GlobeLogo`), os 24 elementos que se
  transformam entre o caos e a ordem (`CampoElementos`) e o cartão de serviço (`ServiceCard`).
- **`src/audio/AudioTrack.tsx`**: mistura das faixas, com a música a baixar debaixo da voz.

Para mudar um serviço, edite o objeto em `SERVICOS`. Se mudar o número de serviços, ajuste
também `CARTAS` em `timeline.ts`.

## Som

A música, os efeitos e a locução foram gerados na ElevenLabs e estão em `public/audio/`.
Para os gerar de novo (por exemplo, depois de mudar um texto da locução), apague o ficheiro em
causa e execute:

```bash
ELEVENLABS_API_KEY=… python3 scripts/gerar_audio.py locucao   # ou efeitos, musica, tudo
```

Os textos da locução estão em `scripts/gerar_audio.py`. Se a duração de uma frase mudar,
ajuste os tempos em `LOCUCAO` (`timeline.ts`).

Notas:

- A chave usada não tinha acesso ao gerador de música da ElevenLabs, por isso as três faixas
  musicais foram feitas com o gerador de efeitos sonoros. Pode trocá-las por música licenciada
  com os mesmos nomes de ficheiro.
- A voz é do modelo multilingue. O sotaque pode não ser português europeu. Para uma voz final,
  grave um locutor e substitua os ficheiros `l1.mp3` a `l7.mp3`.
- `npm run render:sem-locucao` exporta a versão sem voz, para legendar ou gravar outra locução.
