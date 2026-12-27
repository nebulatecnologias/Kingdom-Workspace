import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Aurora, Grelha } from '../components/BackgroundEffects';
import { CampoElementos } from '../components/CampoElementos';
import { Etiqueta, TextoMascara } from '../components/AnimatedTypography';
import { COR, PROBLEMAS } from '../config/BrandConfig';
import { CENAS } from '../config/timeline';
import { ease, mix, prog, useT } from '../lib/anim';

// Momentos (segundos absolutos) em que cada problema entra.
const ENTRADAS = [10.9, 13.2, 15.5, 17.6];
const SAIDAS = [12.95, 15.25, 17.35, 18.55];

/**
 * Cena 02 (8–21 s): a pergunta central e quatro problemas representados por metáforas visuais
 * com os mesmos elementos, que acabam por convergir num caos controlado.
 */
export const ProblemSequence: React.FC = () => {
  const local = useT();
  const t = local + CENAS.problema.inicio; // tempo absoluto

  // A pergunta sobe e reduz-se quando os elementos nascem dela.
  const recolhe = ease.inOutQuint(prog(t, 10.55, 11.2));

  return (
    <AbsoluteFill style={{ backgroundColor: COR.marfim, overflow: 'hidden' }}>
      <Aurora paleta="marfim" t={t} intensidade={mix(0.4, 1, ease.outCubic(prog(t, 7.9, 9)))} />
      <Grelha cor="rgba(43,40,80,1)" opacidade={0.045} />

      {/* Pergunta */}
      <div
        style={{
          position: 'absolute',
          left: 160,
          right: 160,
          top: mix(330, 120, recolhe),
          transform: `scale(${mix(1, 0.34, recolhe)})`,
          transformOrigin: '50% 0%',
          opacity: 1 - ease.inCubic(prog(t, 18.6, 19.0)),
        }}
      >
        <TextoMascara
          partes={[
            { texto: PROBLEMAS.pergunta.antes },
            { texto: PROBLEMAS.pergunta.destaque, cor: COR.laranja, peso: 700 },
            { texto: PROBLEMAS.pergunta.depois },
          ]}
          t={t}
          entrada={8.05}
          stagger={0.075}
          duracao={1.0}
          tamanho={118}
          peso={500}
          cor={COR.tinta}
          espacamento={-0.035}
          desfoque={6}
        />
      </div>

      <CampoElementos t={t} />

      {/* Problemas */}
      {PROBLEMAS.lista.map((p, i) => (
        <div key={p.id} style={{ position: 'absolute', left: 0, right: 0, top: 730, textAlign: 'center' }}>
          <Etiqueta
            texto={`${String(i + 1).padStart(2, '0')} / 04`}
            t={t}
            entrada={ENTRADAS[i] - 0.05}
            saida={SAIDAS[i]}
            tamanho={24}
            cor={COR.cinza}
            peso={500}
            maiusculas
            style={{ marginBottom: 18 }}
          />
          <TextoMascara
            partes={p.texto}
            t={t}
            entrada={ENTRADAS[i]}
            saida={SAIDAS[i]}
            stagger={0.06}
            tamanho={84}
            peso={500}
            cor={COR.tinta}
          />
        </div>
      ))}

      {/* Viragem */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center' }}>
        <TextoMascara
          partes={[{ texto: 'Mas não tem de ' }, { texto: 'continuar assim.', cor: COR.violeta }]}
          t={t}
          entrada={19.2}
          saida={20.7}
          stagger={0.07}
          tamanho={84}
          peso={500}
          cor={COR.tinta}
        />
      </div>
    </AbsoluteFill>
  );
};
