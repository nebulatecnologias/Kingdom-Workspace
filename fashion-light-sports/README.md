# Fashion Light Sports: modelos de post

Os três formatos aprovados, em 2160×2700 e fundo `#F5F5F5`:

| Formato | Conteúdo |
|---|---|
| `venda` | O par em destaque, tamanhos, preço, promoção e entrega imediata |
| `exibicao` | SNKRS OF THE WEEK, sapatilha de lado, nome e cores |
| `angulos` | Três painéis de pormenor, sapatilha de lado, logo e descrição |

## Gerar as artes

Precisa de Node com `playwright`.

```bash
node gerar.js adidas-sambae
```

As três imagens ficam em `saida/`.

## Produto novo

1. Preparar as fotos: o par em perspectiva, a parte de trás e a sapatilha de lado, com fundo claro. Precisa de Python com `numpy`, `opencv-python-headless`, `onnxruntime` e `pillow`. Na primeira vez descarrega dois modelos de IA (cerca de 290 MB) para `modelos-ia/`. Demora 3 a 4 minutos por produto.

```bash
python3 preparar.py nome-do-produto par=par.jpg tras=tras.jpg lado=lado.jpg
```

2. Copiar `produtos/adidas-sambae/produto.json` para a pasta do produto e mudar os dados:
   - `preco`: com milhares, por exemplo `"2.800"`.
   - `etiqueta` (opcional): palavra por baixo do preço, por exemplo `"ATACADO"`. Sem ela fica `PROMOÇÃO`.
   - `descricao`: três linhas de 60 a 65 letras cada. O comando avisa se uma linha for comprida ou curta demais.
   - `escuro`: `true` em calçado preto. A sapatilha passa a ter uma sombra suave sobre as letras e os painéis.
   - `paineis`: o pormenor que cada painel mostra. `x` e `y` são o centro, de 0 a 1 na foto recortada; `zoom` maior aproxima mais.
3. Correr `node gerar.js nome-do-produto` e ver as três artes antes de publicar.

O WhatsApp, o perfil e a cor do fundo mudam-se no início de `modelos.js`.

## Notas

- As letras em `fontes/` têm licença SIL OFL 1.1.
- No Adidas Sambae, a palavra "adidas" da etiqueta em `lado.webp` foi corrigida à mão, porque a ampliação a deformou. Vale a pena conferir as letras pequenas em cada produto novo.
