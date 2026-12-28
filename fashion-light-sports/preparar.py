"""Recorta e amplia as fotos de um produto novo.

    python3 preparar.py <produto> par=foto1.jpg lado=foto2.jpg tras=foto3.jpg

Cria em produtos/<produto>/: par.webp, lado.webp, tras.webp (sem fundo) e venda.webp
(o par com a sombra da foto, já na posição do cartaz de venda).
"""
import sys, os, urllib.request
import cv2, numpy as np, onnxruntime as ort
from multiprocessing import Pool
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
IA = {
    'recorte.onnx': 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx',
    'ampliar.onnx': 'https://huggingface.co/imgdesignart/realesrgan-x4-onnx/resolve/main/onnx/model.onnx',
}
LARGURA = {'par': 2800, 'tras': 2400, 'lado': 1700}  # px guardados, acima do que os modelos mostram
G = lambda q, s: cv2.GaussianBlur(q.astype('f4'), (0, 0), s)


def modelo(nome):
    f = os.path.join(AQUI, 'modelos-ia', nome)
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f), exist_ok=True)
        print('a descarregar', nome, flush=True)
        urllib.request.urlretrieve(IA[nome], f + '.parte')
        os.replace(f + '.parte', f)
    return f


def mascara(s, im):
    a = np.array(im.resize((1024, 1024), 3)).astype('f4') / 255
    a = ((a - [.485, .456, .406]) / [.229, .224, .225]).astype('f4').transpose(2, 0, 1)[None]
    o = 1 / (1 + np.exp(-s.run(None, {s.get_inputs()[0].name: a})[0][0, 0]))
    return np.array(Image.fromarray((o * 255).astype('u1')).resize(im.size, 3))


def _abrir(f):
    global S
    o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.inter_op_num_threads = 1
    S = ort.InferenceSession(f, o, providers=['CPUExecutionProvider'])


def _bloco(j):
    k, t = j
    r = S.run(None, {S.get_inputs()[0].name: t.transpose(2, 0, 1)[None]})[0][0].transpose(1, 2, 0)
    e = cv2.GaussianBlur(t - cv2.resize(r, (64, 64), interpolation=cv2.INTER_AREA), (0, 0), 3, borderType=cv2.BORDER_REFLECT)
    return k, r + cv2.resize(e, (256, 256), interpolation=cv2.INTER_CUBIC)


def ampliar(pool, im, T=48, P=8):
    """4x em blocos sobrepostos, com a cor corrigida dentro de cada bloco (sem emendas)."""
    a = np.array(im); h, w, _ = a.shape
    p = np.pad(a, ((P, P + 64), (P, P + 64), (0, 0)), 'reflect').astype('f4') / 255; H, W = p.shape[:2]
    g = np.minimum(np.arange(256) + .5, 255.5 - np.arange(256)); g = np.clip((g - 8) / 48, 1e-4, 1)
    wt = (g[:, None] * g[None])[..., None].astype('f4')
    acc = np.zeros((H * 4, W * 4, 3), 'f4'); ws = np.zeros((H * 4, W * 4, 1), 'f4'); js = []

    def junta(y, x, r):
        acc[y * 4:y * 4 + 256, x * 4:x * 4 + 256] += r * wt; ws[y * 4:y * 4 + 256, x * 4:x * 4 + 256] += wt
    for y in range(0, h, T):
        for x in range(0, w, T):
            t = p[y:y + 64, x:x + 64]
            if t.max() - t.min() > .16: js.append(((y, x), t))
            else: junta(y, x, cv2.resize(t, (256, 256), interpolation=cv2.INTER_CUBIC))
    for (y, x), r in pool.imap_unordered(_bloco, js): junta(y, x, r)
    o = (acc / np.maximum(ws, 1e-6))[P * 4:P * 4 + h * 4, P * 4:P * 4 + w * 4]
    return (o.clip(0, 1) * 255 + .5).astype('u1')


def recortar(im, grande, masc):
    """Devolve o calçado sem fundo (RGBA) e o canto onde estava na foto ampliada."""
    a = grande.astype('f4') / 255; H, W = a.shape[:2]; m = masc.astype('f4') / 255
    g = (np.array(im).astype('f4') / 255).mean(2)
    B = lambda x: cv2.blur(x, (13, 13)); mg, mm = B(g), B(m); A = (B(g * m) - mg * mm) / (B(g * g) - mg * mg + 2e-4); b = mm - A * mg
    q = np.clip(B(A) * g + B(b), 0, 1); m = np.where((m > .97) & (q > .5), 1, np.where(m < .02, 0, .35 * q + .65 * m))
    m = cv2.resize(m.astype('f4'), (W, H), interpolation=cv2.INTER_CUBIC); m = np.clip((G(m, 1.6) - .42) / .42, 0, 1)
    _, l, st, _ = cv2.connectedComponentsWithStats((m > .5).astype('u1'))
    m *= cv2.dilate((l == 1 + st[1:, 4].argmax()).astype('u1'), np.ones((9, 9)))
    # a cor da borda vem de dentro do calçado, para não ficar um halo branco
    w = cv2.erode((m > .995).astype('u1'), np.ones((9, 9))).astype('f4')
    ws = G(w, 7); fill = G(a * w[..., None], 7) / np.maximum(ws, 1e-4)[..., None]; t = G(w, 2)[..., None]
    c = np.where((w[..., None] > 0) | ~(ws > 1e-3)[..., None], a, a * t + fill * (1 - t))
    ys, xs = np.where(m > .02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return (np.dstack([c, m])[y0:y1, x0:x1] * 255 + .5).clip(0, 255).astype('u1'), (x0, y0)


def cartaz_venda(grande, cut, canto, L=1900, cx=1080, by=2090):
    """Par com L px de largura, centrado em cx e assente em by, com a sombra real da foto (tela 2160×2700, sem fundo)."""
    ss = lambda q: (lambda q: q * q * (3 - 2 * q))(np.clip(q, 0, 1))
    h, w = cut.shape[:2]; x0, y0 = canto; s = L / w; H, W = grande.shape[:2]
    D = lambda a: cv2.resize(a, (round(a.shape[1] * s), round(a.shape[0] * s)), interpolation=cv2.INTER_AREA)
    M = np.zeros((H, W), 'f4'); M[y0:y0 + h, x0:x0 + w] = cut[..., 3] / 255.
    m = D(M); a = D(grande).astype('f4'); fora = cv2.dilate(m, np.ones((5, 5))) < .03; ref = np.median(a[fora].min(1))
    sh = G(np.clip(1 - a.min(2) / ref, 0, 1) * fora, 5) / (G(fora, 5) + .05); sh = np.maximum(sh - .016, 0)
    HH, WW = m.shape; Y, X = np.mgrid[0:HH, 0:WW].astype('f4'); sh *= ss(X / 90) * ss((WW - X) / 90) * ss((HH - Y) / 90)
    ys, xs = np.where(m > .5); sh *= ss((Y - (ys.min() + .45 * (ys.max() - ys.min()))) / 90)
    ox = round(cx - (xs.min() + xs.max()) / 2); oy = by - ys.max()
    som = np.zeros((2700, 2160), 'f4'); ya, yb, xa, xb = max(0, oy), min(2700, oy + HH), max(0, ox), min(2160, ox + WW)
    som[ya:yb, xa:xb] = sh[ya - oy:yb - oy, xa - ox:xb - ox]
    c = D(cut).astype('f4'); X0, Y0 = ox + round(x0 * s), oy + round(y0 * s); topo = max(0, -Y0); c = c[topo:]; Y0 += topo
    cor = np.zeros((2700, 2160, 3), 'f4'); al = np.zeros((2700, 2160), 'f4')
    al[Y0:Y0 + c.shape[0], X0:X0 + c.shape[1]] = c[..., 3] / 255.; cor[Y0:Y0 + c.shape[0], X0:X0 + c.shape[1]] = c[..., :3]
    A = 1 - (1 - som) * (1 - al)
    return (np.dstack([cor * (al / np.maximum(A, 1e-4))[..., None], A * 255]) + .5).clip(0, 255).astype('u1')


def guardar(a, f, larg=None):
    im = Image.fromarray(a)
    if larg and im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(f, quality=93, alpha_quality=100, method=5); print(f, im.size, flush=True)


if __name__ == '__main__':
    fotos = dict(a.split('=', 1) for a in sys.argv[2:])
    if len(sys.argv) < 3 or set(fotos) - set(LARGURA): sys.exit(__doc__)
    pasta = os.path.join(AQUI, 'produtos', sys.argv[1]); os.makedirs(pasta, exist_ok=True)
    rec = ort.InferenceSession(modelo('recorte.onnx'), providers=['CPUExecutionProvider'])
    ims = {n: Image.open(f).convert('RGB') for n, f in fotos.items()}
    masc = {n: mascara(rec, im) for n, im in ims.items()}; del rec
    with Pool(os.cpu_count(), _abrir, (modelo('ampliar.onnx'),)) as pool:
        for n, im in ims.items():
            g = ampliar(pool, im); cut, canto = recortar(im, g, masc[n])
            guardar(cut, os.path.join(pasta, n + '.webp'), LARGURA[n])
            if n == 'par': guardar(cartaz_venda(g, cut, canto), os.path.join(pasta, 'venda.webp'))
