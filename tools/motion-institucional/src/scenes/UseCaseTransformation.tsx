import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { Aurora, FOTOS, Fotografia, Grelha, SOMBRA_DESERTO, temFoto } from '../components/BackgroundEffects';
import { Etiqueta, TextoMascara } from '../components/AnimatedTypography';
import { Globo } from '../components/GlobeLogo';
import { CASO, COR, LETRA } from '../config/BrandConfig';
import { CENAS } from '../config/timeline';
import { aleatorio, clamp, ease, mix, prog, useT } from '../lib/anim';

const PASSOS = [45.25, 47.45, 49.25];
const DEPOIS = 50.3;
const FECHO = 51.75;
const CX = 1310;
const CY = 500;
const CEL = 132;
const ESP = 24;

const rnd = Array.from({ length: 9 }, (_, i) => {
  const r = aleatorio(500 + i * 13);
  return [r(), r(), r(), r(), r()];
});
// Módulos que o diagnóstico assinala.
const ASSINALADOS = [1, 5, 6];

/**
 * Cena 05 (44–53 s), cenário ilustrativo: uma estrutura de módulos soltos passa por
 * diagnóstico, definição de soluções e implementação, fica integrada e transforma-se no globo da marca.
 */
export const UseCaseTransformation: React.FC = () => {
  const local = useT();
  const t = local + CENAS.caso.inicio;

  const alinhar = ease.outBack(prog(t, PASSOS[1] + 0.1, PASSOS[1] + 1.0), 1.15);
  const implementar = ease.inOutCubic(prog(t, PASSOS[2] + 0.1, PASSOS[2] + 1.0));
  const solido = ease.outCubic(prog(t, DEPOIS, DEPOIS + 0.7));
  const paraGlobo = ease.inOutQuint(prog(t, FECHO, FECHO + 0.9));
  const deserto = temFoto(FOTOS.deserto);
  const lago = temFoto(FOTOS.lago);
  // O deserto abre a cena (potencial, sem direção) e sobe como uma cortina antes do diagnóstico.
  const FIM_DESERTO = 45.85;
  const cortina = deserto ? ease.inOutQuint(prog(t, FIM_DESERTO, FIM_DESERTO + 0.6)) : 1;
  const sobreFoto = deserto && t < FIM_DESERTO + 0.3;
  const scan = deserto ? prog(t, FIM_DESERTO + 0.45, FIM_DESERTO + 1.75) : prog(t, PASSOS[0] + 0.1, PASSOS[0] + 1.6);
  const fotoLago = lago ? ease.outCubic(prog(t, DEPOIS + 0.1, DEPOIS + 0.8)) : 0;
  const GRADE = 2 * (CEL + ESP) + CEL + ESP * 0.6;
  const G0 = { x: CX - GRADE / 2, y: CY - GRADE / 2 };
  const LAGO_W = GRADE * 1.46;

  const modulos = rnd.map((r, i) => {
    const col = (i % 3) - 1;
    const lin = Math.floor(i / 3) - 1;
    const ox = CX + col * (CEL + ESP);
    const oy = CY + lin * (CEL + ESP);
    // posição desorganizada
    const sx = ox + (r[0] - 0.5) * 220;
    const sy = oy + (r[1] - 0.5) * 180;
    const rot = (r[2] - 0.5) * 34;
    const tam = CEL * (0.7 + r[3] * 0.25);
    const flutua = (1 - alinhar) * Math.sin(t * 1.4 + i) * 6;
    return {
      x: mix(sx, ox, alinhar) + flutua,
      y: mix(sy, oy, alinhar) - flutua,
      rot: mix(rot, 0, alinhar),
      tam: mix(tam, CEL + mix(0, ESP * 0.6, solido), alinhar),
      cheio: clamp(implementar * 3 - (i / 9) * 2),
      i,
    };
  });

  const ligacoes: [number, number][] = [
    [0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8],
  ];

  const textoFora = prog(t, FECHO - 0.1, FECHO + 0.4);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.marfim, overflow: 'hidden' }}>
      <Aurora paleta="marfim" t={t} />
      <Grelha cor="rgba(43,40,80,1)" opacidade={0.04} />

      {/* estrutura de módulos */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease.inCubic(prog(t, FECHO + 0.2, FECHO + 0.7)) }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${CX}px ${CY}px`,
            transform: `translate(${mix(0, 960 - CX, paraGlobo)}px, ${mix(0, 430 - CY, paraGlobo)}px) scale(${mix(1, 0.6, paraGlobo)})`,
          }}
        >
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {ligacoes.map(([a, b], k) => {
              const A = modulos[a];
              const B = modulos[b];
              const desenho = ease.inOutCubic(prog(t, PASSOS[1] + 0.6 + k * 0.03, PASSOS[1] + 1.2 + k * 0.03));
              const fluxo = ((t * 0.8 + k * 0.13) % 1 + 1) % 1;
              return (
                <g key={k}>
                  <line
                    x1={A.x}
                    y1={A.y}
                    x2={mix(A.x, B.x, desenho)}
                    y2={mix(A.y, B.y, desenho)}
                    stroke={implementar > 0.5 ? COR.indigo : 'rgba(43,40,80,0.35)'}
                    strokeWidth={mix(2, 5, implementar)}
                    strokeDasharray={implementar > 0.5 ? undefined : '8 8'}
                  />
                  {implementar > 0.2 && (
                    <circle cx={mix(A.x, B.x, fluxo)} cy={mix(A.y, B.y, fluxo)} r={6} fill={COR.laranja} opacity={implementar * (1 - solido * 0.6)} />
                  )}
                </g>
              );
            })}
          </svg>
          {modulos.map((m) => {
            const marcado = ASSINALADOS.includes(m.i);
            // o diagnóstico passa por cima e assinala os gargalos
            const assinala = marcado ? ease.outCubic(prog(t, PASSOS[0] + 0.3 + m.i * 0.08, PASSOS[0] + 0.6 + m.i * 0.08)) * (1 - alinhar) : 0;
            return (
              <div
                key={m.i}
                style={{
                  position: 'absolute',
                  left: m.x - m.tam / 2,
                  top: m.y - m.tam / 2,
                  width: m.tam,
                  height: m.tam,
                  borderRadius: 26,
                  transform: `rotate(${m.rot}deg)`,
                  background: m.cheio > 0 ? `rgba(43,40,80,${m.cheio})` : 'rgba(255,255,255,0.9)',
                  border: `2px solid ${assinala > 0.05 ? `rgba(255,82,26,${assinala})` : 'rgba(43,40,80,0.18)'}`,
                  boxShadow: `0 20px 40px -24px rgba(28,26,48,${mix(0.2, 0.45, solido)})`,
                  boxSizing: 'border-box',
                  opacity: mix(m.i % 4 === 2 ? 0.55 : 0.9, 1, alinhar),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ width: 34, height: 6, borderRadius: 3, background: m.cheio > 0.5 ? 'rgba(255,255,255,0.7)' : 'rgba(43,40,80,0.25)' }} />
                {fotoLago > 0 && (
                  // os módulos integrados formam uma só imagem nítida: o lago com o nevoeiro a levantar
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 24,
                      opacity: fotoLago,
                      backgroundImage: `url(${staticFile(FOTOS.lago)})`,
                      backgroundSize: `${LAGO_W}px ${GRADE}px`,
                      backgroundPosition: `${-(m.x - m.tam / 2 - G0.x) - (LAGO_W - GRADE) / 2}px ${-(m.y - m.tam / 2 - G0.y)}px`,
                    }}
                  />
                )}
              </div>
            );
          })}
          {/* lente de diagnóstico */}
          {scan > 0 && scan < 1 && (
            <div
              style={{
                position: 'absolute',
                left: mix(CX - 300, CX + 300, ease.inOutSine(scan)) - 120,
                top: CY - 120 + Math.sin(scan * Math.PI * 2) * 120,
                width: 240,
                height: 240,
                borderRadius: '50%',
                border: `3px solid ${COR.laranja}`,
                background: 'rgba(255,82,26,0.06)',
                opacity: Math.sin(scan * Math.PI),
              }}
            />
          )}
        </div>
      </div>

      {/* globo da marca: a estrutura transforma-se no símbolo */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 160,
          top: 430 - 160,
          opacity: ease.outCubic(prog(t, FECHO + 0.2, FECHO + 0.6)),
          transform: `scale(${mix(0.8, 1, ease.outCubic(prog(t, FECHO + 0.2, FECHO + 1.0)))})`,
        }}
      >
        <Globo tamanho={320} tracado={prog(t, FECHO + 0.1, FECHO + 1.1)} preenchimento={ease.outCubic(prog(t, FECHO + 0.9, FECHO + 1.3))} cor={COR.indigo} corTraco={COR.violeta} espessura={5} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center' }}>
        <TextoMascara
          partes={[{ texto: 'Do diagnóstico à ' }, { texto: 'autonomia.', cor: COR.violeta }]}
          t={t}
          entrada={FECHO + 0.45}
          stagger={0.07}
          tamanho={88}
          peso={500}
          cor={COR.tinta}
        />
      </div>

      {deserto && cortina < 1 && (
        <Fotografia
          src={FOTOS.deserto}
          progresso={prog(t, CENAS.caso.inicio, FIM_DESERTO + 0.6)}
          escala={[1.12, 1.02]}
          deslocar={[-40, 0]}
          sombra={SOMBRA_DESERTO}
          style={{ clipPath: `inset(0 0 ${cortina * 100}% 0)` }}
        />
      )}

      {/* coluna de texto */}
      <div style={{ position: 'absolute', left: 160, top: 150, width: 960, opacity: 1 - textoFora }}>
        <Etiqueta texto={CASO.etiqueta} t={t} entrada={44.35} tamanho={22} cor={sobreFoto ? 'rgba(250,249,245,0.8)' : COR.cinza} maiusculas />
        <div style={{ position: 'absolute', top: 70, width: 1200 }}>
          {CASO.antes.map((l, i) => (
            <TextoMascara key={l} partes={l} t={t} entrada={44.45 + i * 0.2} saida={deserto ? FIM_DESERTO - 0.15 : PASSOS[0] + 0.7} stagger={0.06} tamanho={deserto ? 74 : 68} peso={500} cor={deserto ? (i ? 'rgba(250,249,245,0.8)' : COR.marfim) : i ? COR.cinza : COR.tinta} alinhamento="left" />
          ))}
        </div>
        {/* passos */}
        <div style={{ position: 'absolute', top: 120, width: 760 }}>
          {CASO.passos.map((p, i) => {
            const entra = ease.outExpo(prog(t, PASSOS[0] + 1.35 + i * 0.12, PASSOS[0] + 2.0 + i * 0.12));
            const ativo = prog(t, PASSOS[i], PASSOS[i] + 0.4);
            const feito = i < 2 ? prog(t, PASSOS[i + 1], PASSOS[i + 1] + 0.3) : prog(t, DEPOIS, DEPOIS + 0.3);
            const sai = ease.inCubic(prog(t, DEPOIS - 0.15 + i * 0.06, DEPOIS + 0.3 + i * 0.06));
            const barra = i < 2 ? prog(t, PASSOS[i], PASSOS[i + 1]) : prog(t, PASSOS[2], DEPOIS);
            return (
              <div
                key={p}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 28,
                  height: 118,
                  fontFamily: LETRA,
                  opacity: entra * (1 - sai),
                  transform: `translateX(${(1 - entra) * -40 - sai * 40}px)`,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    border: `2px solid ${ativo > 0.5 ? COR.laranja : 'rgba(43,40,80,0.2)'}`,
                    background: feito > 0.5 ? COR.laranja : 'transparent',
                    color: feito > 0.5 ? '#fff' : ativo > 0.5 ? COR.laranja : COR.cinza,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  {feito > 0.5 ? '✓' : `0${i + 1}`}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 58, fontWeight: 500, letterSpacing: '-0.03em', color: mix(0, 1, ativo) > 0.5 ? COR.tinta : 'rgba(28,26,48,0.32)' }}>{p}</div>
                  <div style={{ marginTop: 10, height: 3, borderRadius: 2, background: 'rgba(43,40,80,0.1)' }}>
                    <div style={{ width: `${barra * 100}%`, height: 3, borderRadius: 2, background: COR.laranja }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* depois */}
        <div style={{ position: 'absolute', top: 110, width: 960 }}>
          {CASO.depois.map((l, i) => (
            <TextoMascara
              key={l}
              partes={l}
              t={t}
              entrada={DEPOIS + 0.45 + i * 0.22}
              stagger={0.06}
              tamanho={76}
              peso={500}
              cor={i === 2 ? COR.violeta : COR.tinta}
              alinhamento="left"
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
