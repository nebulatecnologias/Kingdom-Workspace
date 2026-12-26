// Linha do tempo em segundos. As cenas sobrepõem-se uns décimos para as transições por continuidade.
export const FPS = 30;
export const LARGURA = 1920;
export const ALTURA = 1080;
export const DURACAO = 65;

export const CENAS = {
  intro: { inicio: 0, fim: 8.0 },
  problema: { inicio: 7.9, fim: 21.0 },
  solucao: { inicio: 20.9, fim: 28.9 },
  servicos: { inicio: 28.8, fim: 44.3 },
  caso: { inicio: 44.2, fim: 54.0 },
  cta: { inicio: 53.9, fim: DURACAO },
} as const;

// Momentos dentro da cena dos serviços (segundos locais).
export const CARTAS = { titulo: 0, primeira: 2.2, intervalo: 2.3, leque: 13.6, junta: 14.6 } as const;

export interface Pista {
  ficheiro: string;
  em: number; // segundo absoluto em que começa
  volume?: number;
  de?: number; // começar o ficheiro neste segundo
  ate?: number; // acabar o ficheiro neste segundo
  fadeEntrada?: number;
  fadeSaida?: number;
}

// Locução (ElevenLabs, voz multilingue). l5 e l7 são cortadas em duas partes nas pausas naturais.
export const LOCUCAO: Pista[] = [
  { ficheiro: 'l1', em: 4.3 },
  { ficheiro: 'l2', em: 8.6 },
  { ficheiro: 'l3', em: 19.1 },
  { ficheiro: 'l4', em: 21.9 },
  { ficheiro: 'l5', em: 29.9, ate: 7.2 },
  { ficheiro: 'l5', em: 40.0, de: 7.35 },
  { ficheiro: 'l6', em: 45.2 },
  { ficheiro: 'l7', em: 54.3, ate: 2.95 },
  { ficheiro: 'l7', em: 58.2, de: 3.3 },
];

// Música em três blocos, que acompanham o arco: tensão, confiança, resolução.
export const MUSICA: Pista[] = [
  { ficheiro: 'm1-tensao', em: 0, volume: 0.65, fadeEntrada: 0.6, fadeSaida: 0.6, ate: 20.6 },
  { ficheiro: 'm2-confianca', em: 20.7, volume: 0.7, fadeEntrada: 0.3, fadeSaida: 1.0, ate: 23.9 },
  { ficheiro: 'm3-resolucao', em: 43.6, volume: 0.7, fadeEntrada: 0.5, fadeSaida: 1.6, ate: 21.4 },
];

const carta = (i: number) => CENAS.servicos.inicio + CARTAS.primeira + i * CARTAS.intervalo;

// Efeitos sonoros, cada um no movimento que acompanha.
export const EFEITOS: Pista[] = [
  // Cena 01
  { ficheiro: 'riser', em: 0.1, volume: 0.55 },
  { ficheiro: 'impacto-grave', em: 2.95, volume: 0.6 },
  { ficheiro: 'textura', em: 4.5, volume: 0.45 },
  { ficheiro: 'zoom', em: 6.55, volume: 0.6 },
  { ficheiro: 'whoosh2', em: 7.3, volume: 0.45 },
  // Cena 02
  { ficheiro: 'hit', em: 8.15, volume: 0.55 },
  { ficheiro: 'pulso', em: 11.0, volume: 0.7 },
  { ficheiro: 'glitch', em: 13.3, volume: 0.45 },
  { ficheiro: 'swish', em: 15.5, volume: 0.45 },
  { ficheiro: 'pulso', em: 17.6, volume: 0.7 },
  { ficheiro: 'caos', em: 17.9, volume: 0.55 },
  // Cena 03
  { ficheiro: 'impulso', em: 20.85, volume: 0.75 },
  { ficheiro: 'encaixe', em: 21.45, volume: 0.5 },
  { ficheiro: 'encaixe', em: 21.75, volume: 0.45 },
  { ficheiro: 'encaixe', em: 22.05, volume: 0.4 },
  { ficheiro: 'pop', em: 23.8, volume: 0.35 },
  { ficheiro: 'pop', em: 24.4, volume: 0.35 },
  { ficheiro: 'pop', em: 25.0, volume: 0.35 },
  { ficheiro: 'swish', em: 26.3, volume: 0.4 },
  { ficheiro: 'whoosh1', em: 27.9, volume: 0.5 },
  // Cena 04
  ...[0, 1, 2, 3, 4].flatMap((i) => [
    { ficheiro: 'carta', em: carta(i) - 0.05, volume: 0.5 },
    { ficheiro: 'assentar', em: carta(i) + 0.55, volume: 0.5 },
  ]),
  { ficheiro: 'leque', em: CENAS.servicos.inicio + CARTAS.leque, volume: 0.6 },
  { ficheiro: 'whoosh2', em: CENAS.servicos.inicio + CARTAS.junta, volume: 0.5 },
  // Cena 05
  { ficheiro: 'glitch', em: 44.6, volume: 0.25 },
  { ficheiro: 'passo', em: 45.25, volume: 0.6 },
  { ficheiro: 'passo', em: 47.45, volume: 0.6 },
  { ficheiro: 'passo', em: 49.25, volume: 0.6 },
  { ficheiro: 'encaixe', em: 50.3, volume: 0.45 },
  { ficheiro: 'brilho', em: 51.8, volume: 0.35 },
  // Cena 06
  { ficheiro: 'whoosh1', em: 53.80, volume: 0.45 },
  { ficheiro: 'hit', em: 56.25, volume: 0.45 },
  { ficheiro: 'botao', em: 58.40, volume: 0.6 },
  { ficheiro: 'riser', em: 58.70, volume: 0.35, ate: 2.6, fadeSaida: 0.3 },
  { ficheiro: 'assinatura', em: 61.25, volume: 0.6 },
  { ficheiro: 'impacto-grave', em: 61.25, volume: 0.35 },
];

// Duração de cada ficheiro de locução (medida com ffprobe), para baixar a música enquanto a voz fala.
export const DURACAO_LOCUCAO: Record<string, number> = {
  l1: 4.49, l2: 9.43, l3: 2.04, l4: 7.76, l5: 11.23, l6: 7.97, l7: 5.56,
};

/** Janelas [início, fim] em segundos absolutos em que há voz. */
export const janelasVoz = () =>
  LOCUCAO.map((p) => {
    const de = p.de ?? 0;
    const ate = p.ate ?? DURACAO_LOCUCAO[p.ficheiro];
    return [p.em, p.em + (ate - de)] as const;
  });
