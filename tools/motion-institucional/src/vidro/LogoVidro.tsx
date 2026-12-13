import React from 'react';
import { PECAS, LOGO_NOME, LOGO_DESCRITOR, LOGO_VIEWBOX, LOGO_GLOBO } from '../marca/logo';
import { COR } from '../config/BrandConfig';
import { clamp, ease, mix } from '../lib/anim';

const W = LOGO_VIEWBOX.w;
const H = LOGO_VIEWBOX.h;
const GLOBO_XF = `translate(${LOGO_GLOBO.x} ${LOGO_GLOBO.y}) scale(${LOGO_GLOBO.escala})`;

/** As três formas do logótipo vertical (símbolo, nome e descritor), sem alterar a geometria. */
const Formas: React.FC<React.SVGProps<SVGPathElement> & { simbolo?: boolean }> = ({ simbolo = false, ...p }) => (
  <>
    <path d={PECAS.globo} transform={GLOBO_XF} fillRule="evenodd" {...p} />
    {!simbolo && <path d={LOGO_NOME} {...p} />}
    {!simbolo && <path d={LOGO_DESCRITOR} {...p} />}
  </>
);

const mascara = (simbolo: boolean) => {
  const g = `<path d="${PECAS.globo}" transform="${GLOBO_XF}" fill-rule="evenodd" fill="#fff"/>`;
  const resto = simbolo ? '' : `<path d="${LOGO_NOME}" fill="#fff"/><path d="${LOGO_DESCRITOR}" fill="#fff"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${g}${resto}</svg>`;
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
};
const MASCARA = { completo: mascara(false), simbolo: mascara(true) };

interface Props {
  largura: number;
  /** 0..1: 0 é vidro, 1 é o logótipo original (branco). A passagem é feita por uma faixa de luz. */
  luz: number;
  /** rotação 3D (graus) */
  rotY?: number;
  rotX?: number;
  id: string;
  /** espessura do vidro em camadas (px) */
  espessura?: number;
  cor?: string;
  style?: React.CSSProperties;
}

/**
 * Logótipo em vidro. Enquanto `luz` < 1 é uma peça de vidro com espessura (camadas em Z), que desfoca
 * o que está por trás. Uma faixa de luz atravessa-o da esquerda para a direita e, por onde passa,
 * deixa o logótipo original, numa só cor, como manda o manual de marca.
 */
export const LogoVidro: React.FC<Props> = ({ largura, luz, rotY = 0, rotX = 0, id, espessura = 14, cor = '#FFFFFF', style }) => {
  const altura = (largura * H) / W;
  const e = largura / W; // px por unidade do logótipo
  const p = clamp(luz);
  // a faixa percorre de -0.25 a 1.25 da largura
  const x = mix(-0.3, 1.3, ease.inOutCubic(p)) * W;
  const camadas = 7;
  const vidroVisivel = p < 1;
  return (
    <div
      style={{
        width: largura,
        height: altura,
        position: 'relative',
        transformStyle: 'preserve-3d',
        transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
        ...style,
      }}
    >
      {/* espessura: camadas de aresta recuadas em Z */}
      {vidroVisivel &&
        Array.from({ length: camadas }, (_, k) => (
          <svg
            key={k}
            width={largura}
            height={altura}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: 'absolute', inset: 0, overflow: 'visible', transform: `translateZ(${-((k + 1) / camadas) * espessura}px)`, opacity: 1 - p }}
          >
            <Formas fill={k === camadas - 1 ? 'rgba(111,103,214,0.22)' : 'none'} stroke="rgba(225,222,255,0.42)" strokeWidth={0.7 / e} />
          </svg>
        ))}
      {/* face de vidro: desfoca o que está atrás, recortada pela forma do logótipo */}
      {vidroVisivel && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(150deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.16) 48%, rgba(185,179,242,0.34) 100%)',
            backdropFilter: 'blur(10px) saturate(180%) brightness(1.15)',
            WebkitBackdropFilter: 'blur(10px) saturate(180%) brightness(1.15)',
            WebkitMaskImage: MASCARA.completo,
            WebkitMaskSize: '100% 100%',
            maskImage: MASCARA.completo,
            maskSize: '100% 100%',
          }}
        />
      )}
      <svg width={largura} height={altura} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id={`${id}-aresta`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor={COR.lavanda} stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={`${id}-faixa`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-original`}>
            {/* tudo à esquerda da faixa fica original */}
            <polygon points={`-40,-40 ${x - 20},-40 ${x + 20},${H + 40} -40,${H + 40}`} />
          </clipPath>
          <mask id={`${id}-forma`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={W + 40} height={H + 40}>
            <Formas fill="#fff" />
          </mask>
          <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>
        {/* arestas do vidro */}
        {vidroVisivel && <Formas fill="none" stroke={`url(#${id}-aresta)`} strokeWidth={1.4 / e} opacity={1 - p * 0.6} />}
        {/* logótipo original, revelado pela faixa */}
        <g clipPath={`url(#${id}-original)`}>
          <Formas fill={cor} />
        </g>
        {/* faixa de luz dentro da forma, e o seu halo fora dela */}
        {p > 0 && p < 1 && (
          <>
            <g mask={`url(#${id}-forma)`}>
              <polygon points={`${x - 34},-40 ${x + 6},-40 ${x + 46},${H + 40} ${x + 6},${H + 40}`} fill={`url(#${id}-faixa)`} />
            </g>
            <g filter={`url(#${id}-bloom)`} opacity={0.75 * Math.sin(p * Math.PI)}>
              <g mask={`url(#${id}-forma)`}>
                <polygon points={`${x - 40},-40 ${x + 10},-40 ${x + 50},${H + 40} ${x},${H + 40}`} fill="#fff" />
              </g>
            </g>
          </>
        )}
      </svg>
    </div>
  );
};
