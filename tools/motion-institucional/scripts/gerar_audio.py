"""Gera os efeitos, a música e a locução na ElevenLabs.

Uso: ELEVENLABS_API_KEY=... python3 scripts/gerar_audio.py [efeitos|musica|locucao|tudo]
Os ficheiros ficam em public/audio/. Os que já existem não são gerados de novo.
"""
import json, os, sys, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
AUDIO = RAIZ / 'public' / 'audio'
CHAVE = os.environ.get('ELEVENLABS_API_KEY')
API = 'https://api.elevenlabs.io/v1'

# Voz da locução (biblioteca predefinida da ElevenLabs) e modelo multilingue.
VOZ = 'onwK4e9ZLuTAKqWW03F9'
MODELO_VOZ = 'eleven_multilingual_v2'

EFEITOS = {
    'riser': ('Cinematic rising riser, shimmering particles accelerating toward a center, building anticipation, dark and elegant', 3.0),
    'impacto-grave': ('Deep cinematic sub bass boom impact, trailer hit with clean long tail, premium logo reveal', 3.0),
    'textura': ('Subtle airy shimmer texture, soft glassy sparkle, delicate', 2.0),
    'zoom': ('Fast airy whoosh zooming into bright light, smooth swoosh transition', 1.2),
    'glitch': ('Short soft digital glitch stutter, tense, muted', 0.8),
    'pulso': ('Single low tense pulse hit, muted heartbeat thump', 0.6),
    'caos': ('Dissonant swelling tension, chaotic texture converging and suddenly stopping', 2.5),
    'impulso': ('Bright energy pulse sweep, clean whoosh resolving into shimmer', 1.6),
    'encaixe': ('Satisfying mechanical snap, parts locking into place, clean UI click', 0.5),
    'carta': ('Short smooth upward whoosh, soft air swish of a card sliding up quickly', 0.7),
    'assentar': ('Soft tactile low thud, subtle muted tap, interface element settling', 0.5),
    'leque': ('Premium cards fanning out, soft paper riffle', 1.2),
    'passo': ('Soft clean digital confirmation pluck, positive', 0.6),
    'botao': ('Premium interface button press with a soft warm glow chime', 1.0),
    'assinatura': ('Short elegant sonic logo, warm bright chime over a soft low impact, brand signature ending', 3.0),
}

MUSICA = {
    'm1-tensao': ('Cinematic dark ambient intro, pulsing low synth bass, controlled tension building, subtle ticking percussion, minor key, 100 BPM, instrumental, no vocals', 22.0),
    'm2-confianca': ('Confident uplifting corporate electronic music, driving steady beat, bright plucks and warm pads, positive and expansive, 120 BPM, instrumental, no vocals', 26.0),
    'm3-resolucao': ('Inspiring cinematic corporate music, starts immediately with warm piano, soft strings and a gentle steady beat, hopeful and resolving, full energy throughout, ends on a final held chord, instrumental, no vocals', 24.0),
}

LOCUCAO = {
    'l1': 'Na Kingdom Company, cada desafio é uma oportunidade de crescer.',
    'l2': 'O que impede a sua empresa de crescer? Decisões por palpite. Vendas geridas de memória. Uma imagem abaixo do que entrega.',
    'l3': 'Mas não tem de continuar assim.',
    'l4': 'É aqui que entramos. Com direção, estrutura e método, transformamos complexidade em clareza.',
    'l5': 'Quatro áreas e uma só equipa: editorial, estratégia, assessoria e tecnologia. E uma equipa comercial a vender os seus produtos e serviços.',
    'l6': 'Identificamos os desafios, definimos as soluções e acompanhamos a implementação, até à autonomia.',
    'l7': 'O próximo passo começa com uma conversa. Fale com os nossos consultores.',
}


def pedir(url, corpo, destino):
    if destino.exists():
        print('já existe', destino.name)
        return
    req = urllib.request.Request(url, data=json.dumps(corpo).encode(), method='POST',
                                 headers={'xi-api-key': CHAVE, 'content-type': 'application/json'})
    with urllib.request.urlopen(req, timeout=180) as r:
        destino.write_bytes(r.read())
    print('gerado', destino.name)


def efeitos():
    for nome, (texto, dur) in EFEITOS.items():
        pedir(f'{API}/sound-generation', {'text': texto, 'duration_seconds': dur, 'prompt_influence': 0.6},
              AUDIO / 'efeitos' / f'{nome}.mp3')


def musica():
    # A chave atual não tem acesso ao gerador de música; os blocos são feitos com o gerador de efeitos.
    for nome, (texto, dur) in MUSICA.items():
        pedir(f'{API}/sound-generation', {'text': texto, 'duration_seconds': dur, 'prompt_influence': 0.5},
              AUDIO / 'musica' / f'{nome}.mp3')


def locucao():
    for nome, texto in LOCUCAO.items():
        pedir(f'{API}/text-to-speech/{VOZ}?output_format=mp3_44100_128',
              {'text': texto, 'model_id': MODELO_VOZ, 'language_code': 'pt',
               'voice_settings': {'stability': 0.55, 'similarity_boost': 0.8, 'style': 0.15, 'use_speaker_boost': True, 'speed': 1.06}},
              AUDIO / 'locucao' / f'{nome}.mp3')


if __name__ == '__main__':
    if not CHAVE:
        sys.exit('Falta ELEVENLABS_API_KEY.')
    alvo = sys.argv[1] if len(sys.argv) > 1 else 'tudo'
    if alvo in ('efeitos', 'tudo'): efeitos()
    if alvo in ('musica', 'tudo'): musica()
    if alvo in ('locucao', 'tudo'): locucao()
