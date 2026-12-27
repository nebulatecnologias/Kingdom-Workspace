import React from 'react';
import { Html5Audio, Sequence, staticFile, interpolate } from 'remotion';
import { EFEITOS, FPS, LOCUCAO, MUSICA, Pista, janelasVoz, DURACAO_LOCUCAO } from '../config/timeline';

const VOZ = janelasVoz();

/** 1 sem voz, desce para `fundo` enquanto a locução fala (ataque e libertação suaves). */
const ducking = (s: number, fundo = 0.42) => {
  let k = 0;
  for (const [a, b] of VOZ) {
    const sobe = interpolate(s, [a - 0.3, a], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const desce = interpolate(s, [b, b + 0.5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    k = Math.max(k, Math.min(sobe, desce));
  }
  return 1 - (1 - fundo) * k;
};

const Faixa: React.FC<{ pista: Pista; pasta: string; duck?: boolean; comVoz: boolean; duracao?: number }> = ({
  pista,
  pasta,
  duck,
  comVoz,
  duracao,
}) => {
  const de = pista.de ?? 0;
  const fimFicheiro = pista.ate ?? duracao;
  const comprimento = fimFicheiro !== undefined ? fimFicheiro - de : undefined;
  return (
    <Sequence
      from={Math.round(pista.em * FPS)}
      durationInFrames={comprimento !== undefined ? Math.round(comprimento * FPS) : undefined}
      layout="none"
      name={`${pasta}/${pista.ficheiro}`}
    >
      <Html5Audio
        src={staticFile(`audio/${pasta}/${pista.ficheiro}.mp3`)}
        trimBefore={de > 0 ? Math.round(de * FPS) : undefined}
        volume={(f) => {
          const s = f / FPS; // segundos desde o início da pista
          let v = pista.volume ?? 1;
          if (pista.fadeEntrada) v *= Math.min(1, s / pista.fadeEntrada);
          if (pista.fadeSaida && comprimento !== undefined) v *= Math.min(1, Math.max(0, (comprimento - s) / pista.fadeSaida));
          if (duck && comVoz) v *= ducking(pista.em + s);
          return v;
        }}
      />
    </Sequence>
  );
};

/** Música, efeitos e locução, todos posicionados pela linha do tempo em config/timeline.ts. */
export const AudioTrack: React.FC<{ locucao: boolean; musica: boolean; efeitos: boolean }> = ({ locucao, musica, efeitos }) => (
  <>
    {musica && MUSICA.map((p, i) => <Faixa key={`m${i}`} pista={p} pasta="musica" duck comVoz={locucao} />)}
    {efeitos && EFEITOS.map((p, i) => <Faixa key={`e${i}`} pista={p} pasta="efeitos" comVoz={locucao} />)}
    {locucao &&
      LOCUCAO.map((p, i) => (
        <Faixa key={`l${i}`} pista={{ ...p, volume: p.volume ?? 1 }} pasta="locucao" comVoz duracao={DURACAO_LOCUCAO[p.ficheiro]} />
      ))}
  </>
);
