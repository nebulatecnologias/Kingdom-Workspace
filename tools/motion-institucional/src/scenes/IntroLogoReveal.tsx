import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Aurora, Particulas, Vinheta } from '../components/BackgroundEffects';
import { LogoVertical, CENTRO_ESTRELA } from '../components/GlobeLogo';
import { TextoMascara } from '../components/AnimatedTypography';
import { COR, MARCA } from '../config/BrandConfig';
import { ease, prog, mix, tween, useT, deriva } from '../lib/anim';
import { LOGO_VIEWBOX } from '../marca/logo';

const LARGURA_LOGO = 820;
const ESC = LARGURA_LOGO / LOGO_VIEWBOX.w;
const ESTRELA = { x: CENTRO_ESTRELA.x * ESC, y: CENTRO_ESTRELA.y * ESC };

/**
 * Cena 01 (0–8 s): ponto de luz, partículas que convergem, traços que desenham o globo,
 * impacto com expansão de luz, nome e slogan por máscara, e push-in até à estrela,
 * que enche o ecrã e passa a ser o fundo claro da cena seguinte.
 */
export const IntroLogoReveal: React.FC = () => {
  const t = useT();

  // Câmara: aproximação lenta, estabilização depois do impacto, push-in final na estrela.
  const aproximacao = mix(1, 1.12, ease.inOutSine(prog(t, 0, 3)));
  const estabiliza = mix(0, 0.12, ease.outCubic(prog(t, 3, 4.6)));
  const mergulho = Math.pow(120, ease.inExpo(prog(t, 6.75, 7.97)));
  const escala = (aproximacao - estabiliza) * mergulho;

  // Posição da estrela no ecrã: ao centro, depois sobe para dar lugar ao nome e ao slogan.
  const subir = ease.inOutQuint(prog(t, 3.95, 4.95));
  const yEstrela = mix(540, 362, subir) + mix(0, 178, ease.inOutCubic(prog(t, 6.6, 7.6)));

  // Tremor curto no impacto.
  const tremor = Math.max(0, 1 - prog(t, 3, 3.45));
  const tx = deriva(t * 40, 1) * 5 * tremor;
  const ty = deriva(t * 43, 2) * 5 * tremor;

  const impacto = ease.outExpo(prog(t, 2.98, 3.1));
  const tracado = ease.inOutCubic(prog(t, 1.35, 3.0));
  const atracao = ease.inCubic(prog(t, 0.2, 3.0));

  // Luz por trás do logótipo: expande no impacto e estabiliza.
  const luz = prog(t, 2.98, 4.4);
  const luzEscala = mix(0.4, 2.3, ease.outExpo(luz));
  const luzAlfa = t < 2.98 ? 0 : mix(0.9, 0.22, ease.outCubic(luz));
  const onda = ease.outExpo(prog(t, 2.98, 3.9));

  const textosSaida = prog(t, 6.6, 7.0);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.noite, overflow: 'hidden' }}>
      <Aurora paleta="noite" t={t} intensidade={mix(0.25, 1, ease.outCubic(prog(t, 2.9, 4.2)))} />

      {/* ponto luminoso inicial */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 220,
          top: yEstrela - 220,
          width: 440,
          height: 440,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(239,237,251,0.95) 0%, rgba(185,179,242,0.35) 6%, rgba(111,103,214,0.12) 22%, rgba(14,12,31,0) 60%)',
          transform: `scale(${mix(0.15, 1.1, ease.outCubic(prog(t, 0, 1.4))) * (1 - impacto * 0.6)})`,
          opacity: (1 - prog(t, 3.0, 3.6)) * ease.outCubic(prog(t, 0, 0.5)),
        }}
      />

      <Particulas t={t} atracao={atracao} cy={yEstrela} quantidade={170} opacidade={1 - prog(t, 3.0, 3.3)} />

      {/* luz que expande no impacto */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 500,
          top: yEstrela - 500,
          width: 1000,
          height: 1000,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(185,179,242,0.55) 0%, rgba(111,103,214,0.25) 25%, rgba(43,40,80,0) 62%)',
          transform: `scale(${luzEscala})`,
          opacity: luzAlfa * (1 - textosSaida),
        }}
      />
      {/* onda de choque */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 110,
          top: yEstrela - 110,
          width: 220,
          height: 220,
          borderRadius: '50%',
          border: '2px solid rgba(239,237,251,0.9)',
          transform: `scale(${mix(0.9, 7, onda)})`,
          opacity: t < 2.98 ? 0 : (1 - onda) * 0.8,
        }}
      />

      {/* grupo da câmara: logótipo e slogan */}
      <div
        style={{
          position: 'absolute',
          left: 960 - ESTRELA.x,
          top: yEstrela - ESTRELA.y,
          width: LARGURA_LOGO,
          transformOrigin: `${ESTRELA.x}px ${ESTRELA.y}px`,
          transform: `translate(${tx}px, ${ty}px) scale(${escala})`,
        }}
      >
        <LogoVertical
          idMascara="intro"
          largura={LARGURA_LOGO}
          tracado={tracado}
          preenchimento={impacto}
          brilho={mix(0, 10, tracado) * (1 - impacto)}
          espessura={3}
          nome={prog(t, 4.25, 5.3)}
          descritor={prog(t, 4.6, 5.4)}
        />
        <div style={{ position: 'absolute', left: -340, width: LARGURA_LOGO + 680, top: 503, opacity: 1 - textosSaida }}>
          <TextoMascara
            partes={MARCA.slogan[0]}
            t={t}
            entrada={4.85}
            tamanho={50}
            peso={500}
            cor={COR.marfim}
            stagger={0.07}
          />
          <div style={{ height: 14 }} />
          <TextoMascara
            partes={MARCA.slogan[1]}
            t={t}
            entrada={5.1}
            tamanho={32}
            peso={400}
            cor="rgba(239,237,251,0.72)"
            stagger={0.035}
            espacamento={-0.01}
          />
        </div>
      </div>

      {/* clarão do impacto */}
      <AbsoluteFill
        style={{ backgroundColor: COR.realce, opacity: t < 2.98 ? 0 : 0.16 * (1 - ease.outCubic(prog(t, 2.98, 3.3))) }}
      />
      <Vinheta forca={0.6 * (1 - prog(t, 7.2, 7.7))} />
      {/* a estrela enche o ecrã: passa ao marfim da cena seguinte */}
      <AbsoluteFill style={{ backgroundColor: COR.marfim, opacity: tween(t, 7.7, 7.97, 0, 1, ease.inCubic) }} />
    </AbsoluteFill>
  );
};
