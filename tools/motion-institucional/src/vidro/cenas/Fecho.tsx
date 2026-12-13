import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COR, CTA, MARCA } from '../../config/BrandConfig';
import { clamp, deriva, ease, mix, molaEm, prog } from '../../lib/anim';
import { LogoVidro } from '../LogoVidro';
import { TextoVidro } from '../TextoVidro';
import { LETRA_FLEX } from '../fonte';
import { PainelVidro, Tubo, caminhoOnda, clarao } from '../materiais';
import { BATIDA, DURACAO, batida, compasso } from '../ritmo';

// Fecho (compasso 37 ao fim): pergunta na respiração, a frase do futuro no clímax final,
// o botão e os contactos, e o logótipo: cai em vidro, salta, gira e a luz deixa-o original.

const PERGUNTA = compasso(37);
const FRASE = compasso(38);
const GOLPE = compasso(39);
const CHAMADA = compasso(40);
const BOTAO = compasso(41);
const CONTACTOS = compasso(41) + 2 * BATIDA;
const LIMPA = compasso(43);
const POUSO = [batida(171), batida(172)];
const LUZ = compasso(44);

const CONTACTOS_LISTA = [MARCA.telefones[0], MARCA.telefones[1], MARCA.email, MARCA.website];

export const Fecho: React.FC<{ T: number }> = ({ T }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (T < PERGUNTA - 0.1) return null;

  const sobe = ease.inOutQuint(prog(T, CHAMADA - 0.3, CHAMADA + 0.35));
  const limpa = ease.inCubic(prog(T, LIMPA - 0.1, LIMPA + 0.4));
  const brilhoFuturo = clarao(T, GOLPE, 1.6);
  const botao = molaEm(frame, fps, BOTAO - 0.05, 9, 180);
  const carrega = 1 - 0.06 * Math.sin(Math.PI * prog(T, BOTAO + 2 * BATIDA, BOTAO + 2 * BATIDA + 0.25));

  // logótipo final
  const queda = T < POUSO[0] ? mix(-700, 0, ease.inCubic(prog(T, LIMPA + 0.05, POUSO[0]))) : -60 * 4 * prog(T, POUSO[0], POUSO[1]) * (1 - prog(T, POUSO[0], POUSO[1]));
  const giro = mix(-540, 0, ease.outCubic(prog(T, LIMPA + 0.05, LUZ)));
  const luz = ease.inOutCubic(prog(T, LUZ, LUZ + 0.7));
  const fade = prog(T, DURACAO - 0.9, DURACAO - 0.1);
  // os contactos descem para o rodapé e ficam até ao fim
  const rodape = ease.inOutQuint(prog(T, LIMPA - 0.1, LIMPA + 0.6));

  return (
    <AbsoluteFill>
      {/* pergunta */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 390 }}>
        <TextoVidro texto={CTA.pergunta} t={T} entrada={PERGUNTA + 0.1} saida={FRASE - 0.4} tamanho={58} stagger={0.06} />
      </div>

      {/* tubos que atravessam no golpe */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 1 - limpa }}>
        <Tubo
          id="fe-t1"
          d={caminhoOnda(-100, 760, 2020, 220, 190, T * 0.8)}
          largura={28}
          cores={['#FF8A57', COR.laranja, COR.brasa]}
          gradiente={[0, 0, 1920, 0]}
          progresso={ease.outCubic(prog(T, GOLPE - 0.2, GOLPE + 1.2))}
          inicio={ease.inCubic(prog(T, GOLPE + 0.9, CHAMADA + 0.6))}
        />
        <Tubo
          id="fe-t2"
          d={caminhoOnda(2020, 860, -100, 300, 150, T * 0.6 + 1.5)}
          largura={22}
          cores={[COR.lavanda, COR.luz, COR.violeta]}
          gradiente={[1920, 0, 0, 0]}
          progresso={ease.outCubic(prog(T, GOLPE, GOLPE + 1.4))}
          inicio={ease.inCubic(prog(T, GOLPE + 1.1, CHAMADA + 0.9))}
        />
      </svg>

      {/* a frase do futuro */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: mix(360, 150, sobe),
          transform: `scale(${mix(1, 0.72, sobe)})`,
          transformOrigin: '50% 0',
          opacity: 1 - limpa,
          textShadow: `0 0 ${40 * brilhoFuturo}px rgba(255,82,26,${0.8 * brilhoFuturo})`,
        }}
      >
        <TextoVidro texto={'Vamos construir o [futuro]\ndo seu negócio.'} t={T} entrada={FRASE + 0.05} tamanho={66} stagger={0.07} />
      </div>

      {/* chamada, botão e contactos */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 455, opacity: 1 - limpa }}>
        <TextoVidro texto={CTA.chamada} t={T} entrada={CHAMADA + 0.1} tamanho={40} cor="rgba(255,255,255,0.85)" stagger={0.05} />
      </div>
      {T > BOTAO - 0.1 && (
        <div
          style={{
            position: 'absolute',
            left: 960 - 210,
            top: 560,
            width: 420,
            height: 104,
            borderRadius: 52,
            transform: `perspective(1200px) rotateX(${(1 - botao) * 70}deg) scale(${mix(0.5, 1, botao) * carrega})`,
            opacity: clamp(botao * 2) * (1 - limpa),
            background: `linear-gradient(135deg, #FF8A57 0%, ${COR.laranja} 45%, ${COR.brasa} 100%)`,
            boxShadow: `0 24px 60px rgba(255,82,26,0.45), inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -6px 14px rgba(120,20,0,0.35)`,
            overflow: 'hidden',
          }}
        >
          {/* camada de vidro por cima da cor */}
          <div style={{ position: 'absolute', left: 8, right: 8, top: 6, height: 44, borderRadius: 40, background: 'linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.05))' }} />
          <div
            style={{
              position: 'absolute',
              top: -40,
              left: mix(-200, 560, ease.inOutCubic(prog(T, BOTAO + 0.4, BOTAO + 1.3))),
              width: 90,
              height: 200,
              transform: 'rotate(22deg)',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)',
            }}
          />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LETRA_FLEX, fontWeight: 400, fontSize: 36, color: '#fff' }}>
            {CTA.botao}
          </div>
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: mix(730, 930, rodape),
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
          transform: `scale(${mix(1, 0.82, rodape)})`,
          opacity: 1 - fade,
        }}
      >
        {CONTACTOS_LISTA.map((c, i) => {
          const em = CONTACTOS + i * BATIDA;
          const m = molaEm(frame, fps, em - 0.05, 14, 160);
          if (T < em - 0.1) return null;
          const largura = 30 + c.length * 15.5;
          return (
            <div key={c} style={{ position: 'relative', width: largura, height: 72, transform: `translateY(${(1 - m) * 50}px)`, opacity: clamp(m * 2) }}>
              <PainelVidro tema="escuro" largura={largura} altura={72} raio={36} desfoque={18}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LETRA_FLEX, fontWeight: 300, fontSize: 27, color: '#fff' }}>{c}</div>
              </PainelVidro>
            </div>
          );
        })}
      </div>

      {/* logótipo final */}
      {T > LIMPA && (
        <AbsoluteFill style={{ perspective: 1400 }}>
          {/* luz de cor por trás do logótipo para o vidro se ler */}
          <div
            style={{
              position: 'absolute',
              left: 960 - 500 + deriva(T, 2) * 80,
              top: 400 - 360,
              width: 1000,
              height: 720,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(255,82,26,0.35) 0%, rgba(111,103,214,0.3) 40%, transparent 68%)`,
              opacity: (1 - luz * 0.6) * (1 - fade),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 960 - 260,
              top: 270,
              transform: `translateY(${queda}px)`,
              transformStyle: 'preserve-3d',
              opacity: (1 - fade) * clamp(prog(T, LIMPA, LIMPA + 0.15)),
            }}
          >
            <LogoVidro id="fe-logo" largura={520} luz={luz} rotY={giro} rotX={mix(14, 0, ease.outCubic(prog(T, LIMPA, LUZ)))} espessura={16} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 630, opacity: 1 - fade }}>
            <TextoVidro texto={MARCA.slogan.join(' ')} t={T} entrada={LUZ + 0.7} tamanho={32} cor="rgba(255,255,255,0.9)" stagger={0.04} />
          </div>
          <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.85), transparent 50%)', opacity: 0.3 * (clarao(T, POUSO[0], 0.4) + clarao(T, LUZ, 0.9)) }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
