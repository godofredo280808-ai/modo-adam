# Arregla brazos cuyo codo salta al otro lado a mitad de la animación.
# Uso: python arreglar-codos.py fichero.svg brazo,antebrazo,mano [brazo,antebrazo,mano ...]
import re, sys, math
f = sys.argv[1]
s = open(f, encoding='utf8').read()
PAT = r'([\d.]+)%\{transform:translate\(([-\d.]+)px,([-\d.]+)px\) rotate\(([-\d.]+)deg\)\}'

def leer(n):
    body = re.search(r'@keyframes ' + n + r'\{(.*?)\}\}', s).group(1) + '}'
    return [[float(v) for v in m] for m in re.findall(PAT, body)]

def escribir(n, fr):
    global s
    nuevo = '@keyframes ' + n + '{' + ''.join(f'{p:g}%{{transform:translate({x:.1f}px,{y:.1f}px) rotate({r:.1f}deg)}}' for p, x, y, r in fr) + '}'
    s = re.sub(r'@keyframes ' + n + r'\{.*?\}\}', lambda m: nuevo, s, count=1)

def seguir(a, ref):  # ángulo a lo más cerca de ref (sin dar la vuelta larga)
    while a - ref > 180: a -= 360
    while a - ref < -180: a += 360
    return a

for trio in sys.argv[2:]:
    nb, nf, nh = trio.split(',')
    B, F, H = leer(nb), leer(nf), leer(nh)
    lado0 = None
    for i in range(len(B)):
        S, E, M = B[i][1:3], F[i][1:3], H[i][1:3]
        cruz = (M[0]-S[0])*(E[1]-S[1]) - (M[1]-S[1])*(E[0]-S[0])
        if lado0 is None: lado0 = cruz > 0
        if (cruz > 0) != lado0:  # codo al otro lado: reflejarlo sobre la línea hombro-mano
            dx, dy = M[0]-S[0], M[1]-S[1]; d2 = dx*dx + dy*dy
            t = ((E[0]-S[0])*dx + (E[1]-S[1])*dy) / d2
            px, py = S[0] + t*dx, S[1] + t*dy
            E = [2*px - E[0], 2*py - E[1]]
            F[i][1], F[i][2] = E
        B[i][3] = math.degrees(math.atan2(E[1]-S[1], E[0]-S[0]))
        F[i][3] = math.degrees(math.atan2(M[1]-E[1], M[0]-E[0]))
        H[i][3] = F[i][3]
    for L in (B, F, H):
        for i in range(1, len(L)): L[i][3] = seguir(L[i][3], L[i-1][3])
        L[0][3] = L[0][3]
    # que la posición inicial dibujada coincida con el primer fotograma
    for n, L in ((nb, B), (nf, F), (nh, H)):
        escribir(n, L)
        p = L[0]
        s = re.sub(r'transform="translate\([-\d.]+ [-\d.]+\) rotate\([-\d.]+\)" style="animation: ' + n + ' ',
                   f'transform="translate({p[1]:.1f} {p[2]:.1f}) rotate({p[3]:.1f})" style="animation: {n} ', s)
open(f, 'w', encoding='utf8').write(s)
print('arreglado', f)
