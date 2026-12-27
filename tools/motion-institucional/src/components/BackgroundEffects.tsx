import React from 'react';
import { AbsoluteFill, Img, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { COR } from '../config/BrandConfig';
import { aleatorio, deriva } from '../lib/anim';

type Paleta = 'noite' | 'marfim' | 'indigo';

const PALETAS: Record<Paleta, { base: string; manchas: { cor: string; x: number; y: number; r: number; a: number }[] }> = {
  noite: {
    base: COR.noite,
    manchas: [
      { cor: '43,40,80', x: 30, y: 30, r: 70, a: 0.95 },
      { cor: '91,82,201', x: 75, y: 70, r: 55, a: 0.28 },
      { cor: '111,103,214', x: 20, y: 85, r: 45, a: 0.16 },
    ],
  },
  marfim: {
    base: COR.marfim,
    manchas: [
      { cor: '239,237,251', x: 50, y: 20, r: 70, a: 1 },
      { cor: '185,179,242', x: 25, y: 105, r: 55, a: 0.55 },
      { cor: '185,179,242', x: 80, y: 110, r: 50, a: 0.5 },
      { cor: '111,103,214', x: 55, y: 120, r: 40, a: 0.25 },
    ],
  },
  indigo: {
    base: '#17152C',
    manchas: [
      { cor: '43,40,80', x: 50, y: 40, r: 80, a: 1 },
      { cor: '91,82,201', x: 18, y: 25, r: 50, a: 0.45 },
      { cor: '111,103,214', x: 85, y: 80, r: 45, a: 0.35 },
      { cor: '255,82,26', x: 70, y: 115, r: 35, a: 0.12 },
    ],
  },
};

/** Fundo com manchas de luz que derivam devagar (gradientes radiais, sem filtros caros). */
export const Aurora: React.FC<{ paleta: Paleta; t: number; intensidade?: number; style?: React.CSSProperties }> = ({
  paleta,
  t,
  intensidade = 1,
  style,
}) => {
  const p = PALETAS[paleta];
  const camadas = p.manchas
    .map((m, i) => {
      const x = m.x + deriva(t * 0.35, i + 1) * 7;
      const y = m.y + deriva(t * 0.3, i + 7) * 6;
      return `radial-gradient(${m.r}% ${m.r * 1.2}% at ${x}% ${y}%, rgba(${m.cor},${m.a * intensidade}) 0%, rgba(${m.cor},0) 100%)`;
    })
    .join(',');
  return <AbsoluteFill style={{ background: `${camadas}, ${p.base}`, ...style }} />;
};

/** Grão de filme animado: a textura muda de posição em cada fotograma. */
export const Grao: React.FC<{ opacidade?: number }> = ({ opacidade = 0.07 }) => {
  const frame = useCurrentFrame();
  const r = aleatorio(frame * 31 + 7);
  const x = Math.floor(r() * 200);
  const y = Math.floor(r() * 200);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'overlay', opacity: opacidade, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: -200,
          backgroundImage: `url(${staticFile('textura/grao.png')})`,
          backgroundSize: '256px 256px',
          transform: `translate(${-x}px, ${-y}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Vinheta: React.FC<{ forca?: number }> = ({ forca = 0.55 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(120% 95% at 50% 50%, rgba(0,0,0,0) 55%, rgba(5,4,14,${forca}) 100%)`,
    }}
  />
);

/**
 * Partículas que convergem para um ponto. `atracao` vai de 0 (à deriva) a 1 (todas no centro).
 */
export const Particulas: React.FC<{
  t: number;
  atracao: number;
  quantidade?: number;
  cx?: number;
  cy?: number;
  cor?: string;
  opacidade?: number;
}> = ({ t, atracao, quantidade = 90, cx = 960, cy = 540, cor = '185,179,242', opacidade = 1 }) => {
  const r = aleatorio(42);
  const pontos = Array.from({ length: quantidade }, (_, i) => {
    const ang = r() * Math.PI * 2;
    const dist = 260 + r() * 900;
    const tam = 1.2 + r() * 3.2;
    const vel = 0.15 + r() * 0.35;
    const brilho = 0.35 + r() * 0.65;
    const tipo = r() > 0.82 ? 'traco' : 'ponto';
    return { ang, dist, tam, vel, brilho, tipo, i };
  });
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: opacidade }}>
      {pontos.map((p) => {
        const a = p.ang + t * p.vel * 0.25;
        const d = p.dist * (1 - atracao) + 6 * atracao;
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d * 0.62;
        const alfa = p.brilho * (0.25 + 0.75 * atracao) * (1 - Math.max(0, atracao - 0.92) * 12.5);
        if (p.tipo === 'traco') {
          // traços orientados para o centro: alongam com a velocidade da convergência
          const comp = 8 + 70 * atracao * (1 - atracao) * 4;
          const dx = Math.cos(a) * comp;
          const dy = Math.sin(a) * comp * 0.62;
          return (
            <line
              key={p.i}
              x1={x}
              y1={y}
              x2={x + dx}
              y2={y + dy}
              stroke={`rgba(${cor},${Math.max(0, alfa)})`}
              strokeWidth={p.tam * 0.6}
              strokeLinecap="round"
            />
          );
        }
        return <circle key={p.i} cx={x} cy={y} r={p.tam} fill={`rgba(${cor},${Math.max(0, alfa)})`} />;
      })}
    </svg>
  );
};

/** Moldura com as linhas-guia da grelha (detalhe editorial discreto). */
export const Grelha: React.FC<{ cor: string; opacidade: number }> = ({ cor, opacidade }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: opacidade }}>
    {[240, 480, 720, 960, 1200, 1440, 1680].map((x) => (
      <line key={x} x1={x} y1={0} x2={x} y2={1080} stroke={cor} strokeWidth={1} />
    ))}
    {[270, 540, 810].map((y) => (
      <line key={y} x1={0} y1={y} x2={1920} y2={y} stroke={cor} strokeWidth={1} />
    ))}
  </svg>
);

export const FundoImagem: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }} />
);

/** Fotografias opcionais em public/imagens: o vídeo funciona com e sem elas. */
export const FOTOS = {
  deserto: 'imagens/deserto.jpg',
  lago: 'imagens/lago.jpg',
  montanha: 'imagens/montanha.jpg',
} as const;

export const temFoto = (caminho: string) => getStaticFiles().some((f) => f.name === caminho);

/** Fotografia em ecrã inteiro com movimento lento de câmara (Ken Burns) e gradação de cor. */
export const Fotografia: React.FC<{
  src: string;
  progresso: number; // 0..1 ao longo do tempo em que está visível
  escala?: [number, number];
  deslocar?: [number, number]; // px em x e y ao longo do movimento
  origem?: string;
  sombra?: string; // camada de cor por cima (gradientes)
  style?: React.CSSProperties;
}> = ({ src, progresso, escala = [1.12, 1.0], deslocar = [0, 0], origem = '50% 50%', sombra, style }) => (
  <AbsoluteFill style={{ overflow: 'hidden', ...style }}>
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transformOrigin: origem,
        transform: `translate(${deslocar[0] * progresso}px, ${deslocar[1] * progresso}px) scale(${escala[0] + (escala[1] - escala[0]) * progresso})`,
      }}
    />
    {sombra && <AbsoluteFill style={{ background: sombra }} />}
  </AbsoluteFill>
);

export const SOMBRA_DESERTO =
  'linear-gradient(90deg, rgba(14,12,31,0.7) 0%, rgba(14,12,31,0.35) 50%, rgba(14,12,31,0.05) 100%)';
