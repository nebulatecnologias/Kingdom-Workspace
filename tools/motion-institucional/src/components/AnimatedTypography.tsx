import React from 'react';
import { ease, prog, mix } from '../lib/anim';
import { LETRA } from '../config/BrandConfig';

export interface Parte {
  texto: string;
  cor?: string;
  peso?: number;
}

interface Props {
  partes: Parte[] | string;
  t: number; // segundos locais
  entrada: number; // quando começa a entrar
  saida?: number; // quando começa a sair (opcional)
  stagger?: number;
  duracao?: number;
  tamanho: number;
  cor?: string;
  peso?: number;
  espacamento?: number;
  alinhamento?: 'left' | 'center' | 'right';
  modo?: 'palavras' | 'letras';
  direcaoSaida?: 'cima' | 'baixo';
  style?: React.CSSProperties;
  largura?: number;
  /** desfoque na entrada (px) para dar sensação de velocidade */
  desfoque?: number;
}

/**
 * Tipografia cinética com máscara: cada palavra (ou letra) sobe por trás de uma linha invisível,
 * com desaceleração exponencial e stagger. A saída acelera e é mais curta do que a entrada.
 */
export const TextoMascara: React.FC<Props> = ({
  partes,
  t,
  entrada,
  saida,
  stagger = 0.06,
  duracao = 0.9,
  tamanho,
  cor = '#fff',
  peso = 500,
  espacamento = -0.03,
  alinhamento = 'center',
  modo = 'palavras',
  direcaoSaida = 'cima',
  style,
  largura,
  desfoque = 0,
}) => {
  const lista: Parte[] = typeof partes === 'string' ? [{ texto: partes }] : partes;
  // Divide em unidades mantendo o estilo de cada parte.
  const unidades: { texto: string; cor?: string; peso?: number; espaco: boolean; quebra?: boolean }[] = [];
  lista.forEach((p) => {
    const bocados = p.texto.split(/(\n|[ \t]+)/).filter((b) => b.length);
    bocados.forEach((b) => {
      if (b === '\n') {
        unidades.push({ texto: '', espaco: true, quebra: true });
      } else if (/^\s+$/.test(b)) {
        unidades.push({ texto: ' ', espaco: true });
      } else if (modo === 'letras') {
        Array.from(b).forEach((l) => unidades.push({ texto: l, cor: p.cor, peso: p.peso, espaco: false }));
      } else {
        unidades.push({ texto: b, cor: p.cor, peso: p.peso, espaco: false });
      }
    });
  });

  let indice = 0;
  const total = unidades.filter((u) => !u.espaco).length;
  return (
    <div
      style={{
        fontFamily: LETRA,
        fontSize: tamanho,
        fontWeight: peso,
        color: cor,
        letterSpacing: `${espacamento}em`,
        lineHeight: 1.08,
        textAlign: alinhamento,
        width: largura,
        ...style,
      }}
    >
      {unidades.map((u, k) => {
        if (u.quebra) return <br key={k} />;
        if (u.espaco) return <span key={k}> </span>;
        const i = indice++;
        const pe = ease.outExpo(prog(t, entrada + i * stagger, entrada + i * stagger + duracao));
        let y = mix(105, 0, pe);
        let opacidade = Math.min(1, pe * 2.2);
        let blur = desfoque * (1 - pe);
        if (saida !== undefined) {
          const j = direcaoSaida === 'cima' ? i : total - 1 - i;
          const ps = ease.inCubic(prog(t, saida + j * stagger * 0.6, saida + j * stagger * 0.6 + duracao * 0.55));
          y += direcaoSaida === 'cima' ? -105 * ps : 105 * ps;
          opacidade *= 1 - ps;
          blur += desfoque * ps;
        }
        return (
          <span
            key={k}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'top',
              padding: '0.06em 0.02em 0.12em',
              margin: '-0.06em -0.02em -0.12em',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${y}%)`,
                opacity: opacidade,
                color: u.cor,
                fontWeight: u.peso,
                filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
                whiteSpace: 'pre',
              }}
            >
              {u.texto}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Texto pequeno de apoio (etiquetas, números, contactos) com entrada em fade e deslize curto. */
export const Etiqueta: React.FC<{
  texto: string;
  t: number;
  entrada: number;
  saida?: number;
  tamanho?: number;
  cor?: string;
  peso?: number;
  maiusculas?: boolean;
  style?: React.CSSProperties;
}> = ({ texto, t, entrada, saida, tamanho = 22, cor = '#fff', peso = 500, maiusculas = false, style }) => {
  const pe = ease.outCubic(prog(t, entrada, entrada + 0.6));
  const ps = saida === undefined ? 0 : ease.inCubic(prog(t, saida, saida + 0.35));
  return (
    <div
      style={{
        fontFamily: LETRA,
        fontSize: tamanho,
        fontWeight: peso,
        color: cor,
        letterSpacing: maiusculas ? '0.14em' : '0',
        textTransform: maiusculas ? 'uppercase' : undefined,
        opacity: pe * (1 - ps),
        transform: `translateY(${(1 - pe) * 14 - ps * 10}px)`,
        ...style,
      }}
    >
      {texto}
    </div>
  );
};
