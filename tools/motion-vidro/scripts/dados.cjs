// Gera dados.js (caminhos do logótipo e ícones de vidro) a partir de icones.ts (scripts/icones_vidro.py) e de ../motion-institucional/src/marca/logo.ts.
// Uso: node scripts/dados.cjs <icones.ts> <logo.ts>
const fs = require('fs');
const strip = (s) => s
  .replace(/^\/\/.*$/gm, '')
  .replace(/^export type .*$/gm, '')
  .replace(/export const (\w+)\s*(:[^=]+)?=/g, 'const $1 =')
  .replace(/ as const;/g, ';');
const ic = strip(fs.readFileSync(process.argv[2], 'utf8'));
const lg = strip(fs.readFileSync(process.argv[3], 'utf8'));
fs.writeFileSync('dados.js', '// Gerado por scripts/dados.cjs: logótipo (docs/marca) e ícones («New Glass icon Set»). Não editar à mão.\n' + lg + '\n' + ic + '\n');
