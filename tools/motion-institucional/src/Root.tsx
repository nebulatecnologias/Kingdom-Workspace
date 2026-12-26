import React from 'react';
import { Composition } from 'remotion';
import { MainComposition, PropsPrincipais } from './MainComposition';
import { FPS, LARGURA, ALTURA, DURACAO } from './config/timeline';
import { carregarLetra } from './fonts';

carregarLetra();

export const Root: React.FC = () => (
  <>
  <Composition
    id="Institucional"
    component={MainComposition}
    durationInFrames={Math.round(DURACAO * FPS)}
    fps={FPS}
    width={LARGURA}
    height={ALTURA}
    defaultProps={{ locucao: true, musica: true, efeitos: true } satisfies PropsPrincipais}
  />
  </>
);
