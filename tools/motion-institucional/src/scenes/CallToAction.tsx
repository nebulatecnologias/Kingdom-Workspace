import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Aurora, FOTOS, Fotografia, Particulas, Vinheta, temFoto } from '../components/BackgroundEffects';
import { LogoVertical } from '../components/GlobeLogo';
import { TextoMascara } from '../components/AnimatedTypography';
import { COR, CTA, LETRA, MARCA } from '../config/BrandConfig';
import { DURACAO } from '../config/timeline';
import { clamp, ease, mix, prog, useT } from '../lib/anim';
import { CENAS } from '../config/timeline';

const LOGO_L = 640;

/**
 * Cena 06 (54–65 s): o globo abre-se num fundo escuro e minimalista, a pergunta, a frase sobre o futuro,
 * a chamada à ação com os contactos reais e uma versão curta do logo reveal, estável até ao fim.
 */
export const CallToAction: React.FC = () => {
  const t = useT();
  const fimLocal = DURACAO - CENAS.cta.inicio;

  const iris = ease.inOutQuint(prog(t, 0, 0.8));
  const botao = ease.outBack(prog(t, 4.45, 5.05), 1.6);
  const brilhoBotao = prog(t, 4.9, 5.7);
  const ctaSai = ease.inCubic(prog(t, 6.55, 6.95));
  const contactosDescem = ease.inOutQuint(prog(t, 6.6, 7.35));

  const impacto = ease.outExpo(prog(t, 7.35, 7.45));
  // A montanha ao pôr do sol entra com «o futuro» e fica, mais escura, por trás da chamada à ação.
  const montanha = temFoto(FOTOS.montanha);
  const fotoM =
    ease.inOutCubic(prog(t, 2.2, 2.9)) * (1 - 0.55 * ease.inOutCubic(prog(t, 4.0, 4.6))) * (1 - ease.inCubic(prog(t, 6.35, 6.95)));
  const luz = prog(t, 7.35, 8.6);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.marfim, overflow: 'hidden' }}>
      {/* o círculo do globo abre-se até encher o ecrã */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 160,
          top: 430 - 160,
          width: 320,
          height: 320,
          borderRadius: '50%',
          backgroundColor: COR.noite,
          transform: `scale(${mix(1, 13, iris)})`,
        }}
      />
      <Aurora paleta="noite" t={t + 54} intensidade={ease.outCubic(prog(t, 0.4, 1.4))} style={{ opacity: clamp(iris * 1.4 - 0.2) }} />
      <Particulas t={t} atracao={mix(0.15, 1, ease.inCubic(prog(t, 6.2, 7.35)))} quantidade={80} cy={430} opacidade={0.6 * prog(t, 5.6, 6.4) * (1 - prog(t, 7.35, 7.5))} />

      {montanha && fotoM > 0 && (
        <Fotografia
          src={FOTOS.montanha}
          progresso={prog(t, 2.2, 7.0)}
          escala={[1.12, 1.0]}
          deslocar={[0, -30]}
          origem="70% 60%"
          sombra="radial-gradient(70% 55% at 50% 42%, rgba(14,12,31,0.5) 0%, rgba(14,12,31,0.15) 70%), linear-gradient(180deg, rgba(14,12,31,0.55) 0%, rgba(14,12,31,0.1) 45%, rgba(14,12,31,0.75) 100%)"
          style={{ opacity: fotoM }}
        />
      )}

      {/* pergunta */}
      <div style={{ position: 'absolute', left: 260, right: 260, top: 380 }}>
        <TextoMascara partes={CTA.pergunta} t={t} entrada={0.55} saida={1.95} stagger={0.06} tamanho={100} peso={500} cor={COR.marfim} />
      </div>

      {/* frase principal */}
      <div style={{ position: 'absolute', left: 200, right: 200, top: 380 }}>
        <TextoMascara
          partes={[
            { texto: CTA.frase.antes },
            { texto: CTA.frase.destaque, cor: COR.laranja, peso: 700 },
            { texto: CTA.frase.depois },
          ]}
          t={t}
          entrada={2.5}
          saida={3.8}
          stagger={0.07}
          tamanho={108}
          peso={500}
          cor={COR.marfim}
          desfoque={5}
        />
      </div>

      {/* chamada à ação */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, opacity: 1 - ctaSai }}>
        <TextoMascara partes={CTA.chamada} t={t} entrada={4.6} stagger={0.06} tamanho={80} peso={500} cor={COR.marfim} />
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 54 }}>
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              padding: '30px 64px',
              borderRadius: 999,
              backgroundColor: COR.brasa,
              color: '#fff',
              fontFamily: LETRA,
              fontSize: 40,
              fontWeight: 500,
              transform: `scale(${mix(0.6, 1, botao)})`,
              opacity: clamp(botao * 2),
              boxShadow: `0 0 ${mix(0, 70, Math.sin(brilhoBotao * Math.PI))}px rgba(255,82,26,0.55), 0 24px 50px -20px rgba(214,62,18,0.8)`,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            {CTA.botao}
            <span style={{ fontSize: 40, transform: `translateX(${Math.sin(clamp(prog(t, 5.0, 5.6)) * Math.PI) * 8}px)` }}>→</span>
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                width: 140,
                left: `${mix(-30, 130, ease.inOutCubic(brilhoBotao))}%`,
                background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%)',
                transform: 'skewX(-20deg)',
              }}
            />
          </div>
        </div>
      </div>

      {/* contactos: aparecem com a chamada e descem para o rodapé, onde ficam até ao fim */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: mix(690, 958, contactosDescem),
          textAlign: 'center',
          fontFamily: LETRA,
          transform: `scale(${mix(1, 0.72, contactosDescem)})`,
          opacity: ease.outCubic(prog(t, 5.1, 5.7)),
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 500, color: COR.marfim, letterSpacing: '0.01em' }}>
          {MARCA.telefones.join('   ·   ')}
        </div>
        <div style={{ marginTop: 12, fontSize: 30, fontWeight: 400, color: 'rgba(239,237,251,0.72)' }}>
          {MARCA.email}   ·   <span style={{ color: COR.lavanda }}>{MARCA.website}</span>
        </div>
      </div>

      {/* logo reveal curto */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 900,
          top: 430 - 900,
          width: 1800,
          height: 1800,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(185,179,242,0.45) 0%, rgba(111,103,214,0.18) 25%, rgba(43,40,80,0) 60%)',
          transform: `scale(${mix(0.3, 1, ease.outExpo(luz))})`,
          opacity: t < 7.35 ? 0 : mix(0.9, 0.35, ease.outCubic(luz)),
        }}
      />
      <div style={{ position: 'absolute', left: 960 - LOGO_L / 2, top: 170 }}>
        <LogoVertical
          idMascara="fim"
          largura={LOGO_L}
          tracado={ease.inOutCubic(prog(t, 6.85, 7.35))}
          preenchimento={impacto}
          brilho={8 * (1 - impacto)}
          espessura={3}
          nome={prog(t, 7.6, 8.5)}
          descritor={prog(t, 7.9, 8.6)}
        />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590 }}>
        <TextoMascara partes={MARCA.slogan[0]} t={t} entrada={8.2} stagger={0.07} tamanho={44} peso={500} cor={COR.marfim} />
        <div style={{ height: 12 }} />
        <TextoMascara partes={MARCA.slogan[1]} t={t} entrada={8.4} stagger={0.03} tamanho={30} peso={400} cor="rgba(239,237,251,0.72)" espacamento={-0.01} />
      </div>
      <AbsoluteFill style={{ backgroundColor: COR.realce, opacity: t < 7.35 ? 0 : 0.12 * (1 - ease.outCubic(prog(t, 7.35, 7.7))) }} />
      <Vinheta forca={0.55} />
      <AbsoluteFill style={{ backgroundColor: COR.noite, opacity: prog(t, fimLocal - 0.35, fimLocal) }} />
    </AbsoluteFill>
  );
};
