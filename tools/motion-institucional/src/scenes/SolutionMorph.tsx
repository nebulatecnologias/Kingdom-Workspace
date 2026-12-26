import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Aurora, Grelha } from '../components/BackgroundEffects';
import { CampoElementos, CENTROS_TRES, PLATAFORMA } from '../components/CampoElementos';
import { TextoMascara } from '../components/AnimatedTypography';
import { COR, SOLUCAO } from '../config/BrandConfig';
import { CENAS } from '../config/timeline';
import { ease, mix, prog, useT } from '../lib/anim';

export const COR_PLATAFORMA = 'rgb(43,40,80)';

/**
 * Cena 03 (21–29 s): um impulso atravessa o caos, os elementos encaixam numa grelha,
 * dividem-se em direção, estrutura e método, e juntam-se numa plataforma
 * que cresce até ser o fundo da cena dos serviços.
 */
export const SolutionMorph: React.FC = () => {
  const local = useT();
  const t = local + CENAS.solucao.inicio;

  const impulso = prog(t, 20.85, 21.3);
  const expande = ease.inOutQuint(prog(t, 27.95, 28.85));
  const pl = {
    w: mix(PLATAFORMA.w, 1920, expande),
    h: mix(PLATAFORMA.h, 1080, expande),
    x: mix(PLATAFORMA.x, 960, expande),
    y: mix(PLATAFORMA.y, 540, expande),
    r: mix(PLATAFORMA.r, 0, expande),
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COR.marfim, overflow: 'hidden' }}>
      <Aurora paleta="marfim" t={t} />
      <Grelha cor="rgba(43,40,80,1)" opacidade={mix(0.045, 0.09, ease.outCubic(prog(t, 21, 22)))} />

      {/* impulso: um traço de luz laranja que atravessa o ecrã */}
      {impulso > 0 && impulso < 1 && (
        <div
          style={{
            position: 'absolute',
            top: 412,
            left: mix(-700, 1920, ease.inOutCubic(impulso)),
            width: 700,
            height: 16,
            borderRadius: 8,
            background: 'linear-gradient(90deg, rgba(255,82,26,0) 0%, rgba(255,82,26,0.9) 75%, #FFD9C9 100%)',
            boxShadow: '0 0 40px 10px rgba(255,82,26,0.35)',
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(60% 50% at 50% 40%, rgba(255,82,26,0.16), rgba(255,82,26,0) 70%)',
          opacity: (1 - prog(t, 21.2, 22.2)) * ease.outCubic(prog(t, 20.95, 21.15)),
        }}
      />

      <CampoElementos t={t} opacidade={t < 27.95 ? 1 : 0} />

      {/* É aqui que entramos. */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center' }}>
        <TextoMascara
          partes={[{ texto: 'É aqui que ' }, { texto: 'entramos.', cor: COR.violeta }]}
          t={t}
          entrada={21.85}
          saida={23.3}
          stagger={0.08}
          tamanho={104}
          peso={500}
          cor={COR.tinta}
        />
      </div>

      {/* Direção. Estrutura. Método. */}
      {SOLUCAO.palavras.map((p, i) => (
        <div key={p} style={{ position: 'absolute', left: CENTROS_TRES[i] - 300, width: 600, top: 575, textAlign: 'center' }}>
          <TextoMascara
            partes={p}
            t={t}
            entrada={23.8 + i * 0.6}
            saida={25.95 + i * 0.05}
            modo="letras"
            stagger={0.025}
            duracao={0.75}
            tamanho={72}
            peso={500}
            cor={i === 2 ? COR.laranja : COR.tinta}
          />
        </div>
      ))}

      {/* proposta de valor */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 340, textAlign: 'center' }}>
        {SOLUCAO.proposta.map((linha, i) => (
          <TextoMascara
            key={linha}
            partes={linha}
            t={t}
            entrada={26.3 + i * 0.25}
            saida={27.7}
            stagger={0.07}
            tamanho={100}
            peso={500}
            cor={i === 1 ? COR.violeta : COR.tinta}
          />
        ))}
      </div>

      {/* plataforma que cresce até encher o ecrã */}
      {t >= 27.95 && (
        <div
          style={{
            position: 'absolute',
            left: pl.x - pl.w / 2,
            top: pl.y - pl.h / 2,
            width: pl.w,
            height: pl.h,
            borderRadius: pl.r,
            backgroundColor: COR_PLATAFORMA,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
