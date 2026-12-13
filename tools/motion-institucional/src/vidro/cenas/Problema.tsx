import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COR, PROBLEMAS } from '../../config/BrandConfig';
import { clamp, deriva, ease, mix, molaEm, prog } from '../../lib/anim';
import { IconeVidro } from '../IconeVidro';
import { NomeIcone } from '../icones';
import { TextoVidro } from '../TextoVidro';
import { LETRA_FLEX } from '../fonte';
import { PainelVidro, Tubo, clarao } from '../materiais';
import { BATIDA, compasso } from '../ritmo';

// Problema (compassos 7–13): a pergunta na respiração da trilha, um cartão de vidro por compasso
// na segunda vaga, o caos no compasso 12 e a viragem na respiração seguinte.

const PERGUNTA = compasso(7);
const SOBE = compasso(8);
const ENTRADAS = [compasso(8), compasso(9), compasso(10), compasso(11)];
const CAOS = compasso(12);
const VIRAGEM = compasso(13);
const FIM = compasso(14);

const CARTAO = { w: 540, h: 250 };
const POSICOES = [
  { x: -330, y: -150, rz: -2 },
  { x: 300, y: -90, rz: 2 },
  { x: -290, y: 170, rz: 1.5 },
  { x: 350, y: 230, rz: -1.5 },
];
const ICONES: NomeIcone[] = ['ideia', 'carteira', 'camara', 'grafico'];
const TEXTOS = ['Decisões\npor palpite.', 'Vendas geridas\nde memória.', 'Uma imagem abaixo\ndo que entrega.', 'Um crescimento\nque não descola.'];

/** Pequena metáfora de cada problema, desenhada com os mesmos tubos de luz, mas «avariada». */
const Metafora: React.FC<{ i: number; t: number; p: number }> = ({ i, t, p }) => {
  const w = 220;
  const h = 70;
  if (i === 0) {
    // rumo errático: um traço que muda de direção sem parar
    const pts = Array.from({ length: 9 }, (_, k) => `${(k / 8) * w} ${h / 2 + deriva(t * 2.2 + k * 1.7, k) * 30}`);
    return (
      <svg width={w} height={h} style={{ overflow: 'visible' }}>
        <Tubo id={`pm${i}`} d={`M${pts.join(' L')}`} largura={7} cores={['#FF8A57', COR.laranja, COR.brasa]} gradiente={[0, 0, w, 0]} progresso={p} />
      </svg>
    );
  }
  if (i === 1) {
    // registos que se apagam
    return (
      <svg width={w} height={h}>
        {[0, 1, 2].map((k) => (
          <rect key={k} x={0} y={10 + k * 22} rx={5} width={w * (0.95 - k * 0.22) * p} height={9} fill="#fff" opacity={(0.55 - k * 0.17) * (0.75 + 0.25 * Math.sin(t * 6 + k))} />
        ))}
      </svg>
    );
  }
  if (i === 2) {
    // imagem desfocada e baça
    return (
      <div style={{ width: w * p, height: h, borderRadius: 12, overflow: 'hidden', filter: 'blur(5px) saturate(0.5)', opacity: 0.8 }}>
        <div style={{ width: w, height: h, background: `linear-gradient(120deg, ${COR.luz}, ${COR.lavanda} 45%, ${COR.laranja})` }} />
      </div>
    );
  }
  // crescimento contra um teto
  return (
    <svg width={w} height={h} style={{ overflow: 'visible' }}>
      <line x1={0} y1={16} x2={w} y2={16} stroke={COR.laranja} strokeDasharray="6 6" strokeWidth={2} opacity={0.9} />
      <Tubo id={`pm${i}`} d={`M0 ${h} C${w * 0.25} ${h - 10} ${w * 0.35} 22 ${w * 0.55} 22 L${w} 22`} largura={7} cores={[COR.lavanda, COR.luz, COR.violeta]} gradiente={[0, 0, w, 0]} progresso={p} />
    </svg>
  );
};

export const Problema: React.FC<{ T: number }> = ({ T }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (T < PERGUNTA - 0.1 || T > FIM + 0.1) return null;

  const sobe = ease.inOutQuint(prog(T, SOBE - 0.35, SOBE + 0.35));
  const caos = ease.inOutCubic(prog(T, CAOS, CAOS + 1.2));
  const cai = ease.inCubic(prog(T, VIRAGEM - 0.15, VIRAGEM + 0.5));
  const saiPergunta = prog(T, CAOS + 0.8, CAOS + 1.2);

  return (
    <AbsoluteFill>
      {/* pergunta: grande na respiração, depois sobe a cabeçalho */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: mix(400, 92, sobe),
          transform: `scale(${mix(1, 0.68, sobe)})`,
          transformOrigin: '50% 0',
          opacity: 1 - saiPergunta,
        }}
      >
        <TextoVidro texto={'O que impede a sua\nempresa de [crescer]?'} t={T} entrada={PERGUNTA + 0.1} tamanho={66} stagger={0.06} />
      </div>

      {/* plano inclinado com os cartões, como na referência */}
      <AbsoluteFill style={{ perspective: 2000 }}>
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: 610,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${mix(26, 34, caos)}deg) rotateZ(${mix(-10, -16, caos)}deg) translateY(${cai * 900}px)`,
            opacity: 1 - cai,
          }}
        >
          {POSICOES.map((pos, i) => {
            const em = ENTRADAS[i];
            const m = molaEm(frame, fps, em - 0.12, 15, 120);
            if (T < em - 0.15) return null;
            const p = ease.outCubic(prog(T, em, em + 0.9));
            // caos: os cartões tremem e chocam no centro
            const tremor = caos * 14 * Math.sin(T * 38 + i * 2.1);
            const x = mix(pos.x, pos.x * 0.18 + deriva(T * 3, i) * 40, caos) + tremor;
            const y = mix(pos.y, pos.y * 0.18 + deriva(T * 3, i + 5) * 30, caos);
            const rz = pos.rz + caos * [-24, 18, 30, -14][i] + deriva(T * 4, i + 9) * caos * 8;
            const z = mix(700, 0, m) + caos * i * 30;
            const brilho = clarao(T, em, 0.6);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x - CARTAO.w / 2,
                  top: y - CARTAO.h / 2,
                  transform: `translateZ(${z}px) rotateZ(${rz}deg) rotateX(${(1 - m) * -30}deg)`,
                  opacity: clamp(m * 2),
                }}
              >
                <PainelVidro tema="escuro" largura={CARTAO.w} altura={CARTAO.h} raio={34} reflexo={prog(T, em + 0.05, em + 0.9)}>
                  <div style={{ position: 'absolute', left: 26, top: 26 }}>
                    <IconeVidro nome={ICONES[i]} tamanho={96} id={`pi${i}`} paralaxe={[deriva(T, i) * 4, deriva(T, i + 3) * 3]} />
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      left: 148,
                      top: 40,
                      fontFamily: LETRA_FLEX,
                      fontWeight: 300,
                      fontSize: 34,
                      lineHeight: 1.18,
                      color: '#fff',
                      whiteSpace: 'pre',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {TEXTOS[i]}
                  </div>
                  <div style={{ position: 'absolute', left: 150, bottom: 30 }}>
                    <Metafora i={i} t={T} p={p} />
                  </div>
                </PainelVidro>
                {brilho > 0 && (
                  <div style={{ position: 'absolute', inset: -2, borderRadius: 36, boxShadow: `0 0 ${50 * brilho}px rgba(255,138,87,${0.6 * brilho})`, pointerEvents: 'none' }} />
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* viragem */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470 }}>
        <TextoVidro texto={PROBLEMAS.viragem} t={T} entrada={VIRAGEM + 0.15} saida={FIM - 0.25} tamanho={56} stagger={0.07} />
      </div>
      {/* sacudidela de luz no caos */}
      <AbsoluteFill style={{ background: `rgba(255,82,26,${0.08 * clarao(T, CAOS, 0.4) + 0.05 * clarao(T, CAOS + 2 * BATIDA, 0.3)})`, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};
