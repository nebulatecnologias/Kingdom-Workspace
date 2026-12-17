# Relatório de Advising · O Conselheiro

O documento que o cliente recebe depois de uma sessão de Advising, nas cores e na
identidade d'O Conselheiro (paleta café, Google Sans e selo; ver `docs/oconselheiro/DESIGN.md`).

Segue a Tríade da Clareza da página O Conselheiro:

| Página | Conteúdo |
|---|---|
| 1 | Capa: cliente, negócio, data, formato, duração, data da próxima revisão |
| 2 | A sessão em resumo: contexto, o que o cliente trouxe, a decisão em causa, a conclusão principal, os pontos da conversa |
| 3 | 01 Raio-X: pressão nos cinco pontos (Vendas, Equipa, Processos, Delegação, Direcção), gargalos, pontos cegos e oportunidades |
| 4 | 02 Advising: dor → solução → objectivo e meta → indicador; decisões tomadas; o que deixa de fazer |
| 5 | 03 Plano: três prioridades com acções, responsável, prazo e «concluído quando»; expectativas realistas |
| 6 | Os próximos 90 dias (calendário) e os indicadores a acompanhar; recursos e o que trazer à revisão |
| 7 | Para ires mais longe: add-ons (sessão de revisão, Founders, Tracktion, serviços da Kingdom Company), próximo passo e contactos |

## Como gerar

1. Copiar `exemplo.json` para um ficheiro do cliente, por exemplo `clientes/ana-mabunda.json`,
   e preencher. Retirar `"exemplo": true` (ou pôr `false`): sem isso, o PDF leva a nota
   «Exemplo ilustrativo».
2. `python3 gerar.py clientes/ana-mabunda.json` cria `clientes/ana-mabunda.pdf`.
3. Se aparecer «AVISO: a página N passa … do limite», encurtar o texto dessa página.

Regras do conteúdo:

- Português de Moçambique (R43). `"tratamento": "tu"` para um cliente, `"voces"` para vários
  (muda os textos fixos do modelo; os textos do JSON escrevem-se já no tratamento certo).
- `sessao` aceita `data`, `formato`, `duracao` e `revisao`; os que faltarem não aparecem na capa.
- `cliente.cabeca` (opcional) é o nome curto no topo das páginas; `advising.decisoes_titulo` (opcional)
  troca «Decisões tomadas na sessão».
- `pressao` de cada ponto do Raio-X vai de 0 a 100; a partir de 70 aparece a laranja.
- `gravidade` de cada gargalo: `alta`, `media` ou `baixa`.
- No calendário, `inicio` e `fim` são semanas (1 a 12) e `prioridade` dá a cor (1 a laranja).
- Os add-ons não levam preços: os valores seguem numa proposta. `recomendado: true` põe o selo
  «Recomendado para ti»; o campo `porque` explica a escolha.

Os ficheiros dos clientes (`clientes/`) não entram no repositório: são confidenciais.
