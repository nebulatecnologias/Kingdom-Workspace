import React from 'react';
import { AbsoluteFill, Html5Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, prog } from '../lib/anim';
import { Fundo, GraoVidro } from './materiais';
import { CLARO, DURACAO } from './ritmo';
import { Abertura } from './cenas/Abertura';
import { Problema } from './cenas/Problema';
import { Solucao } from './cenas/Solucao';
import { Servicos } from './cenas/Servicos';
import { Metodo } from './cenas/Metodo';
import { Fecho } from './cenas/Fecho';

export type PropsVidro = { musica: boolean };

/** Vídeo institucional em vidro: 84 s, sem locução, cortado na grelha da trilha. */
export const VidroComposicao: React.FC<PropsVidro> = ({ musica }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  // escuro → claro (diagonal de 0,9 s) e volta seca ao escuro na pausa da trilha
  const claro = T < CLARO.sai ? clamp(prog(T, CLARO.entra, CLARO.entra + 0.9)) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0E0C1F' }}>
      <Fundo t={T} claro={claro} />
      <Abertura T={T} />
      <Problema T={T} />
      <Solucao T={T} />
      <Servicos T={T} />
      <Metodo T={T} />
      <Fecho T={T} />
      <GraoVidro semente={frame} opacidade={0.05} />
      {musica && (
        <Html5Audio
          src={staticFile('audio/trilha/percussion-trailer.mp3')}
          volume={(f) => interpolate(f / fps, [0, 0.05, DURACAO - 0.8, DURACAO], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        />
      )}
    </AbsoluteFill>
  );
};
