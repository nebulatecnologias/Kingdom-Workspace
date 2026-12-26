import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { CENAS, FPS } from './config/timeline';
import { IntroLogoReveal } from './scenes/IntroLogoReveal';
import { ProblemSequence } from './scenes/ProblemSequence';
import { SolutionMorph } from './scenes/SolutionMorph';
import { ServicesCardStack } from './scenes/ServicesCardStack';
import { UseCaseTransformation } from './scenes/UseCaseTransformation';
import { CallToAction } from './scenes/CallToAction';
import { AudioTrack } from './audio/AudioTrack';
import { Grao } from './components/BackgroundEffects';

export type PropsPrincipais = {
  locucao: boolean;
  musica: boolean;
  efeitos: boolean;
};

const f = (s: number) => Math.round(s * FPS);
const cena = (c: { inicio: number; fim: number }) => ({ from: f(c.inicio), durationInFrames: f(c.fim) - f(c.inicio) });

// Identidade → Desafios → Solução → Serviços → Transformação → Ação.
export const MainComposition: React.FC<PropsPrincipais> = ({ locucao, musica, efeitos }) => (
  <AbsoluteFill style={{ backgroundColor: '#0E0C1F' }}>
    <Sequence {...cena(CENAS.intro)} name="01 Intro e logo">
      <IntroLogoReveal />
    </Sequence>
    <Sequence {...cena(CENAS.problema)} name="02 Problema">
      <ProblemSequence />
    </Sequence>
    <Sequence {...cena(CENAS.solucao)} name="03 Solução">
      <SolutionMorph />
    </Sequence>
    <Sequence {...cena(CENAS.servicos)} name="04 Serviços">
      <ServicesCardStack />
    </Sequence>
    <Sequence {...cena(CENAS.caso)} name="05 Caso de uso">
      <UseCaseTransformation />
    </Sequence>
    <Sequence {...cena(CENAS.cta)} name="06 CTA">
      <CallToAction />
    </Sequence>
    <Grao opacidade={0.06} />
    <AudioTrack locucao={locucao} musica={musica} efeitos={efeitos} />
  </AbsoluteFill>
);
