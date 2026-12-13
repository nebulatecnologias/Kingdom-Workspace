"""Converte os ícones de vidro do ficheiro Sketch («New Glass icon Set v2.0», imhassanali) em camadas SVG.

Uso (na pasta tools/motion-vidro):
  python3 scripts/icones_vidro.py <pasta do .sketch descomprimido> /tmp/icones.ts
  node scripts/dados.cjs /tmp/icones.ts ../motion-institucional/src/marca/logo.ts
Cada ícone fica com três tipos de camada: «fundo» (forma de cor por trás), «vidro» (forma fosca à frente)
e «detalhe» (pormenores brancos). As cores originais não são usadas: iconeVidro() em motor.js aplica as da marca.
"""
import json, glob, re, sys, math
src = sys.argv[1]; out = sys.argv[2]
NOMES = {
    'Message': 'pessoa', 'Message Copy 19': 'localizacao', 'Message Copy 28': 'ideia', 'Message Copy 18': 'video',
    'Message Copy 24': 'dinheiro', 'Message Copy 22': 'camara', 'Message Copy 30': 'editar', 'Message Copy 23': 'carteira',
    'Message Copy 29': 'foco', 'Message Copy 17': 'escudo', 'Message Copy 21': 'conversa', 'Message Copy 26': 'grafico',
    'Message Copy 27': 'saco', 'Message Copy 16': 'sino', 'Message Copy 20': 'engrenagem', 'Message Copy 25': 'bussola',
}
pages = [json.load(open(p)) for p in glob.glob(src + '/pages/*.json')]
sym = [p for p in pages if p['name'] == 'Symbols'][0]

def pt(s):
    a, b = re.findall(r'[-0-9.e]+', s)
    return float(a), float(b)

def path_d(l):
    w, h = l['frame']['width'], l['frame']['height']
    pts = l.get('points') or []
    if not pts: return ''
    P = []
    for p in pts:
        x, y = pt(p['point']); P.append(dict(
            p=(x*w, y*h), cf=tuple(v*s for v, s in zip(pt(p['curveFrom']), (w, h))),
            ct=tuple(v*s for v, s in zip(pt(p['curveTo']), (w, h))),
            hf=p.get('hasCurveFrom', False), ht=p.get('hasCurveTo', False), r=p.get('cornerRadius', 0) or 0))
    if l['_class'] == 'rectangle' and l.get('fixedRadius'):
        for q in P: q['r'] = q['r'] or l['fixedRadius']
    closed = l.get('isClosed', True)
    n = len(P)
    # cantos arredondados em vértices retos
    def corner(i):
        q = P[i]
        if not q['r'] or q['hf'] or q['ht']: return None
        if not closed and (i == 0 or i == n-1): return None
        a = P[(i-1) % n]['p']; b = q['p']; c = P[(i+1) % n]['p']
        def toward(u, v, r):
            dx, dy = v[0]-u[0], v[1]-u[1]; L = math.hypot(dx, dy) or 1
            r = min(r, L/2); return (u[0]+dx/L*r, u[1]+dy/L*r)
        return toward(b, a, q['r']), toward(b, c, q['r'])
    C = [corner(i) for i in range(n)]
    f = lambda v: f'{v[0]:.2f} {v[1]:.2f}'
    d = []
    start = C[0][1] if C[0] else P[0]['p']
    d.append('M' + f(start))
    rng = range(1, n+1) if closed else range(1, n)
    for k in rng:
        i0 = (k-1) % n; i1 = k % n
        a, b = P[i0], P[i1]
        end = C[i1][0] if C[i1] else b['p']
        if a['hf'] or b['ht']:
            c1 = a['cf'] if a['hf'] else a['p']; c2 = b['ct'] if b['ht'] else b['p']
            d.append('C' + f(c1) + ' ' + f(c2) + ' ' + f(end))
        else:
            d.append('L' + f(end))
        if C[i1] and (k < n or closed):
            d.append('Q' + f(b['p']) + ' ' + f(C[i1][1]))
    if closed: d.append('Z')
    return ' '.join(d)

def xf(l):
    fr = l['frame']; x, y, w, h = fr['x'], fr['y'], fr['width'], fr['height']
    t = f'translate({x:.2f} {y:.2f})'
    rot = l.get('rotation', 0) or 0
    sx = -1 if l.get('isFlippedHorizontal') else 1; sy = -1 if l.get('isFlippedVertical') else 1
    if rot or sx < 0 or sy < 0:
        t += f' translate({w/2:.2f} {h/2:.2f}) rotate({-rot:.2f}) scale({sx} {sy}) translate({-w/2:.2f} {-h/2:.2f})'
    return t

def kind(l):
    st = l.get('style') or {}
    fills = [f for f in (st.get('fills') or []) if f.get('isEnabled')]
    blur = st.get('blur') or {}
    if blur.get('isEnabled') and blur.get('type') == 3: return 'vidro'
    if any(f.get('fillType') == 1 for f in fills): return 'fundo'
    if fills: return 'detalhe'
    borders = [b for b in (st.get('borders') or []) if b.get('isEnabled')]
    if borders: return 'traco'
    return None

def visit(l, acc):
    if not l.get('isVisible', True): return
    if l['_class'] in ('group', 'shapeGroup'):
        k = kind(l) if l['_class'] == 'shapeGroup' else None
        node = {'t': 'g', 'xf': xf(l), 'c': [], 'k': k}
        for c in l.get('layers', []):
            if l['_class'] == 'shapeGroup':
                d = path_d(c) if c['_class'] != 'shapeGroup' else ''
                if d: node['c'].append({'t': 'p', 'xf': xf(c), 'd': d, 'k': k})
            else:
                visit(c, node['c'])
        acc.append(node); return
    k = kind(l)
    if k is None: return
    d = path_d(l)
    if not d: return
    st = l.get('style') or {}
    item = {'t': 'p', 'xf': xf(l), 'd': d, 'k': k}
    if k == 'traco':
        b = [b for b in st['borders'] if b.get('isEnabled')][0]
        item['w'] = b.get('thickness', 2)
    acc.append(item)

res = {}
for s in sym['layers']:
    if s['_class'] != 'symbolMaster': continue
    acc = []
    for c in s.get('layers', []): visit(c, acc)
    res[NOMES[s['name']]] = acc
with open(out, 'w') as f:
    f.write('// Gerado por scripts/icones_vidro.py a partir do «New Glass icon Set v2.0». Não editar à mão.\n')
    f.write('export type NoIcone = { t: \'g\' | \'p\'; xf: string; d?: string; k: string | null; w?: number; c?: NoIcone[] };\n')
    f.write('export const ICONES: Record<string, NoIcone[]> = ' + json.dumps(res, ensure_ascii=False) + ';\n')
    f.write('export type NomeIcone = ' + ' | '.join(repr(k) for k in res) + ';\n')
print(len(res), 'ícones')
