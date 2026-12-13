import React from 'react';
import { ICONES, NoIcone, NomeIcone } from './icones';
import { COR } from '../config/BrandConfig';

type Tipo = 'fundo' | 'vidro' | 'detalhe' | 'traco';

const desenhar = (nos: NoIcone[], tipos: Tipo[], preencher: (k: Tipo) => React.SVGProps<SVGPathElement>, chave = ''): React.ReactNode[] =>
  nos.flatMap((n, i) => {
    if (n.t === 'g') {
      const filhos = desenhar(n.c ?? [], tipos, preencher, `${chave}${i}-`);
      return filhos.length ? [<g key={chave + i} transform={n.xf}>{filhos}</g>] : [];
    }
    const k = n.k as Tipo;
    if (!tipos.includes(k)) return [];
    return [<path key={chave + i} transform={n.xf} d={n.d} {...preencher(k)} strokeWidth={k === 'traco' ? n.w ?? 2 : undefined} />];
  });

const PALETAS = {
  laranja: ['#FF8A57', COR.laranja, COR.brasa],
  violeta: [COR.lavanda, COR.luz, COR.violeta],
} as const;

interface Props {
  nome: NomeIcone;
  tamanho: number;
  id: string;
  paleta?: keyof typeof PALETAS;
  /** deslocamento da camada de vidro em relação à de cor (px no sistema de 150), dá profundidade */
  paralaxe?: [number, number];
  style?: React.CSSProperties;
}

/**
 * Ícone de vidro do conjunto «New Glass icon Set», com as cores da marca.
 * A forma de cor fica por trás; a forma da frente é vidro fosco: mostra a de trás desfocada,
 * com um véu branco e uma aresta de luz.
 */
export const IconeVidro: React.FC<Props> = ({ nome, tamanho, id, paleta = 'laranja', paralaxe = [0, 0], style }) => {
  const nos = ICONES[nome];
  const [c0, c1, c2] = PALETAS[paleta];
  const cor = { fill: `url(#${id}-cor)` };
  const fundo = desenhar(nos, ['fundo'], () => cor, 'f');
  const fundoDesfocado = desenhar(nos, ['fundo'], () => cor, 'd');
  const [px, py] = paralaxe;
  return (
    <svg width={tamanho} height={tamanho} viewBox="-10 -10 170 170" style={{ overflow: 'visible', ...style }}>
      <defs>
        <linearGradient id={`${id}-cor`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.5" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <linearGradient id={`${id}-veu`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.72" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`${id}-aresta`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
        </linearGradient>
        <filter id={`${id}-desfoque`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${id}-sombra`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <mask id={`${id}-vidro`} maskUnits="userSpaceOnUse" x={-40} y={-40} width={230} height={230}>
          <g transform={`translate(${px} ${py})`}>{desenhar(nos, ['vidro'], () => ({ fill: '#fff' }), 'c')}</g>
        </mask>
      </defs>
      {/* sombra colorida no chão */}
      <g opacity={0.35} transform="translate(4 10)" filter={`url(#${id}-sombra)`}>
        {fundo}
      </g>
      <g>{fundo}</g>
      {/* vidro: a cor de trás desfocada, recortada pela forma da frente, com véu branco */}
      <g mask={`url(#${id}-vidro)`}>
        <rect x={-20} y={-20} width={190} height={190} fill="#fff" opacity={0.18} />
        <g filter={`url(#${id}-desfoque)`}>{fundoDesfocado}</g>
        <g transform={`translate(${px} ${py})`}>{desenhar(nos, ['vidro'], () => ({ fill: `url(#${id}-veu)` }), 'v')}</g>
      </g>
      <g transform={`translate(${px} ${py})`}>
        {desenhar(nos, ['vidro'], () => ({ fill: 'none', stroke: `url(#${id}-aresta)`, strokeWidth: 1.3 }), 'a')}
        {desenhar(nos, ['detalhe'], () => ({ fill: '#fff' }), 'x')}
        {desenhar(nos, ['traco'], () => ({ fill: 'none', stroke: '#fff' }), 't')}
      </g>
    </svg>
  );
};
