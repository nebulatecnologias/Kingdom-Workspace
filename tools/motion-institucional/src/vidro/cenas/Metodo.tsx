import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CASO, COR } from '../../config/BrandConfig';
import { clamp, deriva, ease, mix, molaEm, prog } from '../../lib/anim';
import { TextoVidro } from '../TextoVidro';
import { LETRA_FLEX } from '../fonte';
import { PainelVidro, Tubo, clarao } from '../materiais';
import { BATIDA, compasso } from '../ritmo';

// Método (compassos 30–36): na pausa da trilha, de volta ao escuro, a frase do método;
// na subida, os quatro passos batida a batida; na queda, encaixam num painel de vidro
// e o resultado aparece um compasso de cada vez. Cenário ilustrativo, sem números.

const PAUSA = compasso(30);
const SUBIDA = compasso(31);
const QUEDA = compasso(32);
const DEPOIS = [compasso(33), compasso(34), compasso(35)];
const SAI = compasso(36);
const FIM = compasso(37);

const PASSOS = ['Diagnosticar', 'Definir soluções', 'Implementar', 'Acompanhar'];
const PAINEL = { w: 1080, h: 560, x: 300, y: 300 };

const Visto: React.FC<{ p: number }> = ({ p }) => (
  <svg width={30} height={30} viewBox="0 0 30 30">
    <circle cx={15} cy={15} r={14} fill={COR.laranja} opacity={clamp(p * 2)} />
    <path d="M8 15.5 L13 20 L22 10" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
  </svg>
);

export const Metodo: React.FC<{ T: number }> = ({ T }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (T < PAUSA - 0.02 || T > FIM + 0.1) return null;
  const sobe = ease.inOutQuint(prog(T, QUEDA - 0.25, QUEDA + 0.35));
  const encaixe = ease.inOutQuint(prog(T, QUEDA - 0.1, QUEDA + 0.5));
  const sai = ease.inCubic(prog(T, SAI, FIM));
  const painel = molaEm(frame, fps, QUEDA - 0.15, 15, 120);

  return (
    <AbsoluteFill style={{ transform: `scale(${mix(1, 2.4, sai)})`, opacity: 1 - sai, filter: sai > 0 ? `blur(${sai * 18}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: mix(300, 110, sobe), transform: `scale(${mix(1, 0.75, sobe)})`, transformOrigin: '50% 0' }}>
        <TextoVidro texto={'Do [diagnóstico] à autonomia.'} t={T} entrada={PAUSA + 0.25} tamanho={60} modo="letras" stagger={0.09} duracao={0.9} />
      </div>

      {/* painel de vidro que recebe os passos na queda */}
      <AbsoluteFill style={{ perspective: 2000 }}>
        <div
          style={{
            position: 'absolute',
            left: PAINEL.x,
            top: PAINEL.y,
            transform: `rotateX(${mix(40, 10, painel)}deg) rotateY(${mix(-30, -9, painel)}deg) translateZ(${mix(-400, 0, painel)}px)`,
            opacity: clamp(painel * 2),
          }}
        >
          <PainelVidro tema="escuro" largura={PAINEL.w} altura={PAINEL.h} raio={40} reflexo={prog(T, QUEDA, QUEDA + 1)}>
            <svg width={PAINEL.w} height={PAINEL.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              {[0, 1, 2, 3, 4].map((l) => (
                <line key={l} x1={520} x2={1030} y1={110 + l * 90} y2={110 + l * 90} stroke="#fff" strokeOpacity={0.1} strokeDasharray="4 8" />
              ))}
              <line x1={490} x2={490} y1={60} y2={500} stroke="#fff" strokeOpacity={0.12} />
              <Tubo
                id="me-t1"
                d="M530 470 C 640 460, 690 380, 770 360 S 900 230, 1030 130"
                largura={18}
                cores={['#FF8A57', COR.laranja, COR.brasa]}
                gradiente={[530, 0, 1030, 0]}
                progresso={ease.inOutCubic(prog(T, QUEDA + 0.2, DEPOIS[2] + 0.6))}
              />
              <Tubo
                id="me-t2"
                d="M530 430 C 650 440, 720 400, 800 410 S 930 330, 1030 300"
                largura={12}
                cores={[COR.lavanda, COR.luz, COR.violeta]}
                gradiente={[530, 0, 1030, 0]}
                progresso={ease.inOutCubic(prog(T, QUEDA + 0.6, DEPOIS[2] + 1.0))}
                opacidade={0.85}
              />
            </svg>
          </PainelVidro>
        </div>
      </AbsoluteFill>

      {/* os quatro passos: em linha na subida, encaixam na coluna do painel na queda */}
      {PASSOS.map((passo, i) => {
        const em = SUBIDA + i * BATIDA;
        if (T < em - 0.05) return null;
        const m = molaEm(frame, fps, em - 0.05, 12, 200);
        const linhaX = 160 + i * 410;
        const linhaY = 560;
        const colX = PAINEL.x + 40;
        const colY = PAINEL.y + 70 + i * 112;
        const x = mix(linhaX, colX, encaixe);
        const y = mix(linhaY, colY, encaixe) + (1 - m) * 60;
        const visto = ease.outCubic(prog(T, QUEDA + 0.35 + i * 2 * BATIDA, QUEDA + 0.75 + i * 2 * BATIDA));
        return (
          <div
            key={passo}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `perspective(1400px) rotateX(${(1 - m) * 60}deg) rotateY(${encaixe * -9}deg) scale(${mix(0.7, 1, m)})`,
              opacity: clamp(m * 2),
            }}
          >
            <PainelVidro tema="escuro" largura={mix(370, 420, encaixe)} altura={88} raio={44} desfoque={18}>
              <div style={{ position: 'absolute', left: 28, top: 29 }}>
                <Visto p={visto} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 76,
                  top: 0,
                  height: 88,
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: LETRA_FLEX,
                  fontWeight: 300,
                  fontSize: 32,
                  color: '#fff',
                }}
              >
                {passo}
              </div>
            </PainelVidro>
          </div>
        );
      })}

      {/* o resultado, um compasso de cada vez */}
      {CASO.depois.map((frase, i) => {
        const em = DEPOIS[i];
        if (T < em - 0.05) return null;
        const m = molaEm(frame, fps, em - 0.05, 13, 150);
        return (
          <div
            key={frase}
            style={{
              position: 'absolute',
              left: 1420,
              top: 360 + i * 120 + deriva(T * 0.7, i) * 6,
              transform: `perspective(1400px) translateX(${(1 - m) * 200}px) rotateY(${(1 - m) * -40}deg)`,
              opacity: clamp(m * 2),
            }}
          >
            <PainelVidro tema="escuro" largura={440} altura={92} raio={46} desfoque={20} reflexo={prog(T, em, em + 0.8)}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 32,
                  fontFamily: LETRA_FLEX,
                  fontWeight: 300,
                  fontSize: 30,
                  color: '#fff',
                }}
              >
                {frase}
              </div>
            </PainelVidro>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 46, boxShadow: `0 0 ${50 * clarao(T, em, 0.6)}px rgba(255,82,26,${0.5 * clarao(T, em, 0.6)})` }} />
          </div>
        );
      })}

      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.8), transparent 60%)', opacity: 0.3 * clarao(T, QUEDA, 0.5), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
