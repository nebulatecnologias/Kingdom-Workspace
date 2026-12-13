import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COR, MARCA } from '../../config/BrandConfig';
import { aleatorio, clamp, deriva, ease, mix, prog } from '../../lib/anim';
import { LogoVidro } from '../LogoVidro';
import { TextoVidro } from '../TextoVidro';
import { PainelVidro, Tubo, caminhoOnda, clarao } from '../materiais';
import { batida, compasso } from '../ritmo';

// Abertura (0 – compasso 7): o logótipo cai em vidro, salta nas batidas 1, 2 e 3 enquanto gira em 3D,
// paira e, no golpe forte do compasso 3, uma faixa de luz deixa-o no original.

const CAI = batida(0); // 1,86 s
const POUSA = [batida(1), batida(2), batida(3)];
const ASSENTA = compasso(2); // 4,55 s
const LUZ = compasso(3); // 6,34 s: golpe forte
const SLOGAN = compasso(4);
const SAI = compasso(6);
const FIM = compasso(7);

const LARGURA_LOGO = 680;

/** Altura do salto: parábolas entre os pousos, cada uma mais baixa. */
const salto = (t: number) => {
  if (t < CAI) return -900;
  if (t < POUSA[0]) return mix(-900, 0, ease.inCubic(prog(t, CAI, POUSA[0])));
  const alturas = [150, 46];
  for (let i = 0; i < 2; i++) {
    if (t < POUSA[i + 1]) {
      const p = prog(t, POUSA[i], POUSA[i + 1]);
      return -alturas[i] * 4 * p * (1 - p);
    }
  }
  return 0;
};

/** Achatamento no pouso (squash) que recupera depressa. */
const achatar = (t: number) => {
  let s = 0;
  POUSA.forEach((em, i) => {
    if (t >= em) s = Math.max(s, (1 - prog(t, em, em + 0.22)) * [0.14, 0.07, 0.03][i]);
  });
  return s;
};

const ESTILHACOS = (() => {
  const r = aleatorio(11);
  return Array.from({ length: 14 }, () => ({
    x: r() * 1920,
    y: r() * 1080,
    z: r(),
    w: 260 + r() * 360,
    h: 160 + r() * 220,
    rot: (r() - 0.5) * 40,
  }));
})();

export const Abertura: React.FC<{ T: number }> = ({ T }) => {
  if (T > FIM + 0.1) return null;

  const y = salto(T);
  const sq = achatar(T);
  // giro: duas voltas e meia até assentar, depois um balanço leve
  const giro = T < ASSENTA ? mix(-900, 0, ease.outCubic(prog(T, CAI, ASSENTA))) : deriva(T - ASSENTA, 3) * 9 * (1 - prog(T, LUZ, LUZ + 0.6));
  const inclina = T < ASSENTA ? mix(18, 0, ease.outCubic(prog(T, CAI, ASSENTA))) : deriva(T, 5) * 3;
  const luz = ease.inOutCubic(prog(T, LUZ, LUZ + 0.7));
  const aparece = prog(T, CAI - 0.05, CAI + 0.1);

  // saída: o logótipo recua e desfoca enquanto os estilhaços de vidro passam pela câmara
  const sai = ease.inOutCubic(prog(T, SAI, FIM));
  const brilhoPouso = POUSA.reduce((m, em, i) => Math.max(m, clarao(T, em, 0.5) * [1, 0.6, 0.35][i]), 0) + clarao(T, LUZ, 0.9) * 1.2;

  // luzes de cor por trás do vidro (para a refração se ver)
  const orbita = T * 1.4;
  return (
    <AbsoluteFill>
      {/* núcleo de luz que se acende antes da queda */}
      <AbsoluteFill style={{ opacity: clamp(prog(T, 0.2, CAI) + brilhoPouso * 0.4) * (1 - sai) }}>
        <div
          style={{
            position: 'absolute',
            left: 960 - 520 + Math.cos(orbita) * 120,
            top: 470 - 380 + Math.sin(orbita) * 60,
            width: 1040,
            height: 760,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${COR.laranja} 0%, rgba(255,82,26,0.25) 35%, transparent 65%)`,
            opacity: 0.55,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 960 - 560 - Math.cos(orbita) * 160,
            top: 470 - 420 - Math.sin(orbita) * 80,
            width: 1120,
            height: 840,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${COR.luz} 0%, rgba(111,103,214,0.3) 40%, transparent 68%)`,
            opacity: 0.8,
          }}
        />
      </AbsoluteFill>

      {/* tubos de luz que contornam o logótipo depois de assentar */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 1 - sai }}>
        <Tubo
          id="ab-t1"
          d={caminhoOnda(-80, 1000, 2000, 640, 150, T * 0.9)}
          largura={26}
          cores={[COR.lavanda, COR.luz, COR.violeta]}
          gradiente={[0, 0, 1920, 0]}
          progresso={ease.outCubic(prog(T, ASSENTA - 0.4, LUZ + 0.2))}
          inicio={ease.inCubic(prog(T, ASSENTA + 0.5, LUZ + 1.0))}
          opacidade={0.9}
        />
        <Tubo
          id="ab-t2"
          d={caminhoOnda(2000, 80, -80, 330, 110, T * 0.7 + 2)}
          largura={22}
          cores={['#FF8A57', COR.laranja, COR.brasa]}
          gradiente={[1920, 0, 0, 0]}
          progresso={ease.outCubic(prog(T, ASSENTA, LUZ + 0.5))}
          inicio={ease.inCubic(prog(T, ASSENTA + 0.8, LUZ + 1.3))}
          opacidade={0.95}
        />
      </svg>

      {/* logótipo */}
      <AbsoluteFill style={{ perspective: 1400, alignItems: 'center' }}>
        <div
          style={{
            position: 'absolute',
            top: 200,
            left: 960 - LARGURA_LOGO / 2,
            opacity: aparece * (1 - sai),
            transform: `translateY(${y}px) scale(${(1 + sq * 0.6) * mix(1, 0.72, sai)}, ${(1 - sq) * mix(1, 0.72, sai)})`,
            transformOrigin: '50% 100%',
            filter: sai > 0 ? `blur(${sai * 14}px)` : undefined,
            transformStyle: 'preserve-3d',
          }}
        >
          <LogoVidro id="ab-logo" largura={LARGURA_LOGO} luz={luz} rotY={giro} rotX={inclina} espessura={18} />
        </div>
      </AbsoluteFill>

      {/* slogan */}
      <div style={{ position: 'absolute', top: 660, left: 0, right: 0, opacity: 1 - sai, filter: sai > 0 ? `blur(${sai * 10}px)` : undefined }}>
        <TextoVidro texto={MARCA.slogan[0]} t={T} entrada={SLOGAN} tamanho={44} cor="#fff" peso={300} />
        <div style={{ height: 14 }} />
        <TextoVidro texto={MARCA.slogan[1]} t={T} entrada={SLOGAN + 2 * 0.44775} tamanho={30} cor="rgba(255,255,255,0.78)" peso={300} stagger={0.035} />
      </div>

      {/* estilhaços de vidro que passam pela câmara na saída */}
      {T > SAI - 0.2 && (
        <AbsoluteFill style={{ perspective: 900 }}>
          {ESTILHACOS.map((e, i) => {
            const p = ease.inCubic(prog(T, SAI - 0.2 + e.z * 0.6, FIM + 0.1));
            const z = mix(-1600, 700, p);
            return (
              <PainelVidro
                key={i}
                tema="escuro"
                largura={e.w}
                altura={e.h}
                raio={18}
                opacidade={clamp(p * 4) * (1 - clamp((p - 0.85) * 6))}
                desfoque={14}
                style={{ left: e.x - e.w / 2, top: e.y - e.h / 2, transform: `translateZ(${z}px) rotate(${e.rot}deg)` }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* clarões dos pousos e da luz */}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.9), transparent 55%)', opacity: clamp(brilhoPouso * 0.25) }} />
    </AbsoluteFill>
  );
};

