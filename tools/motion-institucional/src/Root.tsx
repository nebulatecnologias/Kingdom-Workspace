import React from 'react';
import { Composition } from 'remotion';
import { MainComposition, PropsPrincipais } from './MainComposition';
import { FPS, LARGURA, ALTURA, DURACAO } from './config/timeline';
import { carregarLetra } from './fonts';
import { VidroComposicao, PropsVidro } from './vidro/VidroComposicao';
import { DURACAO as DURACAO_VIDRO } from './vidro/ritmo';
import { carregarFlex } from './vidro/fonte';

carregarLetra();
carregarFlex();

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
  <Composition
    id="Vidro"
    component={VidroComposicao}
    durationInFrames={Math.round(DURACAO_VIDRO * FPS)}
    fps={FPS}
    width={LARGURA}
    height={ALTURA}
    defaultProps={{ musica: true } satisfies PropsVidro}
  />
  </>
);
