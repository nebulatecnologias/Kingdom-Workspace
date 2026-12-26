import React from 'react';
import { aleatorio, clamp, ease, mix, prog } from '../lib/anim';

/**
 * O mesmo conjunto de 24 elementos atravessa as cenas 02 e 03 e muda de forma (shape morphing):
 * setas sem direção comum → nós com ligações interrompidas → camadas desfocadas → barras contra um teto
 * → caos → grelha ordenada → direção, estrutura e método → plataforma.
 * Recebe o tempo ABSOLUTO do vídeo, para que as duas cenas desenhem exatamente o mesmo estado.
 */

export const N = 24;

type RGBA = [number, number, number, number];
interface Estado {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  rot: number;
  c: RGBA;
  traco: number; // opacidade do contorno
  blur: number;
  seta: number; // 0..1 ponta de seta
}

const TINTA: RGBA = [28, 26, 48, 0.88];
const INDIGO: RGBA = [43, 40, 80, 1];
const LAVANDA: RGBA = [185, 179, 242, 0.75];
const LARANJA: RGBA = [255, 82, 26, 0.95];
const REALCE: RGBA = [239, 237, 251, 0.95];

// Valores aleatórios fixos por elemento.
const R = Array.from({ length: N }, (_, i) => {
  const r = aleatorio(1000 + i * 17);
  return Array.from({ length: 8 }, () => r());
});

export const CHAVES = [
  { nome: 'inicio', em: -10 },
  { nome: 'direcao', em: 10.75 },
  { nome: 'processos', em: 13.05 },
  { nome: 'clareza', em: 15.35 },
  { nome: 'crescer', em: 17.45 },
  { nome: 'caos', em: 18.85 },
  { nome: 'ordem', em: 20.95 },
  { nome: 'tres', em: 23.55 },
  { nome: 'plataforma', em: 26.15 },
] as const;

type NomeEstado = (typeof CHAVES)[number]['nome'];

export const PLATAFORMA = { x: 960, y: 770, w: 820, h: 150, r: 30 };
export const TETO = 330;
export const CENTROS_TRES = [560, 960, 1360];

const estado = (nome: NomeEstado, i: number, t: number): Estado => {
  const r = R[i];
  const base: Estado = { x: 960, y: 470, w: 6, h: 6, r: 3, rot: 0, c: [...TINTA.slice(0, 3), 0] as RGBA, traco: 0, blur: 0, seta: 0 };
  switch (nome) {
    case 'inicio':
      return base;
    case 'direcao': {
      const dt = Math.max(0, t - 10.75);
      const rot = r[2] * 360 + dt * (r[3] - 0.5) * 70;
      const passo = dt * (18 + r[4] * 30);
      const rad = (rot * Math.PI) / 180;
      return {
        ...base,
        x: 380 + r[0] * 1160 + Math.cos(rad) * passo,
        y: 190 + r[1] * 390 + Math.sin(rad) * passo,
        w: 74,
        h: 7,
        r: 3.5,
        rot,
        c: i % 7 === 0 ? LARANJA : TINTA,
        seta: 1,
      };
    }
    case 'processos': {
      const col = i % 6;
      const lin = Math.floor(i / 6);
      return {
        ...base,
        x: 560 + col * 160 + (r[0] - 0.5) * 60 + Math.sin(t * 1.3 + i) * 4,
        y: 210 + lin * 125 + (r[1] - 0.5) * 50 + Math.cos(t * 1.1 + i) * 4,
        w: 24,
        h: 24,
        r: 12,
        c: i % 9 === 4 ? LARANJA : INDIGO,
      };
    }
    case 'clareza': {
      const tom = i % 3 === 0 ? LAVANDA : i % 3 === 1 ? REALCE : ([255, 255, 255, 0.9] as RGBA);
      return {
        ...base,
        x: 960 + (r[0] - 0.5) * 680 + Math.sin(t * 2.3 + i) * 6,
        y: 400 + (r[1] - 0.5) * 300 + Math.cos(t * 2.1 + i) * 5,
        w: 170 + r[2] * 140,
        h: 100 + r[3] * 90,
        r: 16,
        rot: (r[4] - 0.5) * 18 + Math.sin(t * 5 + i * 2) * 1.2,
        c: tom,
        traco: 0.8,
        blur: (i % 4) * 2.2 + 0.6 + Math.max(0, Math.sin(t * 3 + i)) * 1.8,
      };
    }
    case 'crescer': {
      const alvo = 120 + r[0] * 330;
      const fase = ((Math.max(0, t - 17.45) * 1.15 + r[1]) % 1 + 1) % 1;
      const g = fase < 0.55 ? ease.outCubic(fase / 0.55) : 1 - ease.inOutCubic((fase - 0.55) / 0.45) * 0.45;
      const max = 640 - TETO - 4;
      const h = Math.min(alvo * (0.25 + 0.75 * g), max);
      const bate = h >= max - 1;
      return {
        ...base,
        x: 960 + (i - 11.5) * 46,
        y: 640 - h / 2,
        w: 28,
        h,
        r: 6,
        c: bate ? LARANJA : TINTA,
      };
    }
    case 'caos': {
      const dt = Math.max(0, t - 18.85);
      const giro = 3.2 * (1 - Math.exp(-dt * 1.1));
      const ang = r[0] * Math.PI * 2 + giro * (r[5] > 0.5 ? 1 : -1);
      const raio = 30 + r[1] * 190;
      return {
        ...base,
        x: 960 + Math.cos(ang) * raio * 1.35,
        y: 420 + Math.sin(ang) * raio * 0.75,
        w: 20 + r[2] * 80,
        h: 10 + r[3] * 50,
        r: 6,
        rot: r[4] * 360 + giro * 80 * (r[6] - 0.5),
        c: i % 6 === 0 ? LARANJA : i % 3 === 1 ? LAVANDA : TINTA,
      };
    }
    case 'ordem': {
      const col = i % 8;
      const lin = Math.floor(i / 8);
      return { ...base, x: 960 + (col - 3.5) * 74, y: 400 + (lin - 1) * 74, w: 54, h: 54, r: 14, c: INDIGO };
    }
    case 'tres': {
      if (i < 8) {
        const col = i % 2;
        const lin = Math.floor(i / 2);
        return { ...base, x: CENTROS_TRES[0] + (col - 0.5) * 104, y: 330 + lin * 40, w: 78, h: 8, r: 4, c: i === 7 ? LARANJA : INDIGO, seta: 1 };
      }
      if (i < 16) {
        const k = i - 8;
        return { ...base, x: CENTROS_TRES[1] + ((k % 4) - 1.5) * 54, y: 382 + (Math.floor(k / 4) - 0.5) * 54, w: 44, h: 44, r: 10, c: INDIGO };
      }
      const k = i - 16;
      return { ...base, x: CENTROS_TRES[2] - 175 + k * 50, y: 452 - k * 22, w: 20, h: 20, r: 10, c: k === 7 ? LARANJA : INDIGO };
    }
    case 'plataforma':
      return { ...base, x: PLATAFORMA.x, y: PLATAFORMA.y, w: PLATAFORMA.w, h: PLATAFORMA.h, r: PLATAFORMA.r, c: INDIGO };
  }
};

const misturar = (a: Estado, b: Estado, p: number): Estado => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
  w: mix(a.w, b.w, p),
  h: mix(a.h, b.h, p),
  r: mix(a.r, b.r, p),
  rot: mix(a.rot, b.rot, p),
  c: [0, 1, 2, 3].map((k) => mix(a.c[k], b.c[k], p)) as RGBA,
  traco: mix(a.traco, b.traco, p),
  blur: mix(a.blur, b.blur, p),
  seta: mix(a.seta, b.seta, p),
});

const DURACAO: Partial<Record<NomeEstado, number>> = { ordem: 1.0, plataforma: 0.9, caos: 0.8 };

/** Estado do elemento i no segundo absoluto t, e o peso de cada estado (para as camadas extra). */
export const elemento = (i: number, t: number) => {
  let k = 0;
  const atraso = (nome: NomeEstado) => (nome === 'ordem' || nome === 'tres' ? i * 0.018 : nome === 'plataforma' ? (N - i) * 0.01 : i * 0.008);
  for (let j = 1; j < CHAVES.length; j++) if (t >= CHAVES[j].em + atraso(CHAVES[j].nome)) k = j;
  const atual = CHAVES[k];
  const anterior = CHAVES[Math.max(0, k - 1)];
  const dur = DURACAO[atual.nome] ?? 0.75;
  const ini = atual.em + atraso(atual.nome);
  const curva = atual.nome === 'ordem' || atual.nome === 'tres' ? (p: number) => ease.outBack(p, 1.2) : ease.inOutCubic;
  const p = k === 0 ? 1 : curva(clamp((t - ini) / dur));
  return { e: misturar(estado(anterior.nome, i, t), estado(atual.nome, i, t), p), atual: atual.nome, anterior: anterior.nome, p };
};

/** Peso (0..1) de um estado no instante t, para camadas como linhas e teto. */
export const peso = (nome: NomeEstado, t: number) => {
  const j = CHAVES.findIndex((c) => c.nome === nome);
  const entra = ease.inOutCubic(prog(t, CHAVES[j].em, CHAVES[j].em + 0.75));
  const proxima = CHAVES[j + 1];
  const sai = proxima ? ease.inOutCubic(prog(t, proxima.em, proxima.em + 0.6)) : 0;
  return entra * (1 - sai);
};

export const CampoElementos: React.FC<{ t: number; opacidade?: number }> = ({ t, opacidade = 1 }) => {
  const estados = Array.from({ length: N }, (_, i) => elemento(i, t).e);
  const wProc = peso('processos', t);
  const wTeto = peso('crescer', t);
  const wMetodo = peso('tres', t);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: opacidade }}>
      <defs>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((b) => (
          <filter key={b} id={`desf-${b}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={b} />
          </filter>
        ))}
      </defs>

      {/* ligações interrompidas entre os nós (processos ineficientes) */}
      {wProc > 0.01 &&
        estados.map((a, i) => {
          const vizinhos = [i % 6 < 5 ? i + 1 : -1, i + 6 < N ? i + 6 : -1].filter((v) => v >= 0);
          return vizinhos.map((v) => {
            const b = estados[v];
            const r = R[i][7] * 0.4 + R[v][6] * 0.3;
            const corte1 = 0.22 + r * 0.35;
            const corte2 = corte1 + 0.16 + R[i][5] * 0.15;
            const piscar = Math.sin(t * 9 + i * 3 + v) > 0.6 ? 0.35 : 1;
            const pacote = ((t * 0.9 + R[i][3]) % 1) * corte1;
            return (
              <g key={`${i}-${v}`} opacity={wProc}>
                <line x1={a.x} y1={a.y} x2={mix(a.x, b.x, corte1)} y2={mix(a.y, b.y, corte1)} stroke="rgba(43,40,80,0.45)" strokeWidth={2} strokeDasharray="6 7" />
                <line x1={mix(a.x, b.x, corte2)} y1={mix(a.y, b.y, corte2)} x2={b.x} y2={b.y} stroke={`rgba(43,40,80,${0.3 * piscar})`} strokeWidth={2} strokeDasharray="6 7" />
                <circle cx={mix(a.x, b.x, pacote)} cy={mix(a.y, b.y, pacote)} r={4} fill="rgba(255,82,26,0.85)" />
              </g>
            );
          });
        })}

      {/* teto contra o qual as barras não conseguem crescer */}
      {wTeto > 0.01 && (
        <g opacity={wTeto}>
          <line x1={380} y1={TETO} x2={1540} y2={TETO} stroke="#FF521A" strokeWidth={3} />
          <line x1={380} y1={642} x2={1540} y2={642} stroke="rgba(28,26,48,0.25)" strokeWidth={2} />
        </g>
      )}

      {/* linha que liga os passos do método */}
      {wMetodo > 0.01 && (
        <polyline
          points={estados.slice(16).map((e) => `${e.x},${e.y}`).join(' ')}
          fill="none"
          stroke="rgba(43,40,80,0.4)"
          strokeWidth={2}
          opacity={wMetodo}
        />
      )}

      {estados.map((e, i) => {
        const cor = `rgba(${e.c[0]},${e.c[1]},${e.c[2]},${e.c[3]})`;
        const b = Math.round(clamp(e.blur, 0, 8));
        return (
          <g key={i} transform={`translate(${e.x} ${e.y}) rotate(${e.rot})`} filter={b >= 1 ? `url(#desf-${b})` : undefined}>
            <rect
              x={-e.w / 2}
              y={-e.h / 2}
              width={Math.max(0.1, e.w)}
              height={Math.max(0.1, e.h)}
              rx={Math.min(e.r, e.w / 2, e.h / 2)}
              fill={cor}
              stroke={e.traco > 0.01 ? `rgba(28,26,48,${0.18 * e.traco})` : undefined}
              strokeWidth={1.5}
            />
            {e.seta > 0.01 && (
              <path
                d={`M ${e.w / 2 + 14} 0 L ${e.w / 2 - 4} -11 L ${e.w / 2 - 4} 11 Z`}
                fill={cor}
                opacity={e.seta}
                transform={`scale(${e.seta})`}
                style={{ transformOrigin: `${e.w / 2}px 0px` }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};
