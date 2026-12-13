import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COR } from '../config/BrandConfig';
import { clamp, deriva, ease, mix, prog } from '../lib/anim';

export type Tema = 'escuro' | 'claro';

/** Mistura duas cores hexadecimais. */
export const misturar = (a: string, b: string, p: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], p))).join(',')})`;
};

// ---------------------------------------------------------------- fundo

const Mancha: React.FC<{ x: number; y: number; r: number; cor: string; opacidade: number }> = ({ x, y, r, cor, opacidade }) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${cor} 0%, transparent 68%)`,
      opacity: opacidade,
    }}
  />
);

const FundoEscuro: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 18% 10%, #1F1B4A 0%, ${COR.noite} 55%, #07060F 100%)` }}>
    <Mancha x={380 + deriva(t * 0.4, 1) * 160} y={260 + deriva(t * 0.4, 2) * 90} r={620} cor={COR.violeta} opacidade={0.55} />
    <Mancha x={1560 + deriva(t * 0.35, 3) * 140} y={820 + deriva(t * 0.35, 4) * 80} r={560} cor={COR.luz} opacidade={0.32} />
    <Mancha x={1180 + deriva(t * 0.3, 5) * 200} y={160 + deriva(t * 0.3, 6) * 60} r={360} cor={COR.laranja} opacidade={0.12} />
  </AbsoluteFill>
);

const FundoClaro: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: `linear-gradient(135deg, #FFFFFF 0%, ${COR.realce} 45%, #DCD8F7 100%)` }}>
    <Mancha x={1500 + deriva(t * 0.4, 7) * 160} y={300 + deriva(t * 0.4, 8) * 80} r={640} cor={COR.lavanda} opacidade={0.7} />
    <Mancha x={360 + deriva(t * 0.35, 9) * 140} y={880 + deriva(t * 0.35, 10) * 70} r={560} cor="#C9C4F6" opacidade={0.75} />
    <Mancha x={900 + deriva(t * 0.3, 11) * 180} y={520} r={420} cor="#FFFFFF" opacidade={0.8} />
  </AbsoluteFill>
);

/**
 * Fundo do vídeo. `claro` vai de 0 (noite) a 1 (vidro claro); a passagem é uma diagonal,
 * como na imagem de referência, e não um cruzamento de cores.
 */
export const Fundo: React.FC<{ t: number; claro: number }> = ({ t, claro }) => {
  const p = ease.inOutCubic(clamp(claro));
  // a fronteira é uma diagonal que varre da esquerda para a direita
  const a = mix(-10, 145, p); // x no topo, em %
  const b = a - 45; // x em baixo, em %
  return (
    <AbsoluteFill>
      <FundoEscuro t={t} />
      {p > 0 && (
        <AbsoluteFill style={{ clipPath: `polygon(-50% 0, ${a}% 0, ${b}% 100%, -50% 100%)` }}>
          <FundoClaro t={t} />
        </AbsoluteFill>
      )}
      {p > 0 && p < 1 && (
        // aresta luminosa da diagonal
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: Math.sin(p * Math.PI) }}>
          <defs>
            <filter id="aresta-fundo" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <line x1={(a / 100) * 1920} y1={0} x2={(b / 100) * 1920} y2={1080} stroke={COR.lavanda} strokeWidth={36} filter="url(#aresta-fundo)" />
          <line x1={(a / 100) * 1920} y1={0} x2={(b / 100) * 1920} y2={1080} stroke="#fff" strokeWidth={2} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Grão fino por cima de tudo, para o vidro não parecer plástico. */
export const GraoVidro: React.FC<{ semente: number; opacidade?: number }> = ({ semente, opacidade = 0.05 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity: opacidade, mixBlendMode: 'overlay' }}>
    <svg width="100%" height="100%">
      <filter id="grao-vidro">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={semente % 97} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grao-vidro)" />
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- vidro

interface PainelProps {
  largura: number;
  altura: number;
  raio?: number;
  tema: Tema;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  /** posição do reflexo especular (0..1) que atravessa o painel; omitir para não mostrar */
  reflexo?: number;
  /** 0..1: quanto o painel é vidro (1) ou transparente (0) */
  opacidade?: number;
  desfoque?: number;
}

/** Painel de vidro fosco: desfoca o que está por trás, com aresta de luz e sombra suave. */
export const PainelVidro: React.FC<PainelProps> = ({
  largura,
  altura,
  raio = 36,
  tema,
  style,
  children,
  reflexo,
  opacidade = 1,
  desfoque = 26,
}) => {
  const escuro = tema === 'escuro';
  return (
    <div
      style={{
        position: 'absolute',
        width: largura,
        height: altura,
        borderRadius: raio,
        background: escuro
          ? `linear-gradient(140deg, rgba(255,255,255,${0.17 * opacidade}) 0%, rgba(255,255,255,${0.05 * opacidade}) 55%, rgba(185,179,242,${0.08 * opacidade}) 100%)`
          : `linear-gradient(140deg, rgba(255,255,255,${0.82 * opacidade}) 0%, rgba(255,255,255,${0.46 * opacidade}) 60%, rgba(239,237,251,${0.55 * opacidade}) 100%)`,
        backdropFilter: `blur(${desfoque * opacidade}px) saturate(${escuro ? 170 : 140}%)`,
        WebkitBackdropFilter: `blur(${desfoque * opacidade}px) saturate(${escuro ? 170 : 140}%)`,
        boxShadow: escuro
          ? `0 40px 90px rgba(4,3,16,${0.55 * opacidade}), inset 0 1px 0 rgba(255,255,255,${0.35 * opacidade})`
          : `0 36px 80px rgba(43,40,80,${0.16 * opacidade}), 0 8px 20px rgba(43,40,80,${0.06 * opacidade}), inset 0 1px 0 rgba(255,255,255,${opacidade})`,
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* aresta em gradiente: mais clara no canto de cima à esquerda */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: raio,
          padding: 1.5,
          background: escuro
            ? `linear-gradient(140deg, rgba(255,255,255,${0.75 * opacidade}), rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.04) 62%, rgba(185,179,242,${0.55 * opacidade}))`
            : `linear-gradient(140deg, rgba(255,255,255,${opacidade}), rgba(255,255,255,0.3) 45%, rgba(185,179,242,${0.6 * opacidade}))`,
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
        }}
      />
      {reflexo !== undefined && reflexo > 0 && reflexo < 1 && (
        <div
          style={{
            position: 'absolute',
            top: -altura,
            left: mix(-largura * 0.8, largura * 1.4, reflexo),
            width: largura * 0.35,
            height: altura * 3,
            transform: 'rotate(24deg)',
            background: `linear-gradient(90deg, transparent, rgba(255,255,255,${escuro ? 0.16 : 0.55}), transparent)`,
            pointerEvents: 'none',
          }}
        />
      )}
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- tubos de luz

interface TuboProps {
  d: string;
  /** espessura do tubo, em px */
  largura: number;
  cores: [string, string, string?];
  /** 0..1: quanto do percurso está desenhado */
  progresso: number;
  id: string;
  /** coordenadas do gradiente, no espaço do SVG */
  gradiente: [number, number, number, number];
  /** 0..1 a partir de onde o tubo começa (para o fazer «viajar») */
  inicio?: number;
  opacidade?: number;
}

/** Tubo de luz brilhante (os traços 3D da referência): gradiente, sombra interior, reflexo e halo. */
export const Tubo: React.FC<TuboProps> = ({ d, largura, cores, progresso, id, gradiente, inicio = 0, opacidade = 1 }) => {
  const p = clamp(progresso);
  if (p <= inicio) return null;
  const traco = { strokeDasharray: `${p - inicio} 2`, strokeDashoffset: -inicio } as const;
  const [x1, y1, x2, y2] = gradiente;
  return (
    <g opacity={opacidade}>
      <defs>
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
          <stop offset="0" stopColor={cores[0]} />
          <stop offset="0.55" stopColor={cores[1]} />
          <stop offset="1" stopColor={cores[2] ?? cores[1]} />
        </linearGradient>
        <filter id={`${id}-halo`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={largura * 0.7} />
        </filter>
        <filter id={`${id}-suave`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={largura * 0.06} />
        </filter>
      </defs>
      <path d={d} pathLength={1} fill="none" stroke={`url(#${id}-g)`} strokeWidth={largura * 1.5} strokeLinecap="round" filter={`url(#${id}-halo)`} opacity={0.6} {...traco} />
      <path d={d} pathLength={1} fill="none" stroke={`url(#${id}-g)`} strokeWidth={largura} strokeLinecap="round" {...traco} />
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke="rgba(10,8,30,0.28)"
        strokeWidth={largura * 0.55}
        strokeLinecap="round"
        transform={`translate(${largura * 0.1} ${largura * 0.22})`}
        filter={`url(#${id}-suave)`}
        {...traco}
      />
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth={largura * 0.18}
        strokeLinecap="round"
        transform={`translate(${-largura * 0.08} ${-largura * 0.22})`}
        filter={`url(#${id}-suave)`}
        {...traco}
      />
    </g>
  );
};

/** Ondulação suave para os tubos: devolve um caminho em S que se mexe com o tempo. */
export const caminhoOnda = (x0: number, y0: number, x1: number, y1: number, amp: number, fase: number) => {
  const dx = x1 - x0;
  const c1x = x0 + dx * 0.33;
  const c2x = x0 + dx * 0.66;
  const a = Math.sin(fase) * amp;
  const b = Math.cos(fase * 0.8) * amp;
  return `M${x0} ${y0} C${c1x} ${y0 - amp - a} ${c1x + dx * 0.05} ${y1 + amp + b} ${x0 + dx * 0.5} ${(y0 + y1) / 2} S${c2x + dx * 0.1} ${y1 - amp + a} ${x1} ${y1}`;
};

/** Brilho do golpe: um clarão curto que decai depois de cada batida marcada. */
export const clarao = (t: number, em: number, duracao = 0.35) => {
  const p = prog(t, em, em + duracao);
  return t < em ? 0 : (1 - p) * (1 - p);
};
