import React from 'react';
import { clamp, ease, mix, prog } from '../lib/anim';
import { LETRA_FLEX } from './fonte';
import { COR } from '../config/BrandConfig';

interface Props {
  /** Texto; as palavras entre [ ] ficam em destaque e \n parte a linha. */
  texto: string;
  t: number;
  entrada: number;
  saida?: number;
  tamanho: number;
  cor?: string;
  corDestaque?: string;
  peso?: number;
  pesoDestaque?: number;
  alinhamento?: 'left' | 'center' | 'right';
  /** intervalo entre palavras (s) */
  stagger?: number;
  duracao?: number;
  modo?: 'palavras' | 'letras';
  entrelinha?: number;
  espacamento?: number;
  style?: React.CSSProperties;
}

/**
 * Tipografia cinética leve (Google Sans Flex 300): cada palavra roda de trás para a frente
 * no eixo X, a sair de um desfoque, com desaceleração exponencial. A saída é mais rápida.
 */
export const TextoVidro: React.FC<Props> = ({
  texto,
  t,
  entrada,
  saida,
  tamanho,
  cor = '#fff',
  corDestaque = COR.laranja,
  peso = 300,
  pesoDestaque = 400,
  alinhamento = 'center',
  stagger = 0.05,
  duracao = 0.75,
  modo = 'palavras',
  entrelinha = 1.12,
  espacamento = -0.02,
  style,
}) => {
  const linhas = texto.split('\n');
  let indice = 0;
  const total = texto.replace(/[[\]\n]/g, ' ').split(/\s+/).filter(Boolean).length;
  const sai = saida !== undefined ? ease.inCubic(prog(t, saida, saida + 0.4)) : 0;
  if (t < entrada - 0.05 || sai >= 1) return null;
  return (
    <div
      style={{
        fontFamily: LETRA_FLEX,
        fontSize: tamanho,
        fontWeight: peso,
        color: cor,
        lineHeight: entrelinha,
        letterSpacing: `${espacamento}em`,
        textAlign: alinhamento,
        perspective: 900,
        ...style,
      }}
    >
      {linhas.map((linha, li) => (
        <div key={li} style={{ whiteSpace: 'nowrap' }}>
          {linha
            .split(/(\[[^\]]+\]|\s+)/)
            .filter((b) => b.length)
            .map((bocado, bi) => {
              if (/^\s+$/.test(bocado)) return <span key={bi}> </span>;
              const destaque = bocado.startsWith('[');
              const palavra = destaque ? bocado.slice(1, -1) : bocado;
              const unidades = modo === 'letras' ? Array.from(palavra) : [palavra];
              return (
                <span key={bi} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                  {unidades.map((u, ui) => {
                    const i = indice++;
                    const passo = modo === 'letras' ? stagger * 0.35 : stagger;
                    const p = ease.outExpo(prog(t, entrada + i * passo, entrada + i * passo + duracao));
                    const ps = clamp(sai * 1.3 - (i / Math.max(total, 1)) * 0.3);
                    return (
                      <span
                        key={ui}
                        style={{
                          display: 'inline-block',
                          transformOrigin: '50% 100%',
                          transform: `translateY(${mix(0.45, 0, p) + ps * -0.35}em) rotateX(${mix(-70, 0, p) + ps * 50}deg)`,
                          opacity: clamp(p * 1.6) * (1 - ps),
                          filter: `blur(${mix(14, 0, p) + ps * 10}px)`,
                          color: destaque ? corDestaque : undefined,
                          fontWeight: destaque ? pesoDestaque : undefined,
                        }}
                      >
                        {u}
                      </span>
                    );
                  })}
                </span>
              );
            })}
        </div>
      ))}
    </div>
  );
};
