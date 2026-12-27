import React from 'react';
import { COR, LETRA, Servico, IconeServico } from '../config/BrandConfig';
import { TextoMascara } from './AnimatedTypography';
import { clamp, ease, mix, prog } from '../lib/anim';

export const CARTA = { w: 1120, h: 560 };

/** Ilustração animada de cada serviço. `tc` = segundos desde a entrada da carta. */
const Ilustracao: React.FC<{ icone: IconeServico; tc: number }> = ({ icone, tc }) => {
  const p = (a: number, b: number, e = ease.outCubic) => e(prog(tc, a, b));
  const ind = COR.indigo;
  const lar = COR.laranja;
  const lav = COR.lavanda;
  switch (icone) {
    case 'editorial': {
      // Folhas desalinhadas que se arrumam numa pilha e ganham título e linhas de texto.
      const a = p(0.35, 1.2, ease.outQuint);
      return (
        <g>
          {[0, 1, 2].map((k) => {
            const rot = mix([-14, 9, -5][k], (k - 1) * 0, a);
            const dx = mix([-60, 50, 10][k], (k - 1) * 10, a);
            const dy = mix([30, -20, 40][k], (k - 1) * -12, a);
            return (
              <g key={k} transform={`translate(${200 + dx} ${205 + dy}) rotate(${rot})`}>
                <rect x={-95} y={-125} width={190} height={250} rx={14} fill={k === 2 ? '#fff' : COR.realce} stroke="rgba(43,40,80,0.14)" strokeWidth={2} />
              </g>
            );
          })}
          <g transform={`translate(${200 + 10} ${205 - 12})`}>
            <rect x={-70} y={-95} width={mix(0, 90, p(1.0, 1.5))} height={14} rx={7} fill={lar} />
            {[0, 1, 2, 3, 4].map((k) => (
              <rect key={k} x={-70} y={-55 + k * 26} width={mix(0, [140, 120, 140, 96, 130][k], p(1.15 + k * 0.08, 1.6 + k * 0.08))} height={8} rx={4} fill="rgba(43,40,80,0.35)" />
            ))}
            <rect x={-70} y={82} width={mix(0, 60, p(1.6, 2.0))} height={8} rx={4} fill={ind} />
          </g>
        </g>
      );
    }
    case 'estrategia': {
      // Peças geométricas soltas que se alinham numa estrutura central.
      const a = p(0.35, 1.4, ease.outQuint);
      return (
        <g>
          <circle cx={200} cy={200} r={mix(0, 150, p(0.3, 1.2))} fill="none" stroke="rgba(43,40,80,0.12)" strokeWidth={2} />
          <circle cx={200} cy={200} r={mix(0, 100, p(0.4, 1.3))} fill="none" stroke="rgba(43,40,80,0.16)" strokeWidth={2} />
          <line x1={200} y1={mix(200, 40, p(0.6, 1.3))} x2={200} y2={mix(200, 360, p(0.6, 1.3))} stroke="rgba(43,40,80,0.2)" strokeWidth={2} />
          <line x1={mix(200, 40, p(0.6, 1.3))} y1={200} x2={mix(200, 360, p(0.6, 1.3))} y2={200} stroke="rgba(43,40,80,0.2)" strokeWidth={2} />
          {Array.from({ length: 9 }, (_, k) => {
            const col = (k % 3) - 1;
            const lin = Math.floor(k / 3) - 1;
            const sx = [40, 330, 80, 300, 200, 60, 340, 150, 260][k];
            const sy = [60, 80, 300, 320, 30, 190, 210, 360, 340][k];
            const x = mix(sx, 200 + col * 52, a);
            const y = mix(sy, 200 + lin * 52, a);
            const centro = k === 4;
            return (
              <rect key={k} x={x - 21} y={y - 21} width={42} height={42} rx={centro ? 21 : 10} fill={centro ? lar : ind} opacity={mix(0.5, 1, a)} transform={`rotate(${mix(k * 23, 0, a)} ${x} ${y})`} />
            );
          })}
        </g>
      );
    }
    case 'assessoria': {
      // Um ponto que emite ondas: ser visto por quem decide.
      return (
        <g>
          {[0, 1, 2, 3].map((k) => {
            const fase = ((tc - 0.4 - k * 0.35) / 1.4) % 1;
            const f = tc < 0.4 + k * 0.35 ? 0 : fase < 0 ? fase + 1 : fase;
            return <circle key={k} cx={200} cy={200} r={40 + f * 150} fill="none" stroke={lav} strokeWidth={3} opacity={tc < 0.4 + k * 0.35 ? 0 : (1 - f) * 0.9} />;
          })}
          <circle cx={200} cy={200} r={mix(0, 62, p(0.3, 0.9, (x) => ease.outBack(x)))} fill={ind} />
          <path d="M 188 176 L 224 200 L 188 224 Z" fill="#fff" opacity={p(0.6, 0.9)} />
          {[0, 1, 2].map((k) => {
            const ang = (-130 + k * 60) * (Math.PI / 180);
            const d = mix(0, 150, p(0.8 + k * 0.12, 1.5 + k * 0.12, ease.outQuint));
            return <circle key={`o${k}`} cx={200 + Math.cos(ang) * d} cy={200 + Math.sin(ang) * d} r={12} fill={k === 1 ? lar : ind} opacity={clamp(d / 60)} />;
          })}
        </g>
      );
    }
    case 'tecnologia': {
      // Módulos soltos que se ligam e passam a funcionar como um sistema (painel com indicadores).
      const a = p(0.35, 1.2, ease.outQuint);
      const ligar = p(1.0, 1.5);
      const mods = [
        { x: 60, y: 60, w: 170, h: 120, sx: 10, sy: 10 },
        { x: 250, y: 60, w: 90, h: 120, sx: 300, sy: 0 },
        { x: 60, y: 200, w: 90, h: 140, sx: 0, sy: 300 },
        { x: 170, y: 200, w: 170, h: 140, sx: 260, sy: 280 },
      ];
      return (
        <g>
          {mods.map((m, k) => (
            <rect key={k} x={mix(m.sx, m.x, a)} y={mix(m.sy, m.y, a)} width={m.w} height={m.h} rx={14} fill={k === 0 ? '#fff' : COR.realce} stroke="rgba(43,40,80,0.16)" strokeWidth={2} />
          ))}
          <g opacity={ligar}>
            {[0, 1, 2, 3, 4].map((k) => (
              <rect key={k} x={190 + k * 28} y={320 - mix(0, [50, 80, 64, 100, 118][k], p(1.2 + k * 0.08, 1.8 + k * 0.08))} width={18} height={mix(0, [50, 80, 64, 100, 118][k], p(1.2 + k * 0.08, 1.8 + k * 0.08))} rx={5} fill={k === 4 ? lar : ind} />
            ))}
            <polyline
              points="80,150 115,128 150,138 185,100 210,90"
              fill="none"
              stroke={lar}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={200}
              strokeDashoffset={200 * (1 - p(1.2, 1.8))}
            />
            <circle cx={295} cy={120} r={mix(0, 26, p(1.3, 1.7))} fill="none" stroke={ind} strokeWidth={8} strokeDasharray={`${mix(0, 120, p(1.4, 2))} 200`} transform="rotate(-90 295 120)" />
            <rect x={78} y={222} width={54} height={8} rx={4} fill="rgba(43,40,80,0.35)" />
            <rect x={78} y={242} width={40} height={8} rx={4} fill="rgba(43,40,80,0.2)" />
          </g>
        </g>
      );
    }
    case 'vendas': {
      // Uma estrutura que cresce de forma progressiva.
      return (
        <g>
          <line x1={50} y1={330} x2={350} y2={330} stroke="rgba(43,40,80,0.25)" strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const h = mix(0, 40 + k * 46, p(0.4 + k * 0.12, 1.1 + k * 0.12, ease.outQuint));
            return <rect key={k} x={62 + k * 48} y={330 - h} width={34} height={h} rx={8} fill={k === 5 ? lar : ind} opacity={0.35 + k * 0.13} />;
          })}
          <path
            d="M 70 270 L 150 230 L 210 240 L 330 110"
            fill="none"
            stroke={lar}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={400}
            strokeDashoffset={400 * (1 - p(1.1, 1.8))}
          />
          <path d="M 300 108 L 336 104 L 330 140" fill="none" stroke={lar} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={p(1.7, 1.85)} />
        </g>
      );
    }
  }
};

/** Carta de serviço: número, área, título, benefício, itens e ilustração. */
export const ServiceCard: React.FC<{ servico: Servico; tc: number }> = ({ servico, tc }) => {
  const icone = ease.outBack(prog(tc, 0.3, 0.8), 1.3);
  return (
    <div
      style={{
        width: CARTA.w,
        height: CARTA.h,
        borderRadius: 36,
        background: `linear-gradient(160deg, #FFFFFF 0%, ${COR.marfim} 55%, #F3F1EC 100%)`,
        border: '1px solid rgba(255,255,255,0.8)',
        boxShadow: '0 50px 90px -30px rgba(5,4,14,0.65), 0 18px 40px -20px rgba(5,4,14,0.5), inset 0 1px 0 rgba(255,255,255,0.9)',
        display: 'flex',
        padding: 56,
        boxSizing: 'border-box',
        fontFamily: LETRA,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingRight: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: ease.outCubic(prog(tc, 0.25, 0.6)) }}>
          <span style={{ fontSize: 26, fontWeight: 700, color: COR.laranja, letterSpacing: '0.02em' }}>{servico.numero}</span>
          <span style={{ width: 36, height: 2, background: 'rgba(43,40,80,0.2)' }} />
          <span style={{ fontSize: 20, fontWeight: 500, color: COR.cinza, letterSpacing: '0.16em', textTransform: 'uppercase' }}>{servico.area}</span>
        </div>
        <div style={{ marginTop: 40 }}>
          <TextoMascara partes={servico.titulo} t={tc} entrada={0.42} stagger={0.08} duracao={0.8} tamanho={64} peso={500} cor={COR.tinta} alinhamento="left" />
        </div>
        <div style={{ marginTop: 22 }}>
          <TextoMascara partes={servico.beneficio} t={tc} entrada={0.62} stagger={0.03} duracao={0.7} tamanho={31} peso={400} cor={COR.cinza} alinhamento="left" espacamento={-0.01} />
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {servico.itens.map((item, k) => {
            const pe = ease.outCubic(prog(tc, 0.8 + k * 0.1, 1.2 + k * 0.1));
            return (
              <span
                key={item}
                style={{
                  fontSize: 21,
                  fontWeight: 500,
                  color: COR.indigo,
                  padding: '10px 20px',
                  borderRadius: 999,
                  border: '1.5px solid rgba(43,40,80,0.16)',
                  background: 'rgba(239,237,251,0.6)',
                  opacity: pe,
                  transform: `translateY(${(1 - pe) * 14}px)`,
                }}
              >
                {item}
              </span>
            );
          })}
        </div>
      </div>
      <div
        style={{
          width: 400,
          height: 448,
          borderRadius: 26,
          background: `radial-gradient(120% 90% at 30% 10%, #FFFFFF 0%, ${COR.realce} 60%, #E4E1F8 100%)`,
          border: '1px solid rgba(43,40,80,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${mix(0.9, 1, icone)})`,
          opacity: clamp(icone * 1.5),
        }}
      >
        <svg width={400} height={400} viewBox="0 0 400 400">
          <Ilustracao icone={servico.icone} tc={tc} />
        </svg>
      </div>
    </div>
  );
};
