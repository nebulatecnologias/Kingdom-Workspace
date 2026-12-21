# Instalar o Impeccable e o SkillUI noutra conta do Claude

Ficheiros nesta pasta:

| Ficheiro | Para quê |
|---|---|
| `impeccable.skill` | Skill Impeccable (v4.3.1) para claude.ai / app Claude |
| `impeccable-claude-code.zip` | Impeccable completo para Claude Code: skill, 4 agentes e os hooks de verificação |
| `ui-ux-pro-max.skill` | Skill UI/UX Pro Max (caso "Skill UI" seja esta) |
| `skillui-cli.zip` | Código-fonte do SkillUI (é uma ferramenta de linha de comandos, não uma skill) |

## Impeccable

### claude.ai / app Claude
1. Na outra conta, abra **Definições → Capacidades** e confirme que a execução de código está ligada.
2. Em **Skills**, carregue `impeccable.skill`. Em alternativa, abra o ficheiro numa conversa e clique em **Save skill**.
3. Peça, por exemplo: "Usa o impeccable para fazer uma auditoria a esta página".

Nota: na primeira utilização a skill descarrega um pequeno programa do GitHub para `~/.impeccable/bin/`. Se o ambiente de código dessa conta não tiver acesso à internet, as instruções de design funcionam na mesma, mas os comandos automáticos (`impeccable context`, `detect`) não correm.

### Claude Code
Opção A, a mais simples (oficial):
```
/plugin marketplace add pbakaus/impeccable
```
Depois abra `/plugin` e instale o Impeccable.

Opção B, com estes ficheiros: descompacte `impeccable-claude-code.zip` na raiz do projeto. Ficam criados `.claude/skills/impeccable/`, `.claude/agents/impeccable-*.md` e `.claude/settings.json` com os hooks. Se o projeto já tiver um `.claude/settings.json`, junte a parte `hooks` à mão em vez de substituir o ficheiro. Para usar em todos os projetos, copie a pasta `impeccable/` para `~/.claude/skills/` e os agentes para `~/.claude/agents/`.

Opção C: na raiz do projeto, `npx impeccable install`.

## SkillUI

O SkillUI não se instala na conta do Claude: é um programa que lê um site, repositório ou pasta e gera uma pasta com `SKILL.md` e `CLAUDE.md` com o design system desse site. Instala-se no computador (precisa do Node.js 18+):

```
npm install -g skillui
```

Usar:
```
skillui --url https://site-de-referencia.com
```

A pasta gerada pode ser aberta no Claude Code, ou compactada em zip e carregada como skill no claude.ai (Definições → Capacidades → Skills).

Para o modo "ultra" (capturas de ecrã e animações) também é preciso:
```
npm install playwright
npx playwright install chromium
```

`skillui-cli.zip` é o código-fonte (para quem quiser instalar sem o npm: descompactar, `npm install`, `npm run build`, `npm link`).

## UI/UX Pro Max

- **claude.ai:** carregue `ui-ux-pro-max.skill` em Definições → Capacidades → Skills.
- **Claude Code:** copie a pasta `.claude/skills/ui-ux-pro-max/` deste repositório para `~/.claude/skills/` ou para `.claude/skills/` do outro projeto.
