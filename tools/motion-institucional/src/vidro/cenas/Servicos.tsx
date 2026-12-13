import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COR, SERVICOS, IconeServico } from '../../config/BrandConfig';
import { clamp, deriva, ease, mix, molaEm, prog } from '../../lib/anim';
import { IconeVidro } from '../IconeVidro';
import { NomeIcone } from '../icones';
import { TextoVidro } from '../TextoVidro';
import { LETRA_FLEX } from '../fonte';
import { PainelVidro, Tubo, caminhoOnda, clarao } from '../materiais';
import { BATIDA, compasso } from '../ritmo';

// Serviços (compassos 18–29): carrossel 3D de cartões de vidro claro, um a cada dois compassos.
// No compasso 29 os cinco deitam-se num plano inclinado, como a colagem da imagem de referência.

const TITULO = compasso(18);
const ENTRADAS = [19, 21, 23, 25, 27].map(compasso);
const COLAGEM = compasso(29);
const FIM = compasso(30);

const CARTAO = { w: 1080, h: 560 };
const ICONE: Record<IconeServico, NomeIcone> = {
  editorial: 'editar',
  estrategia: 'bussola',
  assessoria: 'camara',
  tecnologia: 'engrenagem',
  vendas: 'grafico',
};

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; o: number; blur: number };
// Pose no carrossel em função de s: -1 à espera (direita), 0 ativo, 1 recuado à esquerda, 2 a sair.
const POSES: Pose[] = [
  { x: 1500, y: 40, z: -300, rx: 6, ry: -50, rz: 4, s: 1, o: 0, blur: 0 },
  { x: 0, y: 0, z: 0, rx: 5, ry: -9, rz: 0, s: 1, o: 1, blur: 0 },
  { x: -760, y: -30, z: -700, rx: 4, ry: 32, rz: -2, s: 1, o: 0.6, blur: 5 },
  { x: -1500, y: -60, z: -1400, rx: 4, ry: 42, rz: -3, s: 1, o: 0, blur: 9 },
];
const poseCarrossel = (s: number): Pose => {
  const v = clamp(s, -1, 2) + 1;
  const i = Math.min(2, Math.floor(v));
  const f = v - i;
  const a = POSES[i];
  const b = POSES[i + 1];
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k as keyof Pose], b[k as keyof Pose], f)])) as Pose;
};
// Pose na colagem final (plano inclinado).
const COLAGEM_XY = [
  [-560, -250],
  [330, -300],
  [-120, 60],
  [600, 130],
  [-560, 380],
];
const poseColagem = (k: number, t: number): Pose => ({
  x: COLAGEM_XY[k][0] + deriva(t * 0.5, k) * 14,
  y: COLAGEM_XY[k][1] + 40 + deriva(t * 0.5, k + 4) * 10,
  z: k === 4 ? 60 : 0,
  rx: 40,
  ry: 0,
  rz: -22,
  s: 0.56,
  o: 1,
  blur: 0,
});

// ---------------------------------------------------------------- visualizações de cada serviço

const Vis: React.FC<{ icone: IconeServico; t: number; em: number; k: number }> = ({ icone, t, em, k }) => {
  const p = (a: number, d = 0.7) => ease.outCubic(prog(t, em + a, em + a + d));
  if (icone === 'editorial') {
    // páginas de proposta em vidro, a abrir em leque
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        {[0, 1, 2].map((i) => (
          <PainelVidro
            key={i}
            tema="claro"
            largura={230}
            altura={300}
            raio={18}
            style={{ left: 90 + i * 70 * p(0.3 + i * 0.12), top: 80 - i * 18 * p(0.3), transform: `rotate(${(i - 1) * 8 * p(0.3 + i * 0.1)}deg)` }}
          >
            <div style={{ position: 'absolute', left: 22, top: 26, width: 110, height: 12, borderRadius: 6, background: COR.laranja, opacity: 0.85 }} />
            {[0, 1, 2, 3, 4, 5].map((l) => (
              <div key={l} style={{ position: 'absolute', left: 22, top: 62 + l * 30, width: (150 - (l % 3) * 30) * p(0.5 + l * 0.06), height: 8, borderRadius: 4, background: COR.indigo, opacity: 0.16 }} />
            ))}
          </PainelVidro>
        ))}
      </div>
    );
  }
  if (icone === 'estrategia') {
    // um rumo: curva que sobe numa grelha, sem valores
    return (
      <PainelVidro tema="claro" largura={400} altura={330} raio={26} style={{ left: 30, top: 50 }}>
        <svg width={400} height={330} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {[0, 1, 2, 3].map((l) => (
            <line key={l} x1={30} x2={370} y1={70 + l * 62} y2={70 + l * 62} stroke={COR.indigo} strokeOpacity={0.14} strokeDasharray="4 6" />
          ))}
          <Tubo id={`sv-e${k}`} d="M30 270 C 120 260, 150 200, 210 180 S 300 90, 370 70" largura={14} cores={[COR.lavanda, COR.luz, COR.violeta]} gradiente={[30, 0, 370, 0]} progresso={p(0.4, 1.1)} />
          <Tubo id={`sv-f${k}`} d="M30 290 C 140 300, 190 250, 250 240 S 330 170, 370 150" largura={10} cores={['#FF8A57', COR.laranja, COR.brasa]} gradiente={[30, 0, 370, 0]} progresso={p(0.7, 1.1)} opacidade={0.9} />
        </svg>
      </PainelVidro>
    );
  }
  if (icone === 'assessoria') {
    // leitor de vídeo e canais
    const play = p(0.4);
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        <PainelVidro tema="claro" largura={390} altura={240} raio={26} style={{ left: 30, top: 50 }}>
          <div style={{ position: 'absolute', inset: 14, borderRadius: 16, background: `linear-gradient(130deg, ${COR.luz}, ${COR.lavanda} 50%, #FF8A57)`, opacity: 0.55 }} />
          <div style={{ position: 'absolute', left: 165, top: 90, width: 64, height: 64, borderRadius: 32, background: 'rgba(255,255,255,0.85)', transform: `scale(${play})`, boxShadow: '0 10px 30px rgba(43,40,80,0.25)' }}>
            <svg width={64} height={64}>
              <path d="M26 20 L46 32 L26 44 Z" fill={COR.laranja} />
            </svg>
          </div>
          <div style={{ position: 'absolute', left: 30, right: 30, bottom: 26, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.6)' }}>
            <div style={{ width: `${mix(0, 70, p(0.6, 2.4))}%`, height: 6, borderRadius: 3, background: COR.laranja }} />
          </div>
        </PainelVidro>
        {(['conversa', 'sino', 'pessoa'] as NomeIcone[]).map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 60 + i * 120, top: 320, transform: `scale(${ease.outBack(p(0.6 + i * 0.15, 0.6))})` }}>
            <PainelVidro tema="claro" largura={96} altura={96} raio={48}>
              <div style={{ position: 'absolute', left: 12, top: 12 }}>
                <IconeVidro nome={n} tamanho={72} id={`sv-a${k}${i}`} paleta={i === 1 ? 'violeta' : 'laranja'} />
              </div>
            </PainelVidro>
          </div>
        ))}
      </div>
    );
  }
  if (icone === 'tecnologia') {
    // painel de gestão em vidro: barra lateral, blocos e um interruptor
    const liga = p(1.0, 0.4);
    return (
      <PainelVidro tema="claro" largura={420} altura={380} raio={28} style={{ left: 20, top: 30 }}>
        <div style={{ position: 'absolute', left: 16, top: 16, bottom: 16, width: 64, borderRadius: 20, background: COR.indigo, opacity: 0.92 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 18, top: 22 + i * 56, width: 28, height: 28, borderRadius: 9, background: i === 1 ? COR.laranja : 'rgba(255,255,255,0.25)' }} />
          ))}
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 100, top: 26 + i * 70, height: 50, width: 290 * p(0.3 + i * 0.12), borderRadius: 14, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.9)' }}>
            <div style={{ position: 'absolute', left: 14, top: 18, width: 120 - i * 25, height: 12, borderRadius: 6, background: COR.indigo, opacity: 0.2 }} />
            <div style={{ position: 'absolute', right: 14, top: 13, width: 46, height: 24, borderRadius: 12, background: i === 0 ? mixCor(liga) : 'rgba(43,40,80,0.15)' }}>
              <div style={{ position: 'absolute', top: 3, left: i === 0 ? mix(3, 25, liga) : 3, width: 18, height: 18, borderRadius: 9, background: '#fff' }} />
            </div>
          </div>
        ))}
        <svg width={420} height={380} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <Tubo id={`sv-t${k}`} d="M110 340 C 170 330, 200 260, 260 280 S 350 250, 395 236" largura={12} cores={['#FF8A57', COR.laranja, COR.luz]} gradiente={[110, 0, 395, 0]} progresso={p(0.8, 1.0)} />
        </svg>
      </PainelVidro>
    );
  }
  // vendas: funil em três colunas (processo, sistema, equipa) com cartões a avançar
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {[0, 1, 2].map((c) => (
        <PainelVidro key={c} tema="claro" largura={128} altura={330} raio={22} style={{ left: 20 + c * 142, top: 50 }}>
          <div style={{ position: 'absolute', left: 16, top: 18, width: 60, height: 10, borderRadius: 5, background: c === 2 ? COR.laranja : COR.indigo, opacity: c === 2 ? 0.9 : 0.3 }} />
        </PainelVidro>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const avanco = clamp(prog(t, em + 0.4 + i * BATIDA, em + 2.8 + i * BATIDA) * 2.2 - i * 0.15, 0, 2);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 34 + avanco * 142,
              top: 110 + i * 62,
              width: 100,
              height: 46,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.92)',
              boxShadow: '0 8px 20px rgba(43,40,80,0.14)',
              opacity: clamp(prog(t, em + 0.2 + i * 0.1, em + 0.6 + i * 0.1)),
            }}
          >
            <div style={{ position: 'absolute', left: 10, top: 17, width: 12, height: 12, borderRadius: 6, background: avanco > 1.6 ? COR.laranja : COR.lavanda }} />
            <div style={{ position: 'absolute', left: 30, top: 19, width: 52, height: 8, borderRadius: 4, background: COR.indigo, opacity: 0.2 }} />
          </div>
        );
      })}
    </div>
  );
};

/** Parte títulos longos em duas linhas equilibradas. */
const partirTitulo = (t: string) => {
  if (t.length <= 22) return t;
  const meio = t.length / 2;
  let melhor = -1;
  for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (melhor < 0 || Math.abs(i - meio) < Math.abs(melhor - meio))) melhor = i;
  return melhor < 0 ? t : t.slice(0, melhor) + '\n' + t.slice(melhor + 1);
};

const mixCor = (p: number) => (p > 0.5 ? COR.laranja : 'rgba(43,40,80,0.15)');

// ---------------------------------------------------------------- elementos de interface a flutuar

/** Peças de interface em vidro à volta do carrossel (como na referência): navegação, botão e lista. */
const Flutuantes: React.FC<{ t: number; colagem: number }> = ({ t, colagem }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pecas = [
    { em: TITULO + BATIDA, x: 110, y: 930, w: 330, h: 104 },
    { em: TITULO + 2 * BATIDA, x: 1700, y: 200, w: 112, h: 112 },
    { em: TITULO + 3 * BATIDA, x: 1500, y: 905, w: 330, h: 120 },
  ];
  return (
    <AbsoluteFill style={{ opacity: 1 - colagem }}>
      {pecas.map((pc, i) => {
        if (t < pc.em - 0.1) return null;
        const m = molaEm(frame, fps, pc.em - 0.05, 12, 150);
        const dx = deriva(t * 0.6, i + 20) * 14;
        const dy = deriva(t * 0.6, i + 30) * 12;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: pc.x + dx,
              top: pc.y + dy + (1 - m) * 160,
              transform: `perspective(1000px) rotateX(${(1 - m) * 50 + 8}deg) rotateY(${(i - 1) * 12}deg) scale(${mix(0.6, 1, m)})`,
              opacity: clamp(m * 2),
            }}
          >
            {i === 0 && (
              <div style={{ position: 'relative', width: pc.w, height: pc.h, borderRadius: pc.h / 2, background: `linear-gradient(135deg, ${COR.luz}, ${COR.violeta} 60%, ${COR.indigo})`, boxShadow: '0 24px 50px rgba(43,40,80,0.3), inset 0 1px 0 rgba(255,255,255,0.5)' }}>
                {(['pessoa', 'conversa', 'sino'] as NomeIcone[]).map((n, j) => (
                  <div key={n} style={{ position: 'absolute', left: 26 + j * 100, top: 14, width: 76, height: 76, borderRadius: 38, background: j === 1 ? 'rgba(255,255,255,0.22)' : 'transparent' }}>
                    <div style={{ position: 'absolute', left: 8, top: 8 }}>
                      <IconeVidro nome={n} tamanho={60} id={`fl-n${j}`} paleta={j === 1 ? 'laranja' : 'violeta'} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {i === 1 && (
              <PainelVidro tema="claro" largura={pc.w} altura={pc.h} raio={pc.h / 2}>
                <div style={{ position: 'absolute', left: 16, top: 16 }}>
                  <IconeVidro nome="localizacao" tamanho={80} id="fl-b" />
                </div>
              </PainelVidro>
            )}
            {i === 2 && (
              <PainelVidro tema="claro" largura={pc.w} altura={pc.h} raio={28}>
                {[0, 1].map((r) => (
                  <div key={r} style={{ position: 'absolute', left: 24, top: 28 + r * 40, display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 22, height: 22, borderRadius: 11, background: r === 0 ? COR.laranja : 'rgba(43,40,80,0.14)' }} />
                    <div style={{ width: 200 - r * 60, height: 10, borderRadius: 5, background: COR.indigo, opacity: 0.18 }} />
                  </div>
                ))}
              </PainelVidro>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cartão

const Cartao: React.FC<{ k: number; t: number; em: number }> = ({ k, t, em }) => {
  const s = SERVICOS[k];
  const destaque = s.icone === 'vendas';
  return (
    <PainelVidro tema="claro" largura={CARTAO.w} altura={CARTAO.h} raio={44} reflexo={prog(t, em + 0.1, em + 1.1)}>
      <div style={{ position: 'absolute', left: 56, top: 48 }}>
        <IconeVidro nome={ICONE[s.icone]} tamanho={140} id={`sv-i${k}`} paralaxe={[deriva(t, k) * 5, 4 + deriva(t, k + 2) * 3]} />
      </div>
      {destaque && (
        <div
          style={{
            position: 'absolute',
            left: 230,
            top: 92,
            padding: '10px 22px',
            borderRadius: 30,
            background: 'rgba(255,82,26,0.12)',
            border: '1px solid rgba(255,82,26,0.35)',
            fontFamily: LETRA_FLEX,
            fontWeight: 400,
            fontSize: 22,
            color: COR.brasa,
            opacity: clamp(prog(t, em + 0.5, em + 0.9)),
          }}
        >
          {s.area}
        </div>
      )}
      <div style={{ position: 'absolute', left: 56, top: 212, width: 560 }}>
        <TextoVidro texto={partirTitulo(s.titulo)} t={t} entrada={em + 0.15} tamanho={46} cor={COR.indigo} alinhamento="left" stagger={0.06} />
        <div style={{ height: 14 }} />
        <TextoVidro texto={s.beneficio} t={t} entrada={em + 0.55} tamanho={26} cor={COR.cinza} alinhamento="left" stagger={0.03} />
      </div>
      <div style={{ position: 'absolute', left: 56, bottom: 52, display: 'flex', gap: 12 }}>
        {s.itens.map((item, i) => {
          const em2 = em + (2 + i) * BATIDA;
          const p = ease.outBack(prog(t, em2, em2 + 0.45), 1.6);
          return (
            <div
              key={item}
              style={{
                padding: '12px 22px',
                borderRadius: 30,
                background: 'rgba(255,255,255,0.75)',
                border: '1px solid rgba(255,255,255,1)',
                boxShadow: '0 8px 22px rgba(43,40,80,0.10)',
                fontFamily: LETRA_FLEX,
                fontWeight: 400,
                fontSize: 21,
                color: COR.indigo,
                transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.7, 1, p)})`,
                opacity: clamp(p * 2),
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 620, top: 40, width: 440, height: 460 }}>
        <Vis icone={s.icone} t={t} em={em} k={k} />
      </div>
    </PainelVidro>
  );
};

export const Servicos: React.FC<{ T: number }> = ({ T }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (T < TITULO - 0.1 || T > FIM + 0.02) return null;
  const molas = ENTRADAS.map((em) => molaEm(frame, fps, em - 0.1, 17, 110));
  const colagem = ease.inOutQuint(prog(T, COLAGEM - 0.2, COLAGEM + 1.0));
  // câmara: aproxima ligeiramente durante o carrossel e recua na colagem
  const camara = mix(1, 0.94, prog(T, TITULO, COLAGEM)) * mix(1, 1.08, ease.outCubic(prog(T, COLAGEM + 0.8, FIM)));

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 96, opacity: 1 - colagem, filter: colagem > 0 ? `blur(${colagem * 10}px)` : undefined }}>
        <TextoVidro texto="Como podemos [ajudar]?" t={T} entrada={TITULO + 0.1} tamanho={52} cor={COR.indigo} stagger={0.07} />
      </div>

      {/* tubos de luz por trás do carrossel */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Tubo
          id="sv-fundo1"
          d={caminhoOnda(-100, 900, 2020, 420, 200, T * 0.6)}
          largura={30}
          cores={[COR.lavanda, COR.luz, COR.violeta]}
          gradiente={[0, 0, 1920, 0]}
          progresso={ease.outCubic(prog(T, ENTRADAS[0] - 0.4, ENTRADAS[0] + 1.6))}
          opacidade={0.85}
        />
        <Tubo
          id="sv-fundo2"
          d={caminhoOnda(2020, 980, -100, 520, 160, T * 0.5 + 1)}
          largura={22}
          cores={['#FF8A57', COR.laranja, COR.brasa]}
          gradiente={[1920, 0, 0, 0]}
          progresso={ease.outCubic(prog(T, ENTRADAS[2] - 0.4, ENTRADAS[2] + 1.6))}
          opacidade={0.9}
        />
      </svg>

      <AbsoluteFill style={{ perspective: 2200, transform: `scale(${camara})` }}>
        {SERVICOS.map((_, k) => {
          if (T < ENTRADAS[k] - 0.2) return null;
          const s = -1 + molas[k] + molas.slice(k + 1).reduce((a, b) => a + b, 0);
          const c = poseCarrossel(s);
          const g = poseColagem(k, T);
          const q = Object.fromEntries(Object.keys(c).map((key) => [key, mix(c[key as keyof Pose], g[key as keyof Pose], colagem)])) as Pose;
          // na colagem, os cartões que já tinham saído voltam a entrar
          const o = Math.max(q.o, colagem);
          if (o <= 0.01) return null;
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: 960 - CARTAO.w / 2,
                top: 590 - CARTAO.h / 2,
                transform: `translate3d(${q.x}px, ${q.y}px, ${q.z}px) rotateX(${q.rx}deg) rotateY(${q.ry}deg) rotateZ(${q.rz}deg) scale(${q.s})`,
                opacity: o,
                filter: q.blur > 0.3 ? `blur(${q.blur}px)` : undefined,
                zIndex: Math.round(100 - Math.abs(s) * 10 + (colagem > 0.5 ? k : 0)),
              }}
            >
              <Cartao k={k} t={T} em={ENTRADAS[k]} />
            </div>
          );
        })}
      </AbsoluteFill>
      <Flutuantes t={T} colagem={colagem} />
      <AbsoluteFill style={{ background: '#fff', opacity: 0.35 * clarao(T, COLAGEM, 0.5), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
