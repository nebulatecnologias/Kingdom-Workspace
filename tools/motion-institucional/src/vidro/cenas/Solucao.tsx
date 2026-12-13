import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COR, SOLUCAO } from '../../config/BrandConfig';
import { clamp, deriva, ease, mix, molaEm, prog } from '../../lib/anim';
import { IconeVidro } from '../IconeVidro';
import { NomeIcone } from '../icones';
import { TextoVidro } from '../TextoVidro';
import { LETRA_FLEX } from '../fonte';
import { PainelVidro, Tubo, clarao } from '../materiais';
import { BATIDA, compasso } from '../ritmo';

// Solução (compassos 14–17): a luz entra em diagonal, «É aqui que entramos.» e as três palavras
// do símbolo, uma por compasso, ligadas por um tubo de luz.

const ENTRA = compasso(14);
const PALAVRAS = [compasso(15), compasso(16), compasso(17)];
const PROPOSTA = compasso(17) + 2 * BATIDA;
const FIM = compasso(18);

const ICONES: NomeIcone[] = ['bussola', 'engrenagem', 'grafico'];
const X = [470, 960, 1450];
const PILULA = { w: 390, h: 150 };

export const Solucao: React.FC<{ T: number }> = ({ T }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (T < ENTRA - 0.1 || T > FIM + 0.1) return null;
  const sobe = ease.inOutQuint(prog(T, PALAVRAS[0] - 0.3, PALAVRAS[0] + 0.3));
  const sai = ease.inCubic(prog(T, FIM - 0.35, FIM + 0.05));
  const ligacao = PALAVRAS.reduce((acc, em, i) => acc + ease.outCubic(prog(T, em, em + 0.8)) * (i === 0 ? 0.36 : 0.32), 0);

  return (
    <AbsoluteFill style={{ opacity: 1 - sai, transform: `translateX(${-sai * 160}px)`, filter: sai > 0 ? `blur(${sai * 12}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: mix(430, 190, sobe), transform: `scale(${mix(1, 0.85, sobe)})`, transformOrigin: '50% 0' }}>
        <TextoVidro texto={SOLUCAO.entrada} t={T} entrada={ENTRA + 0.35} tamanho={64} cor={COR.indigo} stagger={0.07} />
      </div>

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Tubo
          id="so-t"
          d={`M120 640 C 300 520, 380 700, 470 600 S 760 460, 960 600 S 1300 720, 1450 600 S 1700 520, 1820 560`}
          largura={20}
          cores={['#FF8A57', COR.laranja, COR.luz]}
          gradiente={[120, 0, 1820, 0]}
          progresso={ligacao}
        />
      </svg>

      {SOLUCAO.palavras.map((palavra, i) => {
        const em = PALAVRAS[i];
        if (T < em - 0.1) return null;
        const m = molaEm(frame, fps, em - 0.05, 11, 170);
        const flutua = deriva(T * 0.8, i) * 8;
        return (
          <div
            key={palavra}
            style={{
              position: 'absolute',
              left: X[i] - PILULA.w / 2,
              top: 600 - PILULA.h / 2 + flutua + (1 - m) * 140,
              transform: `perspective(1200px) rotateX(${(1 - m) * 50}deg) rotateY(${(i - 1) * -10}deg) scale(${mix(0.6, 1, m)})`,
              opacity: clamp(m * 2),
            }}
          >
            <PainelVidro tema="claro" largura={PILULA.w} altura={PILULA.h} raio={PILULA.h / 2} reflexo={prog(T, em, em + 0.8)}>
              <div style={{ position: 'absolute', left: 22, top: 18 }}>
                <IconeVidro nome={ICONES[i]} tamanho={112} id={`so-i${i}`} paralaxe={[deriva(T, i) * 4, 3]} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 150,
                  top: 0,
                  height: PILULA.h,
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: LETRA_FLEX,
                  fontWeight: 300,
                  fontSize: 46,
                  color: COR.indigo,
                  letterSpacing: '-0.02em',
                }}
              >
                {palavra}
              </div>
            </PainelVidro>
            <div style={{ position: 'absolute', inset: 0, borderRadius: PILULA.h / 2, boxShadow: `0 0 ${60 * clarao(T, em, 0.6)}px rgba(255,82,26,${0.45 * clarao(T, em, 0.6)})` }} />
          </div>
        );
      })}

      <div style={{ position: 'absolute', left: 0, right: 0, top: 790 }}>
        <TextoVidro texto={SOLUCAO.proposta.join(' ')} t={T} entrada={PROPOSTA} tamanho={36} cor={COR.cinza} stagger={0.05} />
      </div>
    </AbsoluteFill>
  );
};
