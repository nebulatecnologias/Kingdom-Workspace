import React, { useMemo } from 'react';
import { getLength } from '@remotion/paths';
import { PECAS, LOGO_NOME, LOGO_DESCRITOR, LOGO_VIEWBOX, LOGO_GLOBO, GLOBO_VIEWBOX } from '../marca/logo';
import { clamp, ease, prog } from '../lib/anim';

const ORDEM_TRACADO = ['anel', 'eixo', 'equador', 'meridianos', 'meias', 'estrela'] as const;

interface GloboProps {
  /** 0..1: os contornos das peças desenham-se, em sequência sobreposta */
  tracado: number;
  /** 0..1: o símbolo original preenche-se por cima dos contornos */
  preenchimento: number;
  cor?: string;
  corTraco?: string;
  espessura?: number;
  brilho?: number;
}

/**
 * Símbolo do globo. Os contornos usam as peças de docs/marca/globo/pecas.json;
 * o preenchimento final é o caminho original do logótipo, sem alterar a geometria.
 */
export const GloboPecas: React.FC<GloboProps> = ({
  tracado,
  preenchimento,
  cor = '#FFFFFF',
  corTraco = '#B9B3F2',
  espessura = 2.2,
  brilho = 0,
}) => {
  const comprimentos = useMemo(() => Object.fromEntries(ORDEM_TRACADO.map((k) => [k, getLength(PECAS[k])])), []);
  const n = ORDEM_TRACADO.length;
  return (
    <g>
      {ORDEM_TRACADO.map((k, i) => {
        const inicio = (i / n) * 0.55;
        const p = ease.inOutCubic(prog(tracado, inicio, inicio + 0.45));
        const L = comprimentos[k];
        return (
          <path
            key={k}
            d={PECAS[k]}
            fill="none"
            stroke={corTraco}
            strokeWidth={espessura}
            strokeLinejoin="round"
            strokeDasharray={`${L} ${L}`}
            strokeDashoffset={L * (1 - p)}
            opacity={clamp(p * 3) * (1 - preenchimento * 0.85)}
            style={{ filter: brilho > 0 ? `drop-shadow(0 0 ${brilho}px ${corTraco})` : undefined }}
          />
        );
      })}
      <path d={PECAS.globo} fill={cor} fillRule="evenodd" opacity={preenchimento} />
    </g>
  );
};

/** Só o símbolo, num SVG próprio com o tamanho pedido. */
export const Globo: React.FC<GloboProps & { tamanho: number; style?: React.CSSProperties }> = ({
  tamanho,
  style,
  ...resto
}) => (
  <svg
    width={tamanho}
    height={tamanho}
    viewBox={`0 0 ${GLOBO_VIEWBOX} ${GLOBO_VIEWBOX}`}
    style={{ overflow: 'visible', ...style }}
  >
    <GloboPecas {...resto} />
  </svg>
);

interface LogoProps extends GloboProps {
  largura: number;
  /** 0..1 revelação do nome por máscara vertical */
  nome: number;
  /** 0..1 revelação do descritor */
  descritor: number;
  style?: React.CSSProperties;
  idMascara: string;
}

/** Logótipo vertical completo (símbolo, nome e descritor), fiel ao ficheiro do manual de marca. */
export const LogoVertical: React.FC<LogoProps> = ({ largura, nome, descritor, style, idMascara, cor = '#FFFFFF', ...g }) => {
  const altura = (largura * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  const pn = ease.outExpo(nome);
  const pd = ease.outCubic(descritor);
  return (
    <svg
      width={largura}
      height={altura}
      viewBox={`0 0 ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
      style={{ overflow: 'visible', ...style }}
    >
      <defs>
        <clipPath id={`${idMascara}-nome`}>
          <rect x={-10} y={140} width={LOGO_VIEWBOX.w + 20} height={46} />
        </clipPath>
        <clipPath id={`${idMascara}-desc`}>
          <rect x={-10} y={192} width={LOGO_VIEWBOX.w + 20} height={24} />
        </clipPath>
      </defs>
      <g transform={`translate(${LOGO_GLOBO.x} ${LOGO_GLOBO.y}) scale(${LOGO_GLOBO.escala})`}>
        <GloboPecas {...g} cor={cor} espessura={(g.espessura ?? 2.2) / LOGO_GLOBO.escala / 2} />
      </g>
      <g clipPath={`url(#${idMascara}-nome)`}>
        <path d={LOGO_NOME} fill={cor} transform={`translate(0 ${(1 - pn) * 44})`} opacity={clamp(pn * 3)} />
      </g>
      <g clipPath={`url(#${idMascara}-desc)`}>
        <path d={LOGO_DESCRITOR} fill={cor} transform={`translate(0 ${(1 - pd) * 22})`} opacity={pd} />
      </g>
    </svg>
  );
};

// Centro da estrela no sistema do logótipo vertical (para o push-in da câmara).
export const CENTRO_ESTRELA = { x: LOGO_GLOBO.x + 240 * LOGO_GLOBO.escala, y: LOGO_GLOBO.y + 240 * LOGO_GLOBO.escala };
