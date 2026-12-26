import { useCurrentFrame, useVideoConfig, spring } from 'remotion';

// Todas as animações são funções do fotograma atual, por isso o render é determinístico.

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progresso 0..1 de t entre a e b. */
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const ease = {
  linear: (p: number) => p,
  outExpo: (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inExpo: (p: number) => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10)),
  outCubic: (p: number) => 1 - Math.pow(1 - p, 3),
  inCubic: (p: number) => p * p * p,
  inOutCubic: (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  outQuint: (p: number) => 1 - Math.pow(1 - p, 5),
  inOutQuint: (p: number) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2),
  outBack: (p: number, s = 1.4) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
  inOutSine: (p: number) => -(Math.cos(Math.PI * p) - 1) / 2,
};

/** Interpolação com easing entre dois instantes. */
export const tween = (t: number, a: number, b: number, de: number, para: number, e = ease.outExpo) =>
  mix(de, para, e(prog(t, a, b)));

/** Segundos desde o início da Sequence atual. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/** Mola amortecida a começar no segundo `em` (local). Devolve 0..1 com overshoot controlado. */
export const useMola = (em: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - Math.round(em * fps),
    fps,
    config: { damping: cfg.damping ?? 16, stiffness: cfg.stiffness ?? 140, mass: cfg.mass ?? 1 },
  });
};

export const molaEm = (frame: number, fps: number, em: number, damping = 16, stiffness = 140, mass = 1) =>
  spring({ frame: frame - Math.round(em * fps), fps, config: { damping, stiffness, mass } });

/** Gerador pseudo-aleatório com semente (mulberry32): o mesmo valor em cada render. */
export const aleatorio = (semente: number) => {
  let a = semente >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Ruído suave 1D (soma de senos) para deriva orgânica. */
export const deriva = (t: number, semente: number) =>
  Math.sin(t * 0.7 + semente * 1.3) * 0.6 + Math.sin(t * 1.31 + semente * 2.7) * 0.3 + Math.sin(t * 2.1 + semente) * 0.1;
