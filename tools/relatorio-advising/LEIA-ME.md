# Relatório de Advising · O Conselheiro

O documento que o cliente recebe depois de uma sessão de Advising, nas cores e na
identidade d'O Conselheiro (paleta café, Google Sans e selo; ver `docs/oconselheiro/DESIGN.md`).

Segue a Tríade da Clareza da página O Conselheiro:

| Página | Conteúdo |
|---|---|
| Capa | Cliente, negócio e a ficha da sessão: data, duração, formato, local e próxima revisão |
| 01 Resumo | Contexto, o que o cliente trouxe, a decisão em causa, a conclusão principal, os pontos da conversa |
| 02 Raio-X | Pressão em cada frente, gargalos, pontos cegos e oportunidades |
| 03 Advising | (Opcional) a estrutura comercial desenhada em esboço a lápis: jornada do cliente com a oferta e o canal de vendas de cada fase. Depois: dor → solução → objectivo e meta → indicador; decisões; o que deixa de fazer; expectativas |
| 04 Plano de acção | Prioridades com nível de urgência, acções, responsável, prazo e «concluído quando» |
| Opcional | Os próximos 90 dias (calendário) e os indicadores, se houver `plano.calendario` ou `indicadores` |
| Opcional | Para ires mais longe: add-ons, próximo passo e contactos, se houver `addons`. Sem `addons`, a revisão (próximo passo, o que trazer, contactos) fecha a página do Plano de acção |

## Como gerar

1. Copiar `exemplo.json` para um ficheiro do cliente, por exemplo `clientes/ana-mabunda.json`,
   e preencher. Retirar `"exemplo": true` (ou pôr `false`): sem isso, o PDF leva a nota
   «Exemplo ilustrativo».
2. `python3 gerar.py clientes/ana-mabunda.json` cria `clientes/ana-mabunda.pdf`.
3. Se aparecer «AVISO: a página N passa … do limite», encurtar o texto dessa página.

Regras do conteúdo:

- Português de Moçambique (R43). `"tratamento": "tu"` para um cliente, `"voces"` para vários,
  `"informativo"` para um relatório em tom de documento, sem frases de conversa (muda os textos fixos
  do modelo; os textos do JSON escrevem-se já no tratamento certo).
- Opcionais: `resumo.pontos_chave` (pontos em destaque no Resumo; `objectivo`, `decisao` e `conclusao`
  podem faltar), `plano.titulo`/`titulo_em`, e `responsavel`/`prazo`/`concluido` em cada prioridade.
- Sem `addons`, o cartão da revisão no Plano de acção só aparece se houver `trazer`.
- A contra-capa leva o selo, o nome e os contactos de `fecho.contactos`.
- `sessao` aceita `data`, `horario`, `duracao`, `formato`, `local` e `revisao`; os que faltarem não
  aparecem na capa. `data_curta` (opcional) é a data do rodapé.
- `advising.jornada` (opcional) desenha a estrutura comercial: `titulo`, `titulo_em`, `leitura` e
  `etapas` (até três), cada uma com `fase`, `oferta`, `nota` e a lista `canal`.
- `urgencia` de cada prioridade: `urgente`, `alta`, `media` ou `baixa`; `quando` (opcional) diz
  quando começar. Sem `urgencia`, a prioridade mostra só o número.
- `fecho.quando` (opcional) é a data da revisão no fecho; por omissão usa `sessao.revisao`.
- `cliente.cabeca` (opcional) é o nome curto no topo das páginas; `advising.decisoes_titulo` (opcional)
  troca «Decisões tomadas na sessão».
- `pressao` de cada ponto do Raio-X vai de 0 a 100; a partir de 70 aparece a laranja.
- `gravidade` de cada gargalo: `alta`, `media` ou `baixa`.
- No calendário, `inicio` e `fim` são semanas (1 a 12) e `prioridade` dá a cor (1 a laranja).
- Os add-ons não levam preços: os valores seguem numa proposta. `recomendado: true` põe o selo
  «Recomendado para ti»; o campo `porque` explica a escolha.

Os ficheiros dos clientes (`clientes/`) não entram no repositório: são confidenciais.

Aspecto: as páginas a seguir à capa são numeradas («Página 1 de N»). Os cartões e a jornada são
desenhados como um esboço a lápis: a função `esbocar()` do modelo corre no Chromium antes de imprimir.

Formato A3 em paisagem (42 × 29,7 cm): `python3 gerar.py clientes/cliente.json --a3` cria
`clientes/cliente-a3.pdf`. A página é desenhada a 1/1,25 e impressa com escala 1,25. Cada página
interior tem uma faixa de cabeçalho (título à esquerda, introdução à direita) e um corpo em largura
total que desce até ao rodapé, com uma grelha própria por página:

- Resumo: pontos-chave lado a lado e pontos abordados em duas colunas. Se houver cartões de
  objectivo ou conclusão, os pontos abordados passam para uma página própria.
- Raio-X: frentes, pontos cegos e oportunidades à esquerda; gargalos à direita.
- Jornada: o desenho em grande, com «O que deixam de fazer» e as expectativas ao lado.
- Dor → solução: a tabela em largura total. Sem jornada, as decisões e as expectativas ganham uma
  página própria.
- Plano: as prioridades em colunas, da esquerda para a direita.

A letra foi pensada para impressão: nada fica abaixo de 9 pt no modelo (11 pt no papel) e o texto
corrido anda pelos 11–12 pt (14–15 pt no papel). O gerador avisa quando algum texto passa da página
ou entra na margem do rodapé.

## Email de seguimento (R44)

Depois de cada sessão, o relatório segue por email, de
«Shelton Douglas · O Conselheiro <oconselheiro@kingdomcompany.co.za>» (domínio verificado na Resend).

1. Juntar ao JSON do cliente o bloco `email` (ver `exemplo.json`): `para`, `assunto`, `previa` (a
   linha que aparece antes de abrir), `saudacao`, `antes` e `depois` (parágrafos antes e depois do
   cartão do relatório) e `fecho`. A data da sessão e a da revisão vêm de `sessao`.
2. `python3 gerar.py clientes/cliente.json` cria o PDF A4 vertical.
3. `python3 seguimento.py clientes/cliente.json` cria `cliente-email.html` (para enviar),
   `cliente-email-previa.html` (para ver no browser) e `cliente-email.txt`.
4. Mostrar ao Shelton o email e o PDF. Só depois da confirmação, enviar pela Resend com o PDF em
   anexo e «Responder para» shelton.d@kingdomcompany.co.za.
5. Registar a sessão e a revisão na Agenda d'O Conselheiro. O processo completo está na skill
   `.claude/skills/conselheiro/SKILL.md`.

O modelo está em `email/modelo.html`: faixa café com o logótipo, cartão do relatório com a próxima
revisão, assinatura com a foto e o selo, e rodapé. As imagens vão dentro do email: na Resend,
anexá-las com `url` e `contentId` (o gerador mostra os valores), além do PDF.
