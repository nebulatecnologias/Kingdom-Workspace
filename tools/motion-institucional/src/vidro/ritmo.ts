// Grelha rítmica da trilha «Percussion Trailer» (84,2 s, 134 BPM), medida com librosa.
// Os cortes e as entradas do vídeo caem em batidas e compassos desta grelha.

export const FPS = 30;
export const DURACAO = 84.2;

/** Duração de uma batida, em segundos. */
export const BATIDA = 0.44775;
/** Primeira batida forte da trilha. */
const T0 = 1.8631;
/** Primeiro tempo do compasso zero (os compassos têm 4 batidas). */
const C0 = 0.968;

/** Instante da batida n (a batida 0 é o primeiro golpe, aos 1,86 s). */
export const batida = (n: number) => T0 + n * BATIDA;
/** Instante do início do compasso n. */
export const compasso = (n: number) => C0 + n * 4 * BATIDA;

// Secções da trilha (por compasso):
//  0–6  arranque forte       7 respiração      8–12 segunda vaga     13 respiração
//  14–28 parte média, percussão cada vez mais densa  29 descida   30–31 pausa e subida
//  32–36 clímax              37 respiração     38–42 clímax final    43–46 cauda
export const CENA = {
  abertura: { inicio: 0, fim: compasso(7) },
  problema: { inicio: compasso(7), fim: compasso(14) },
  solucao: { inicio: compasso(14), fim: compasso(18) },
  servicos: { inicio: compasso(18), fim: compasso(30) },
  metodo: { inicio: compasso(30), fim: compasso(37) },
  fecho: { inicio: compasso(37), fim: DURACAO },
} as const;

/** Claridade do fundo ao longo do vídeo: 0 noite, 1 vidro claro. */
export const CLARO = { entra: compasso(14), sai: compasso(30) } as const;
