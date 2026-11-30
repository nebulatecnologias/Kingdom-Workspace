# O Despertar · Dashboard da bilheteira

Dashboard das vendas de ingressos de O Despertar a partir da exportação de participantes da bilheteira online (`attendees-as-of-….xlsx`), no mesmo estilo do dashboard da equipa de vendas.

Mostra: resumo (ingressos, receita, pedidos), picos de vendas com leitura automática de cada pico, calendário com raio-x de cada dia, dia da semana × hora de compra, ritmo acumulado com previsão até ao evento, tipos de ingresso e efeito das promoções, compradores (tamanho do pedido, recompras, operadora) e recomendações de estratégia calculadas a partir dos dados.

## Atualizar com uma exportação nova

```bash
python3 projetos/o-despertar-bilheteira/construir.py caminho/attendees-as-of-DD-MM-AAAA-HH.MM.am.xlsx
```

Gera `index.html` (uma página só, com os dados e o logo embutidos). A data da exportação lê-se do nome do ficheiro.

Para a secção **Buscar compradores** (nome, email, WhatsApp, bilhete, data e check-in de cada ingresso), junte `--compradores` e indique uma pasta fora do repositório:

```bash
python3 projetos/o-despertar-bilheteira/construir.py attendees.xlsx /tmp/publicar/index.html --compradores
```

Isto cria também `compradores.json`, que se publica junto à página no artefacto privado. Sem esse ficheiro, a secção mostra um aviso e o resto do dashboard funciona igual.

| Ficheiro | Para quê |
|---|---|
| `modelo.html` | Página do dashboard, com `__DADOS__` e `__LOGO__` por preencher. |
| `construir.py` | Lê a planilha e preenche o modelo. |
| `index.html` | Resultado publicado. |
| `logo-azul.png` | Logo "o Despertar" do cartaz. |

## Privacidade

O HTML não leva nomes, emails nem telefones: só data e hora, tipo, preço, um número de pedido, um número de comprador (derivado do email, sem o guardar) e a operadora do número. Os dados pessoais ficam só em `compradores.json`, que o `.gitignore` desta pasta exclui. Não coloque esse ficheiro nem a planilha original no repositório, e partilhe o artefacto só com quem acompanha a campanha.
