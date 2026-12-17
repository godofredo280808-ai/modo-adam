"""Ejercicios nuevos de calistenia y de casa. Usa lib.py (Python 3.12+).
uv run --no-project --python 3.12 python nuevas4.py <carpeta_salida> [solo_id ...]"""
import math, sys, os
import lib
from lib import lat2, lp, mx, fijo, banco, TH, SN, TO, ME, B, S, FL

# músculos (principal, ayuda), para colorear
lib.MUS.update(
    diamante=('tri pecB', 'delA abd'), pica=('delA delL', 'tri'), flexrodillas=('pecB pecA', 'tri delA'),
    remoinv=('lat tra', 'bic delP'), supinas=('lat bic', 'tra delP'), fondosbanco=('tri', 'pecB delA'),
    puente=('glu', 'ham'), sentaire=('qua glu', 'ham'), pared=('qua', 'glu'), escaladores=('abd', 'qua delA'),
    superman=('lum glu', 'delP'), elevpiernas=('abd', 'qua'),
)
lib.VBX.update(
    diamante=(8, 36, 186, 120), flexrodillas=(8, 36, 186, 120), pica=(8, 20, 186, 136), remoinv=(-8, 36, 196, 124),
    supinas=(-12, -84, 224, 286), fondosbanco=(6, 20, 180, 140), puente=(14, 56, 160, 100), escaladores=(8, 36, 186, 120),
    superman=(4, 60, 192, 96), elevpiernas=(20, 20, 170, 136), pared=(30, -30, 150, 186), sentaire=(6, -52, 188, 208),
)
base_pose = lib.pose

def flexion_con(an, sy, largo):
    dy = an[1] - sy; dx = math.sqrt(largo * largo - dy * dy); sh = (an[0] + dx, sy)
    return sh, dx

def pose(n, t, F):
    if n == 'diamante': return base_pose('flexiones', t, F)
    if n == 'supinas': return base_pose('dominadas', t, F)
    if n == 'flexrodillas':
        sy = mx(127, 99, t); kn = (62, 139); L = TH + TO - 4 - .5
        sh, dx = flexion_con(kn, sy, L); hp = lp(kn, sh, (TH - .5) / L)
        ln = 90 + math.degrees(math.atan2(sy - kn[1], dx))
        return lat2(F, hp, ln, (142, 146), (30, 120), (-1, -1), (0, 1), cab=ln - 28, fa=40, off=(4, -1))
    if n == 'pica':
        hp = lp((70, 80), (73, 84), t); ln = mx(118, 150, t)
        return lat2(F, hp, ln, (118, 146), (36, 139), (-1, -1), (1, -.2), cab=ln - 10, fa=60, off=(4, -1))
    if n == 'remoinv':
        an = (170, 139); sy = mx(118, 92, t); L = TH + SN + TO - 4 - .5
        dy = an[1] - sy; dx = math.sqrt(L * L - dy * dy); sh = (an[0] - dx, sy); hp = lp(an, sh, (TH + SN - .5) / L)
        ln = math.degrees(math.atan2(sh[0] - hp[0], hp[1] - sh[1]))
        bar = f'<circle cx="64" cy="71" r="6" fill="{ME}" stroke="{B}" stroke-width="2"></circle>'
        return lat2(F, hp, ln, (64, 72), an, (1, 1), (0, -1), cab=ln, fa=-80, off=(4, -1),
                    pre=[fijo(f'<path d="M58 {FL}V40" stroke="{S}" stroke-width="6"></path>')]) + [fijo(bar)]
    if n == 'fondosbanco':
        hp = lp((90, 110), (87, 133), t); ln = mx(-4, -12, t)
        return lat2(F, hp, ln, (72, 116), (152, 139), (-1, -.2), (.3, -1), cab=0, fa=0, pre=[fijo(banco(18, 118, 64))])
    if n == 'puente':
        sh = (56, 134); hp = lp((92, 136), (99, 113), t)
        ln = math.degrees(math.atan2(sh[0] - hp[0], hp[1] - sh[1]))
        return lat2(F, hp, ln, (100, 141), (134, 139), (0, -1), (.2, -1), cab=-90, fa=0, off=(4, -1))
    if n == 'sentaire':
        hp = lp((96, 71.8), (72, 112), t); ln = mx(0, 22, t)
        return lat2(F, hp, ln, lambda sh: (sh[0] + 48, sh[1] + mx(30, 6, t)), (96, 139), (.2, 1), (1, -.3), cab=ln * .3)
    if n == 'pared':
        hp = (98, 100 + mx(0, 1.5, t)); 
        return lat2(F, hp, -2, (126, 96), (132, 139), (0, 1), (1, -1), cab=0,
                    pre=[fijo(f'<path d="M80 {FL}V-20" stroke="{S}" stroke-width="7"></path>')])
    if n == 'escaladores':
        an = (30, 139); sh, _ = flexion_con(an, 97, TH + SN + TO - 4 - .5); hp = lp(an, sh, (TH + SN - .5) / (TH + SN + TO - 4.5))
        ln = 90 + math.degrees(math.atan2(97 - an[1], sh[0] - an[0]))
        return lat2(F, hp, ln, (142, 146), (30, 139), (-1, -1), (0, 1), cab=ln - 28, fa=68, off=(4, -1),
                    foot2=lp((30, 139), (80, 128), t), fa2=mx(68, 40, t), kpf2=(1, -.2))
    if n == 'superman':
        hp = (96, 132 - mx(0, 3, t)); ln = mx(90, 76, t)
        return lat2(F, hp, ln, lambda sh: (sh[0] + 48, sh[1] - mx(0, 16, t)), (26, mx(138, 122, t)), (0, -1), (0, 1), cab=ln, fa=mx(95, 80, t), off=(3, -1))
    if n == 'elevpiernas':
        hp = (104, 135); g = math.radians(mx(-4, -86, t))
        return lat2(F, hp, -90, (96, 141), (hp[0] + 70 * math.cos(g), hp[1] + 70 * math.sin(g)), (0, -1), (0, -1),
                    cab=-90, fa=math.degrees(g) - 90, off=(4, -1))
    return base_pose(n, t, F)

lib.pose = pose

NUEVOS = ['diamante', 'flexrodillas', 'pica', 'remoinv', 'supinas', 'fondosbanco', 'puente', 'sentaire', 'pared', 'escaladores', 'superman', 'elevpiernas']

def guardar(n, carpeta):
    lib.KF.clear()
    s = lib.svg_at(n, 240, 240)
    if n == 'supinas':
        s = s.replace('viewBox="-12 -84 224 264"', 'viewBox="-12 -84 224 286"').replace('M-20 175H220', 'M-20 197H220').replace('M34 174V-33M166 174V-33', 'M34 196V-33M166 196V-33')
    s = s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    i = s.index('>') + 1
    s = s[:i] + f'<style>{lib.kfcss(s)}</style>' + s[i:]
    open(os.path.join(carpeta, f'{n}.svg'), 'w', encoding='utf8').write(s)

if __name__ == '__main__':
    out = sys.argv[1]; solo = sys.argv[2:] or NUEVOS
    for n in solo: guardar(n, out)
    print('ok', len(solo))
