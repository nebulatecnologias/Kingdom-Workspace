import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Aurora, FOTOS, Fotografia, SOMBRA_DESERTO, Vinheta, temFoto } from '../components/BackgroundEffects';
import { ServiceCard, CARTA } from '../components/ServiceCard';
import { TextoMascara } from '../components/AnimatedTypography';
import { COR, SERVICOS } from '../config/BrandConfig';
import { CARTAS } from '../config/timeline';
import { ease, mix, molaEm, prog, useT } from '../lib/anim';
import { COR_PLATAFORMA } from './SolutionMorph';

const CENTRO_Y = 605;

/** Transformação de uma carta num dado fotograma (usada também para estimar a velocidade). */
const pose = (k: number, frame: number, fps: number) => {
  const t = frame / fps;
  const Tk = CARTAS.primeira + k * CARTAS.intervalo;
  // Entrada: sobe de baixo do ecrã com mola de amortecimento elevado e um pequeno overshoot.
  const e = molaEm(frame, fps, Tk, 17, 110, 1.05);
  let y = mix(1000, 0, e);
  let x = 0;
  let rotX = 12 * (1 - e);
  let rotZ = (k % 2 ? 4 : -4) * (1 - e);
  let escala = mix(0.85, 1, Math.min(1, e));

  // Profundidade: cada carta que chega empurra as anteriores para trás.
  let d = 0;
  for (let j = k + 1; j < SERVICOS.length; j++) d += molaEm(frame, fps, CARTAS.primeira + j * CARTAS.intervalo + 0.1, 22, 120);
  escala *= 1 - 0.055 * d;
  y -= 44 * d;
  const sombra = Math.min(0.5, 0.14 * d);
  let opacidade = d > 2.2 ? Math.max(0, 1 - (d - 2.2) / 0.8) : 1;

  // Leque: a câmara recua e as cartas abrem-se como numa mão de cartas.
  const lq = molaEm(frame, fps, CARTAS.leque + k * 0.04, 20, 90);
  const fanRot = (k - 2) * 9;
  y = mix(y, 70 + Math.abs(k - 2) * 26, lq);
  x = mix(x, (k - 2) * 300, lq);
  rotZ = mix(rotZ, fanRot, lq);
  rotX = mix(rotX, 0, lq);
  escala = mix(escala, 0.47, lq);
  opacidade = mix(opacidade, 1, lq);

  // Juntam-se numa só estrutura.
  const jn = ease.inOutQuint(prog(t, CARTAS.junta, CARTAS.junta + 0.45));
  x = mix(x, 0, jn);
  y = mix(y, 0, jn);
  rotZ = mix(rotZ, 0, jn);
  escala = mix(escala, 0.5, jn);

  return { x, y, rotX, rotZ, escala, sombra: mix(sombra, 0, lq), opacidade, visivel: t >= Tk - 0.05 };
};

/**
 * Cena 04 (29–44 s): «Como podemos ajudar?» e cinco cartas que sobem de baixo, uma atrás da outra,
 * empilhando-se em profundidade; no fim abrem-se em leque e juntam-se numa só peça.
 */
export const ServicesCardStack: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sobe = ease.inOutQuint(prog(t, 1.75, 2.45));
  const expande = ease.inOutQuint(prog(t, CARTAS.junta + 0.35, CARTAS.junta + 0.8));
  const deserto = temFoto(FOTOS.deserto);
  const jw = mix(CARTA.w * 0.5, 1920, expande);
  const jh = mix(CARTA.h * 0.5, 1080, expande);
  const jx = 960 - jw / 2;
  const jy = CENTRO_Y - jh / 2 + mix(0, 540 - CENTRO_Y, expande);

  return (
    <AbsoluteFill style={{ backgroundColor: COR_PLATAFORMA, overflow: 'hidden' }}>
      <Aurora paleta="indigo" t={t + 30} intensidade={ease.outCubic(prog(t, 0, 0.9))} />

      {/* Como podemos ajudar? */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: mix(420, 52, sobe),
          transform: `scale(${mix(1, 0.4, sobe)})`,
          transformOrigin: '50% 0%',
          opacity: 1 - prog(t, CARTAS.leque - 0.2, CARTAS.leque + 0.2),
        }}
      >
        <TextoMascara
          partes={[{ texto: 'Como podemos ' }, { texto: 'ajudar?', cor: COR.lavanda }]}
          t={t}
          entrada={0.25}
          stagger={0.08}
          tamanho={120}
          peso={500}
          cor={COR.marfim}
        />
      </div>

      <div style={{ position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: `50% ${CENTRO_Y}px` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <defs>
            {SERVICOS.map((_, k) => {
              const a = pose(k, frame, fps);
              const b = pose(k, frame - 1, fps);
              const v = Math.hypot(a.y - b.y, a.x - b.x);
              return (
                <filter key={k} id={`mb-${k}`} x="-10%" y="-30%" width="120%" height="160%">
                  <feGaussianBlur stdDeviation={`${Math.min(10, Math.abs(a.x - b.x) * 0.3)} ${Math.min(22, v * 0.32)}`} />
                </filter>
              );
            })}
          </defs>
        </svg>
        {SERVICOS.map((s, k) => {
          const a = pose(k, frame, fps);
          if (!a.visivel) return null;
          const b = pose(k, frame - 1, fps);
          const v = Math.hypot(a.y - b.y, a.x - b.x);
          const ultima = k === SERVICOS.length - 1;
          return (
            <div
              key={s.numero}
              style={{
                position: 'absolute',
                left: 960 - CARTA.w / 2,
                top: CENTRO_Y - CARTA.h / 2,
                transform: `translate3d(${a.x}px, ${a.y}px, 0) rotateX(${a.rotX}deg) rotateZ(${a.rotZ}deg) scale(${a.escala})`,
                transformOrigin: '50% 50%',
                opacity: a.opacidade * (ultima ? 1 : 1 - expande),
                // desfoque de movimento nas entradas rápidas; profundidade de campo nas cartas de trás
                filter: v > 1.5 ? `url(#mb-${k})` : a.sombra > 0.02 ? `blur(${(a.sombra * 9).toFixed(2)}px)` : undefined,
              }}
            >
              <ServiceCard servico={s} tc={t - (CARTAS.primeira + k * CARTAS.intervalo)} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: 36, background: COR.noite, opacity: a.sombra }} />
            </div>
          );
        })}
      </div>

      {/* a peça única cresce até ser o fundo claro do caso de uso */}
      {expande > 0 && (
        <div
          style={{
            position: 'absolute',
            left: jx,
            top: jy,
            width: jw,
            height: jh,
            borderRadius: mix(18, 0, expande),
            backgroundColor: COR.marfim,
            opacity: Math.min(1, expande * 4),
            overflow: 'hidden',
          }}
        >
          {/* com a fotografia do deserto, a carta abre-se como uma janela para a cena seguinte */}
          {deserto && (
            <div style={{ position: 'absolute', left: -jx, top: -jy, width: 1920, height: 1080 }}>
              <Fotografia src={FOTOS.deserto} progresso={0} sombra={SOMBRA_DESERTO} />
            </div>
          )}
        </div>
      )}
      <Vinheta forca={0.45 * (1 - expande)} />
    </AbsoluteFill>
  );
};
