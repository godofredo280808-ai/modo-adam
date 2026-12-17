import math
B='#0D0C1D';C='#1A1932';H='#302E58';W='#F1F0FF';G='#B0AFCB';V='#7C3BFF';LV='#BE97FF';A='#3F93FF';S='#8A89A6';GO='#FFC94D'
RK=['Sub 3', 'Sub 5', 'LTN', 'MTN', 'HTN', 'Chadlite', 'Chad', 'True Adam']
COL=['#8D92AD', '#6C9AC6', '#4B7DFF', '#22BDFF', '#6C5CFF', '#A05CFF', '#D45EFF', '#F4ECFF']
SH=['#5F6480', '#426C96', '#2A52C6', '#0C7BC8', '#4232CC', '#6A2BD0', '#9527CF', '#A98BFF']
BGK=['#26273D', '#1C3049', '#1A2E75', '#0A3D82', '#2A1C8C', '#40189A', '#560F8A', '#5A1BE0']
f1=lambda v:f'{v:.1f}'
HC=['#1B1A2E', '#17142E', '#17142E', '#1D1838', '#17142E', '#17142E', '#17142E', '#1A0F45']
HH=['#8D92AD', '#8FB8DE', '#8FB0FF', '#7FD4FF', '#9C92FF', '#B98CFF', '#E08CFF', '#BE97FF']
LI=['#BFC3D6', '#A9C9E6', '#93B1FF', '#9AE3FF', '#A79DFF', '#CDA6FF', '#F0B4FF', '#FFFFFE']
# cara limpia: una sombra, ojos simples, mandibula suave
DKH=['#17142E', '#17142E', '#17142E', '#17142E', '#17142E', '#17142E', '#17142E', '#17142E']
#        ck  jw  jy  ch  cy  nk  sh
GEO=[(18,14,64,6,74,7,20),(20,16,66,7,76,9,25),(21,18,67,8.5,79,12,33),(22,20,68,10,81.5,16,41),(22.5,21.5,69,11,83,18,45),(22.5,21.5,69,11,83.5,18,46),(23.5,24,70.5,13.5,86,23,53),(23,22.5,70,12,84.5,21,50)]
def face(i,hairc=None,solo=False):
    if i>=3: return face_a(i)
    c,s,hc,hh,li=COL[i],SH[i],HC[i],HH[i],LI[i];ck,jw,jy,ch,cy,nk,sh=GEO[i]
    st=f'stroke="{B}" stroke-width="2.2" stroke-linejoin="round"'
    n=lambda v:f'{v:g}'
    p=lambda d,f,x='':f'<path d="{d}" fill="{f}" {x}></path>'
    ln=lambda d,w=2.4,k=B,x='':f'<path d="{d}" fill="none" stroke="{k}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}></path>'
    R=lambda v:n(50+v);L_=lambda v:n(50-v)
    # 3 piezas de cuello y hombros
    o=p(f'M{L_(sh)} 104Q{L_(sh-3)} 93 {L_(nk+7)} 88Q{L_(nk)} 85 {L_(nk)} 78V60H{R(nk)}V78Q{R(nk)} 85 {R(nk+7)} 88Q{R(sh-3)} 93 {R(sh)} 104Z',c,st)
    o+=p(f'M{L_(nk-1)} 64H{R(nk-1)}V78Q{R(nk)} 85 {R(nk+6)} 88.5L{R(nk*.35)} 104Q{R(nk*.2)} 92 {L_(nk-1)} {n(cy+1)}Z',s)
    o+=ln(f'M{L_(nk-3)} 89L45 102M{R(nk-3)} 89L55 102',1.6,B,'opacity=".55"')
    # orejas
    for k,f in((-1,c),(1,s)):
        X=lambda v:n(50+k*v);o+=p(f'M{X(ck-.5)} 45Q{X(ck+5)} 42 {X(ck+4.5)} 50Q{X(ck+3)} 57 {X(ck-.5)} 56Z',f,st)
    # cabeza
    o+=p(f'M{L_(ck)} 32Q{L_(ck-2)} 14 50 14Q{R(ck-2)} 14 {R(ck)} 32V52Q{R(ck)} 60 {R(jw)} {n(jy)}Q{R(jw-3)} {n(jy+6)} {R(ch)} {n(cy-.5)}Q50 {n(cy+1.5)} {L_(ch)} {n(cy-.5)}Q{L_(jw-3)} {n(jy+6)} {L_(jw)} {n(jy)}Q{L_(ck)} 60 {L_(ck)} 52Z',c,st)
    # sombra unica a la derecha
    o+=p(f'M{R(ck-9)} 24H{R(ck-1.2)}V52Q{R(ck-1.2)} 59 {R(jw-1.2)} {n(jy-.5)}Q{R(jw-4)} {n(jy+5)} {R(ch)} {n(cy-1.6)}Q{R(4)} {n(cy-.2)} 52 {n(cy-1)}Q{R(ch)} {n(cy-6)} {R(jw-9)} {n(jy-3)}Q{R(ck-7)} 58 {R(ck-5)} 50Q{R(ck-4)} 38 {R(ck-9)} 24Z',s)
    if i>=3: o+=p(f'M{L_(ck-1.5)} 55Q{L_(ck-6)} 58 {L_(jw-8)} {n(jy-1)}Q{L_(jw-4)} {n(jy-3)} {L_(jw-1.5)} {n(jy-1)}Q{L_(ck-1.2)} 60 {L_(ck-1.5)} 55Z',s,'opacity=".5"')
    nose=ln('M47 58.5Q50 60.8 53 58.5',1.9)+ln('M53 47.5L53.8 55',1.8,s)
    if i==0:
        o+=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" {q}></ellipse>' for x,y,a,b,f,q in [(42,48,5.5,5.5,'#fff',st),(58.5,48.5,4.6,4.6,'#fff',st),(43.5,49.5,1.7,1.7,B,''),(57.5,50,1.5,1.5,B,'')])
        o+=ln('M36 39Q41 36.5 46 39M65 41.5Q59 39.5 54 40',2.2)+nose+ln('M43 68Q47 64.5 50 67Q54 69.5 58 65.5',2.3)+ln('M59 67Q60.500 71 59.500 74'.replace('500','5'),2.4,'#4FD0FF')
        o+=p('M31 39Q25 33 31 30Q26 22 35 22Q36 12 44 18Q50 9 55 17Q64 12 65 22Q74 22 69 30Q74 35 69 40Q67 33 61 30Q55 33 50 29Q43 33 39 29Q33 32 31 39Z',hc,st)
        return o
    if i==1:
        o+=ln('M36.500 41Q41 39 45.500 41M63.500 41Q59 39 54.500 41'.replace('500','5'),2.3)+''.join(f'<circle cx="{x}" cy="49" r="2" fill="{B}"></circle>' for x in(42,58))+'<g fill="rgba(255,255,255,.22)" stroke="#fff" stroke-width="2.2"><rect x="34" y="43.500" width="14" height="12" rx="5"></rect><rect x="52" y="43.500" width="14" height="12" rx="5"></rect><path d="M48 48h4"></path></g>'.replace('500','5')
        o+=ln('M47.500 60.500Q50 62 52.500 60.500'.replace('500','5'),1.7)+ln('M44.5 69Q50 66.5 55.5 69',2.3)+p('M29 41Q24 17 44 15Q62 9 70 24Q73 32 71 41Q69 34 66 31Q54 34 48 28Q40 34 33 32Q30 35 29 41Z',hc,st)+ln('M38 21Q46 17 55 19',1.8,hh)
        return o
    # LTN: normal tirando a feillo
    o+=ln('M36 41.5Q41 40 46 42M64 41.500Q59 40 54 42'.replace('500','5'),2.5)
    for k in(-1,1):
        X=lambda v:n(50+k*v);o+=p(f'M{X(5.5)} 49Q{X(10.5)} 45.6 {X(15)} 49Q{X(10.5)} 52 {X(5.5)} 49Z','#fff')+f'<circle cx="{X(10)}" cy="49" r="1.9" fill="{B}"></circle>'+ln(f'M{X(5.2)} 49Q{X(10.5)} 45.2 {X(15.4)} 49',1.9)+ln(f'M{X(6.5)} 53.6Q{X(10.5)} 55 {X(14)} 53.4',1.3,s)
    o+=ln('M45.5 59.5Q50 62.5 54.5 59.5',2)+ln('M52.5 48L54 56',1.8,s)+ln('M45 69.5Q50 68.5 55 70',2.3)
    return o+p('M28 42Q24 16 48 14Q75 13 72 42Q71.5 35 69 32Q60 33 52 29Q42 34 33 32Q29 35 28 42Z',hc,st)+ln('M38 20Q46 17 55 18.5',1.8,hh)
GA={3:(21.5,16.5,65.5,7.5,77.5,12,32),4:(22.5,20.5,66.5,10.5,81.5,17,42),5:(23.5,24,68,13,85,21,48),6:(25,28.5,70,17,89.5,29,57),7:(26,31,71,20,92,36,70)}
def face_a(i):
    "cara angulosa: planos de sombra, pomulo y mandibula"
    c,s,hc,hh,li=COL[i],SH[i],HC[i],HH[i],LI[i];ck,jw,jy,ch,cy,nk,sh=GA[i]
    st=f'stroke="{B}" stroke-width="2.2" stroke-linejoin="round"';n=lambda v:f'{v:g}';R=lambda v:n(50+v);L=lambda v:n(50-v)
    p=lambda d,f,x='':f'<path d="{d}" fill="{f}" {x}></path>'
    ln=lambda d,w=2.4,k=B,x='':f'<path d="{d}" fill="none" stroke="{k}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}></path>'
    q=[0,.3,.55,.85,1][i-3]
    o=p(f'M{L(sh)} 104Q{L(sh-4)} 91 {L(nk+9)} 86L{L(nk)} 62H{R(nk)}L{R(nk+9)} 86Q{R(sh-4)} 91 {R(sh)} 104Z',s,st)
    o+=p(f'M{L(nk+9)} 87L{L(nk-1)} 76L{L(ch)} {n(cy+1)}L44 104H{L(sh-2)}Q{L(sh-6)} 92 {L(nk+9)} 87Z',c)+ln(f'M{L(nk-2)} 80L44 103M{R(nk-2)} 80L56 103',1.8)
    for k,f in((-1,c),(1,s)):
        X=lambda v:n(50+k*v);o+=p(f'M{X(ck)} 44Q{X(ck+5.5)} 41 {X(ck+4.8)} 50Q{X(ck+3)} 58 {X(ck)} 56Z',f,st)
    o+=p(f'M{L(ck)} 30Q50 8 {R(ck)} 30V53L{R(jw)} {jy}L{R(ch)} {cy}Q50 {n(cy+1.5)} {L(ch)} {cy}L{L(jw)} {jy}L{L(ck)} 53Z',c,st)
    # plano oscuro a la derecha, en angulos
    o+=p(f'M{R(ck-9)} 24H{R(ck-1.2)}V53L{R(jw-1.2)} {n(jy-.4)}L{R(ch-.4)} {n(cy-1.2)}H52L56 {n(cy-8)}L{R(jw-10)} {n(jy-3)}L{R(ck-11)} 58L{R(ck-5)} 51L{R(ck-6)} 40Z',s)
    # frente y arista de la mandibula con luz; hueco del pomulo
    o+=p(f'M{L(ck-1.3)} 33L{L(ck-8)} 29L{L(ck-5)} 41L{L(ck-1.3)} 47Z',li,'opacity=".75"')
    o+=p(f'M{L(ck-1.3)} 55L{L(ck-12-2*q)} {n(59+q)}L{L(jw-8-2*q)} {n(jy+1)}L{L(jw-1.6)} {n(jy-.6)}Z',s,f'opacity="{[.12,.45,.6,.8,.9][i-3]}"')
    o+=p(f'M{L(jw-1.4)} {n(jy+.6)}L{L(ch-.3)} {n(cy-1.2)}H47L{L(ch-2)} {n(cy-5)}L{L(jw-6)} {n(jy+1.6)}Z',li,'opacity=".8"')
    by=41.2-.4*q;w=[2.1,2.9,3.4,4.2,4.4][i-3];a=[-.2,1.3,2,3,3.4][i-3]
    for k in(-1,1):
        X=lambda v:n(50+k*v);up=-2.4 if i==5 and k==1 else 0
        o+=p(f'M{X(6.2)} {n(48.6)}L{X(10)} {n(46-.2*q)}L{X(18)} 46.6L{X(13.5)} {51.2 if i==3 else 50.2}Z','#fff')+(f'<circle cx="{X(11.8)}" cy="48.2" r="{2.1 if i==3 else 1.95}" fill="{B}"></circle>' if i<7 else p(f'M{X(6.2)} 48.6L{X(10)} 45.8L{X(18)} 46.6L{X(13.5)} 50.2Z','#B26BFF')+f'<circle cx="{X(11.8)}" cy="48" r="1.7" fill="#fff"></circle>')+ln(f'M{X(5.8)} 48.4L{X(10)} {n(45.8-.2*q)}L{X(18.6)} 46.3',2)
        o+=p(f'M{X(4.6)} {n(by+a+w+up*.3)}L{X(4.8)} {n(by+a+up*.3)}L{X(14)} {n(by-a*.55-1+up)}L{X(20.5)} {n(by+.3+up)}L{X(14)} {n(by-a*.4+w-1+up)}Z',B,f'stroke="{B}" stroke-width=".9" stroke-linejoin="round"')
    o+=p('M50 47L54.5 58L50 60.500L51.500 56Z'.replace('500','5'),s)+ln('M46.8 58.8L50 60.6L53.6 58.6',1.8)
    my=69+1.5*q
    o+={3:ln('M43.5 69H56.5',2.3),4:ln('M42.5 69.6Q50 70.6 57.8 68.4',2.4),5:ln('M42 70.3Q50 71.6 59 67.2',2.6),6:ln('M41 71.4L50 70.6L59 71.4',3),7:ln('M41 71.4Q50 72.2 59 70.8',2.9)}[i]+(ln(f'M{n(46-q)} {n(my+4.6)}H{n(54+q)}',1.8,s)+ln(f'M50 {n(cy-6.5)}V{n(cy-3)}',2) if i>3 else '')
    if i==6: o+=p(f'M{L(jw-2)} {n(jy-1)}L{L(17)} {n(jy-3)}L{L(9)} 66.5H{R(9)}L{R(17)} {n(jy-3)}L{R(jw-2)} {n(jy-1)}L{R(ch-1)} {n(cy-1.5)}H{L(ch-1)}Z',B,'opacity=".2"')
    if i==7:
        # barba cerrada y en punta
        o+=p('M24.3 50L27 60L31 64.5L38 66L42.5 64.500Q50 62.500 57.500 64.500L62 66L69 64.5L73 60L75.7 50L76.5 60L81 71L72 88L60 94L50 98L40 94L28 88L19 71L23.5 60Z'.replace('500','5'),hc,st)
        o+=p('M41.5 70.5Q50 67.8 58.5 70.5Q50 74.5 41.5 70.5Z',SH[7],f'stroke="{B}" stroke-width="1.4"')+ln('M42 70.8H58',1.8)
        o+=ln('M28 74L34 86M38 79L42 91M50 80V95M62 79L58 91M72 74L66 86',1.7,hh,'opacity=".75"')
        o+=ln('M67 36L71.5 44M70.5 51L73 55.5',2,SH[7])
    H={3:'M27 43Q22 20 44 14Q70 9 73 27Q74 35 73 43L70 32Q58 32 48 26Q41 31 31.5 31.5Z',
       4:'M26.500 43Q21 24 33 18Q41 7 57 10Q75 9 75 26Q75 35 73.500 43L70 31Q58 32 47 24Q40 30 31 31Z'.replace('500','5'),
       5:'M25.500 44Q19 25 32 17Q43 3 60 8Q79 8 76.500 28Q76 37 74.500 44L71 31Q60 33 50 23.500Q42 31 30.500 31Z'.replace('500','5'),
       6:'M24.500 45Q14 23 30 15Q44 -4 64 5Q86 9 77 45L72.500 31Q64 33 56 23Q48 32 40 24Q35 31 29 32.500Z'.replace('500','5'),
       7:'M24 47L21.500 33Q17 20 25 12Q28 -1 44 -1Q58 -9 71 1Q84 6 80 24Q80 35 76 47L73.500 33Q68 25 58 22.500Q49 27 40 22.500Q30 26 26.500 34Z'.replace('500','5')}[i]
    o+=p(H,hc,st)
    br={3:'M36 21Q45 16 57 18',4:'M37 21Q46 12 60 15M48 21Q58 17 68 21',5:'M35 21Q46 8 61 13M48 19Q60 14 71 22',6:'M33 19Q45 4 62 10M49 17Q64 11 73 23',7:'M29 24Q33 6 48 4M38 19Q46 5 62 5M50 19Q60 8 74 12M62 21Q71 16 76 24'}[i]
    if br: o+=ln(br,2.1,hh)
    return o
def solo_cara(i,sk=None,sd=None):
    "cara sin cuello ni hombros"
    o=face(i)
    for _ in range(3): o=o.split('</path>',1)[1]
    return o.replace(COL[i],sk or SK).replace(SH[i],sd or SD).replace(LI[i],HI)
def fondo(i):
    ray=lambda n,w,c,op,cy=48:''.join(f'<path d="M50 {cy}L{f1(50+95*math.cos(a-w))} {f1(cy+95*math.sin(a-w))}L{f1(50+95*math.cos(a+w))} {f1(cy+95*math.sin(a+w))}Z" fill="{c}" opacity="{op}"></path>' for a in [2*k*math.pi/n+.1 for k in range(n)])
    c=COL[i]
    if i==0: return ''.join(f'<path d="M{x} {y}q4 -5 8 0t8 0" fill="none" stroke="{c}" stroke-width="2.5" stroke-linecap="round" opacity=".5"></path>' for x,y in [(4,26),(8,12),(78,20),(80,36),(2,60)])
    if i==1: return ''.join(f'<circle cx="{x}" cy="{y}" r="2.2" fill="{c}" opacity=".35"></circle>' for x in range(6,100,14) for y in range(6,100,14))
    if i==2: return f'<path d="M0 34H100M0 68H100M34 0V100M68 0V100" stroke="{c}" stroke-width="2" opacity=".35"></path>'
    if i==3: return f'<path d="M0 74L74 0H100L0 100ZM36 100L100 36V66L66 100Z" fill="{c}" opacity=".35"></path>'
    if i==4: return f'<path d="M0 60L50 8L100 60V86L50 34L0 86Z" fill="{c}" opacity=".6"></path><path d="M0 104L50 52L100 104Z" fill="{c}" opacity=".35"></path>'
    if i==5: return ray(16,.1,'#B48CFF',.5)
    if i==6: return f'<path d="M0 0H100V100H0Z" fill="#3A0766"></path><path d="M70 -4L52 34H66L46 104L96 24H78L92 -4Z" fill="#B44BF0"></path><path d="M20 -4L8 30H18L2 84L38 22H26L36 -4Z" fill="#7A2BD8"></path>'
    return f'<path d="M0 0H100V100H0Z" fill="#2B0A7A"></path>'+ray(22,.075,'#8B4DFF',.95)+f'<path d="M4 108L12 70L0 74L14 48L2 46L18 26L12 12L28 14L30 -6L42 4L50 -12L58 4L70 -6L72 14L88 12L82 26L98 46L86 48L100 74L88 70L96 108Z" fill="#B57BFF"></path><path d="M12 108L19 72L9 72L21 48L12 45L24 29L20 19L32 20L35 4L44 11L50 -2L56 11L65 4L68 20L80 19L76 29L88 45L79 48L91 72L81 72L88 108Z" fill="#fff"></path><path d="M8 0L2 20L10 18L4 38L18 12L10 14L16 0ZM92 0L98 20L90 18L96 38L82 12L90 14L84 0Z" fill="#5FD0FF"></path>'
_n=[0]
def bust(i,s,r=None,x=''):
    _n[0]+=1;k=f'b{_n[0]}'; r=26 if r is None else r
    return f'<svg role="img" aria-label="{RK[i]}" width="{s}" height="{s}" viewBox="0 0 100 100" style="display: block; flex: none; {x}"><defs><clipPath id="{k}"><rect width="100" height="100" rx="{r}"></rect></clipPath></defs><g clip-path="url(#{k})"><rect width="100" height="100" fill="{BGK[i]}"></rect>{fondo(i)}{face(i)}</g></svg>'
# ---- muneco articulado
SK='#CDB6FF';HI='#EBDFFF';SD='#9372F0';DK='#6A48D0';PA='#3A22B0';ME='#F1F0FF';EQ='#DDE3F2';EQ2='#8C95B5';PAD='#15122E';PADL='#BE97FF';HOT='#FF2E63';HOT2='#FF93AE'
FL=151
MUS=dict(dominadas=('lat','bic tra delP'),jalon=('lat','bic tra delP'),remo=('lat tra','bic delP'),remopolea=('lat tra','bic delP'),muerto=('ham glu lum','qua lat tra'),rumano=('ham glu','lum'),banca=('pecB pecA','tri delA'),inclinado=('pecA','delA tri'),flexiones=('pecB pecA','tri delA abd'),fondos=('pecB tri','delA'),militar=('delA delL','tri'),laterales=('delL',''),curl=('bic','ant'),martillo=('bic ant',''),triceps=('tri',''),sentadilla=('qua glu','ham'),zancada=('qua glu','ham'),hipthrust=('glu','ham'),gemelos=('gem',''),cuadriceps=('qua',''),crunch=('abd',''),encogimientos=('tra',''),muneca=('ant',''),pose=('',''),plancha=('abd','delA'),femoral=('ham','gem'),patada=('glu','ham'),remoab=('tra delP','lat bic'),unamano=('lat','tra bic'),hombrosent=('delA delL','tri'),goblet=('qua glu','abd'),talones=('gem',''),cruncpolea=('abd',''),cinta=('gem qua','glu ham'),aperturas=('pecB pecA','delA'),latpolea=('delL',''),trisobre=('tri',''),predicador=('bic','ant'),bulgara=('qua glu','ham'),piernascolg=('abd','qua'),curlez=('bic','ant'),fondosab=('pecB tri','delA'))
NOM=dict(lat='Dorsal',bic='Bíceps',tra='Trapecio',delP='Hombro de atrás',delA='Hombro delantero',delL='Hombro lateral',pecA='Pecho alto',pecB='Pecho bajo',tri='Tríceps',ham='Femoral',glu='Glúteo',lum='Lumbar',qua='Cuádriceps',abd='Abdomen',ant='Antebrazo',gem='Gemelo')
KF={}
class Fi:
    def __init__(s,n,w=1,hot=True,cara=True):
        s.w=w;a,b=(MUS[n] if hot else ('',''));s.h=set(a.split());s.h2=set(b.split())
    def c(s,m,base): return HOT if m in s.h else HOT2 if m in s.h2 else base
    def y(s,d):
        "ensancha en y un path local (pares x y con M L Q)"
        import re
        o=[];k=0
        for t in re.findall(r'[MLQZ]|-?[\d.]+',d):
            if t.isalpha(): o.append(t)
            else: o.append(t if k%2==0 else f1(float(t)*s.w)); k+=1
        return ' '.join(o)
    def p(s,d,f,sw=0,k=B,op=1): return f'<path d="{s.y(d)}" fill="{f}"'+(f' stroke="{k}" stroke-width="{sw}" stroke-linejoin="round"' if sw else '')+'></path>'
    def l(s,d,k=DK,w=1.4): return f'<path d="{s.y(d)}" fill="none" stroke="{k}" stroke-width="{w}" stroke-linecap="round"></path>'
    def brazo(s,far=0):
        b,h=(SD,SD) if far else (SK,HI); q=lambda m,x:x if far else s.c(m,x)
        return s.p('M-3 -8Q12 -12 27 -5.5Q32 0 27 5.5Q14 12 -3 9Q-9 0 -3 -8Z',b,2.2)+s.p('M8 -8.5Q17 -12.5 26 -4.5Q17 -.5 8 -1Z',q('bic',h))+s.p('M8 2Q17 1 26 4.5Q15 10.5 7 8.5Z',q('tri',b))+s.l('M11 .5Q18 0 25 1')+s.p('M-8 -1Q-8 -10 2 -10.5Q12 -9.5 14.5 -1L6 1L-8 0Z',q('delL',q('delA',b)) if 'delA' not in s.h|s.h2 else q('delA',b),0)+s.p('M-8 -1L6 0L14.5 -1Q10 9 0 10Q-8 8 -8 -1Z',q('delL',q('delP',b)),0)+s.p('M-8 -1Q-8 -10 2 -10.5Q12 -9.5 14.5 -1Q10 9 0 10Q-8 8 -8 -1Z','none',1.8)+('' if far else s.l('M-3 -7Q4 -9 8 -5','#fff',1.6))
    def ante(s,far=0):
        b,h=(SD,SD) if far else (SK,HI); q=lambda m,x:x if far else s.c(m,x)
        return s.p('M-1 -6.5Q8 -10 25 -4Q27 0 25 4Q9 9 -1 6.5Q-7 0 -1 -6.5Z',b,2.2)+s.p('M2 -6Q10 -8 21 -3.5Q11 -1 2 -1.5Z',q('ant',h))+s.l('M5 2Q12 2.5 19 1.5')
    def puno(s,far=0): return f'<rect x="-5" y="-6" width="11" height="12" rx="4.5" fill="{SD if far else SK}" stroke="{B}" stroke-width="2"></rect><path d="M1 -3.5V3.500" stroke="{DK}" stroke-width="1.3" stroke-linecap="round"></path>'.replace('3.500','3.5')
    def muslo(s,far=0,ext=''):
        b,h=(SD,SD) if far else (SK,HI); q=lambda m,x:x if far else s.c(m,x)
        o=s.p('M-3 -13Q10 -19 23 -14Q33 -10.5 39 -7Q43 0 38 6.5Q30 8 22 11.5Q10 16 -3 13Q-12 2 -3 -13Z',b,2.2)
        o+=s.p('M10 -15.5Q20 -15.5 30 -10.5Q33 -7 28 -5Q19 -4 10 -6.5Z',q('qua',h))+s.p('M10 -5Q19 -2.500 28 -3.500Q35 -6.500 37.500 -5Q39 -1 33 1.500Q22 3.500 10 1.500Z'.replace('500','5'),q('qua',h if far else '#D9CBFF'))+s.p('M10 4Q22 5.5 35 4Q28 7 21 10Q15 12.5 10 12.5Z',q('ham',SD))
        if not far: o+=f'<ellipse cx="38.5" cy="-2.5" rx="4" ry="4.6" fill="{HI}" stroke="{DK}" stroke-width="1.2"></ellipse>'
        o+=s.p('M-5 -14Q4 -18 14 -17.5Q12 0 13 15Q4 17 -6 14Q-14 2 -5 -14Z','#2B1F86' if far else PA,2)+('' if far else s.l('M10 -14Q9 0 10 12',LV,1.6))
        if not far and 'glu' in s.h|s.h2: o+=s.p('M-9 3Q-4 -1 3 2Q9 6 9 13.5Q0 15.5 -6 13Q-11 8 -9 3Z',s.c('glu',PA),1.2)
        return o
    def tibia(s,far=0):
        b,h=(SD,SD) if far else (SK,HI); q=lambda m,x:x if far else s.c(m,x)
        return s.p('M-2 -7Q8 -8.500 20 -6Q30 -4.500 38 -4Q40 0 38 4Q31 3.500 25 6.500Q17 12.500 8 11.500Q0 10 -2 6.500Q-6 0 -2 -7Z'.replace('500','5'),b,2.2)+s.p('M2 3.5Q12 2 24 5Q16 11 8 10Q2 8.5 2 3.5Z',q('gem',SD))+s.p('M3 -6Q14 -7 31 -3.5Q20 -1.5 4 -2Z',h)+s.l('M4 .5Q16 0 30 1')
    def zapa(s,far=0): return f'<path d="M-6.500 -5L5 -5.500Q8 -1 15 1Q18 3 17.500 7.500H-8Q-9 0 -6.500 -5Z" fill="{SD if far else '#fff'}" stroke="{B}" stroke-width="2" stroke-linejoin="round"></path><path d="M-8 6H17.500" stroke="{HOT if not far else DK}" stroke-width="2.6"></path><path d="M4 -2L8 -3.500M6.500 .5L10 -1" stroke="{DK}" stroke-width="1.2"></path>'.replace('500','5')
    def torso(s):
        c=s.c
        return s.p('M-9 -9Q6 -12 14 -8Q24 -14 36 -17Q46 -16 55 -6L54 6Q51 9 49 15Q42 24 28 19Q22 11 10 10Q-2 10 -9 10Z',SK,2.2)+s.p('M16 -7Q26 -13 37 -15.5Q44 -14 48 -9Q38 -3 33 -1Q24 -3 16 -7Z',c('lat',SD))+s.p('M16 -7Q8 -9 2 -9L2 -4L16 -3Z',c('lum',SK))+s.p('M40 -14Q48 -13 54 -6L52 -1L44 -4Z',c('tra',SD))+s.p('M36.500 -2Q28 -1 25.500 5Q24 12 27 17.500Q32 21 36.500 20.500Z'.replace('500','5'),c('pecB',HI),1.2,DK)+s.p('M36.5 -2Q47 -1 51 6Q50 11 47.5 15.5Q43 20.5 36.5 20.5Z',c('pecA',HI),1.2,DK)+s.p('M26 12.5Q18 9 5 8.5L5 3Q16 2 26 5Z',c('abd',HI))+s.l('M20 4V10M13 3.500V9'.replace('V10','L20 10').replace('V9','L13 8.5').replace('500','5'),DK if 'abd' not in s.h else '#fff')+s.l('M8 -4Q18 -2 27 -2',DK)+s.p('M-11 -10Q-2 -13 5 -10.5Q6 0 5 10Q-3 12 -11 10.5Z',PA,2)
    def cab(s):
        i=CARA[0];hc,hh=HC[i],HH[i];J=[-5,-3.5,-2,0,1,1.5,3.5,2.5][i];Y=[-4,-3,-1.5,0,.8,1,2,1.5][i]
        bw=2 if i<2 else 2.6 if i==2 else 3.4
        o=f'<path d="M-9 4L-7 -13L8 -11L7 5Z" fill="{SD}" stroke="{B}" stroke-width="2"></path><path d="M-9 -13Q-13 -33 3 -35Q14 -36 15.5 -26L14.5 -23.5L17.5 -22.5L15.5 -19.5L20 -14.5L16 -12.5L17 -10L15.5 -8.5L16.5 -6.5L{15.5+J*.6:g} -4.5L{19+J:g} {-1+Y:g}Q{20+J:g} {5+Y:g} {15+J:g} {6+Y:g}L{6+J*.5:g} {5.5+Y:g}L-5 {-1+Y*.6:g}L-7 -10Z" fill="{SK}" stroke="{B}" stroke-width="2.2" stroke-linejoin="round"></path><path d="M-5 {-1+Y*.6:g}L{6+J*.5:g} {5.5+Y:g}L{15+J:g} {6+Y:g}Q{19+J:g} {5+Y:g} {19+J:g} {1+Y:g}L8 0L1 -8Z" fill="{SD}"></path>'
        if i==0: o+=f'<circle cx="12" cy="-19" r="4" fill="#fff" stroke="{B}" stroke-width="1.5"></circle><circle cx="13.5" cy="-18" r="1.3" fill="{B}"></circle><path d="M16 -6Q20 -3 18 3" stroke="#4FD0FF" stroke-width="2.4" stroke-linecap="round" fill="none"></path>'
        elif i==1: o+=f'<circle cx="12" cy="-19" r="5" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="2"></circle><path d="M7 -19L-3 -18" stroke="#fff" stroke-width="2"></path><circle cx="13" cy="-18.5" r="1.6" fill="{B}"></circle>'
        else:
            e={2:0,3:.8,4:.6,5:1.2,6:1.8,7:.7}[i];lf=2 if i==5 else 0
            o+=f'<path d="M6.5 {-22.4-lf:g}Q12 {-24.6-lf:g} 17 {-22.4+e:g}L16.8 {-20+e:g}Q12 {-22.4-lf*.6:g} 6.5 {-22.4-lf:g}Z" fill="{DKH[i]}" stroke="{DKH[i]}" stroke-width="1" stroke-linejoin="round"></path><path d="M9.5 -18.6L15.6 -19.2L14.6 -16.6Q12 -16.4 9.5 -18.6Z" fill="#fff"></path><circle cx="13.6" cy="-17.9" r="1.35" fill="{B}"></circle><path d="M9 -18.5Q12 -20.2 15.9 -19.2" stroke="{B}" stroke-width="1.6" stroke-linecap="round" fill="none"></path>'
        o+=f'<path d="M10 -{7.5 if i!=4 else 8}H16" stroke="{B if i!=4 else "#fff"}" stroke-width="{1.8 if i!=4 else 3}" stroke-linecap="round"></path>'+(f'<path d="M1 -13Q7 -12 9 -5Q4 -6 1 -13Z" fill="{SD}" opacity=".6"></path>' if i>=3 else '')
        o+=f'<path d="M-4 -19Q-1 -23 2 -19Q2 -14 -2 -13Z" fill="{SK}" stroke="{B}" stroke-width="1.6"></path>'
        hs={0:'M-11 -14L-17 -18L-13 -23L-19 -29L-11 -30L-13 -39L-4 -35L-1 -44L5 -36L13 -42L13 -35L21 -35L16 -27Q8 -31 3 -27Q1 -21 -3 -21L-9 -9Z',1:'M-11 -14Q-16 -36 1 -38Q16 -39 17 -27Q8 -31 3 -27Q1 -21 -3 -21L-9 -10Z',2:'M-11 -14Q-16 -37 2 -38Q17 -38 16 -28Q8 -30 3 -27Q1 -21 -3 -21L-9 -10Z',5:'M-11 -12Q-20 -34 -2 -39Q12 -42 16 -29Q8 -32 3 -28Q1 -21 -3 -21L-9 -8Z',7:'M-10 -10Q-21 -32 -7 -40Q6 -49 22 -39Q21 -30 15 -28Q8 -31 3 -27Q1 -21 -3 -21L-9 -8Z'}.get(i,'M-10 -14Q-15 -34 -1 -37.5Q10 -42 20 -35Q20 -28 15 -27Q8 -30 3 -27Q1 -21 -3 -21Q-6 -19 -6 -13L-9 -10Z')
        o+=f'<path d="{hs}" fill="{hc}" stroke="{B}" stroke-width="1.8" stroke-linejoin="round"></path>'+(f'<path d="M-3 -34Q6 -39 13 -34" stroke="{hh}" stroke-width="1.6" fill="none" stroke-linecap="round"></path>' if i else '')
        if i==7: o+=f'<path d="M-3 -15L3 -9L9 -9.5L16 -10.5L17 -8L19 -5L{19+J:g} {-1+Y:g}Q{21+J:g} {9+Y:g} {13+J:g} {11+Y:g}L5 {7+Y:g}L-6 {1+Y*.6:g}Z" fill="{hc}" stroke="{B}" stroke-width="1.8" stroke-linejoin="round"></path><path d="M11 -6H16.5" stroke="{SH[7]}" stroke-width="2" stroke-linecap="round"></path>'
        if 0: o+=''.join(f'<ellipse cx="{x}" cy="{y}" rx="4.5" ry="2.2" transform="rotate({r} {x} {y})" fill="#BE97FF" stroke="{B}" stroke-width="1.2"></ellipse>' for x,y,r in [(-12,-24,80),(-9,-33,50),(0,-39,10),(10,-37,-25)])
        return f'<g transform="scale(1.12)">{o}</g>'
def ang(a,b): return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
def ik2(a,b,l1,l2,pf):
    dx,dy=b[0]-a[0],b[1]-a[1];D=math.hypot(dx,dy) or .1;d=min(D,l1+l2-.3);d=max(d,abs(l1-l2)+.5)
    al=math.acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));an=math.atan2(dy,dx)
    c=[(a[0]+l1*math.cos(an+s*al),a[1]+l1*math.sin(an+s*al)) for s in(1,-1)]
    return max(c,key=lambda p:p[0]*pf[0]+p[1]*pf[1])
lp=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
mx=lambda a,b,t:a+(b-a)*t
UA,FA,TH,SN,TO=27,25,36,36,45
def brz(F,sh,h,pf,far=0):
    e=ik2(sh,h,UA,FA,pf);a2=ang(e,h); h2=(e[0]+FA*math.cos(math.radians(a2)),e[1]+FA*math.sin(math.radians(a2)))
    return [(F.brazo(far),*sh,ang(sh,e)),(F.ante(far),*e,a2)],(F.puno(far),*h2,a2),e
def prn(F,hp,f,pf,fa=0,far=0):
    k=ik2(hp,f,TH,SN,pf);a2=ang(k,f);f2=(k[0]+SN*math.cos(math.radians(a2)),k[1]+SN*math.sin(math.radians(a2)))
    return [(F.tibia(far),*k,a2),(F.zapa(far),*f2,fa),(F.muslo(far),*hp,ang(hp,k))]
def lat2(F,hp,lean,hand,foot,epf,kpf=(1,-.2),cab=None,eq=(),fa=0,off=(5,-2),foot2=None,fa2=None,kpf2=None,pre=(),hand2=None,sube=0,hom=0):
    "persona de lado mirando a la derecha; lean en grados desde la vertical"
    r=math.radians(lean);sh=(hp[0]+math.sin(r)*(TO-4+hom),hp[1]-math.cos(r)*(TO-4+hom));nk=(hp[0]+math.sin(r)*(TO+6),hp[1]-math.cos(r)*(TO+6))
    sh=(sh[0],sh[1]+sube)
    o2=lambda p:(p[0]+off[0],p[1]+off[1])
    if callable(hand): hand=hand(sh)
    a,pu,e=brz(F,sh,hand,epf);a2,pu2,_=brz(F,o2(sh),o2(hand2 or hand),epf,1)
    L=list(pre)+a2+[pu2]+prn(F,o2(hp),foot2 or o2(foot),kpf2 or kpf,fa if fa2 is None else fa2,1)
    L+=[(F.cab(),*nk,lean if cab is None else cab),(F.torso(),*hp,lean-90)]+prn(F,hp,foot,kpf,fa)
    eq=[(s,x,y,g) for s,x,y,g in (q(sh,pu,e) if callable(q) else q for q in eq)]
    return L+eq+a+[pu]
def disco(r=19): return f'<circle r="{r}" fill="{EQ}" stroke="{B}" stroke-width="2.200"></circle><circle r="{r*.66:.1f}" fill="none" stroke="{EQ2}" stroke-width="3"></circle><circle r="{max(3.5,r*.2):.1f}" fill="{ME}" stroke="{B}" stroke-width="1.6"></circle>'.replace('2.200','2.2')
MAN=f'<g stroke="{B}" stroke-width="2" stroke-linejoin="round"><rect x="-14" y="-3" width="28" height="6" fill="{ME}"></rect><rect x="-19" y="-10" width="10" height="20" rx="3" fill="{EQ}"></rect><rect x="9" y="-10" width="10" height="20" rx="3" fill="{EQ}"></rect></g>'
fijo=lambda s:(s,0,0,0)
enm=lambda s,dx=0,dy=0,g=0:(lambda sh,pu,e:(s,pu[1]+dx,pu[2]+dy,g))
enmr=lambda s,g=90:(lambda sh,pu,e:(s,pu[1],pu[2],pu[3]+g))
def banco(x,y,w,inc=0): return f'<g stroke="{B}" stroke-width="2" stroke-linejoin="round"><path d="M{x+12} {y+6}V{FL}M{x+w-12} {y+6}V{FL}" stroke="{S}" stroke-width="7"></path><rect x="{x}" y="{y}" width="{w}" height="11" rx="5" fill="{PAD}"></rect><path d="M{x+6} {y+3.2}H{x+w-6}" stroke="{PADL}" stroke-width="2.2" stroke-linecap="round"></path></g>'
cable=lambda pol:(lambda sh,pu,e:(f'<path d="M0 0H260" stroke="{S}" stroke-width="2.5"></path>',pu[1],pu[2],ang((pu[1],pu[2]),pol)))
def tras(F,y):
    q=F.c;w=F.w;X=lambda d:__import__('re').sub(r'@(-?[\d.]+)',lambda m:f1(float(m[1])*(.55+.45*w)),d)
    h=f'<path d="{X(f"M0 -6L@11 -5Q@24 -1 @34 3Q@33 26 @22 44L@16 58L0 60Z")}" fill="{SK}"></path><path d="{X("M@11 -4Q@20 -1 @27 2Q@22 10 @15 20Q@8 32 1.500 38V-5Z").replace("1.500","1.5")}" fill="{q("tra",HI)}"></path><path d="{X("M@30 11Q@30 28 @21 42Q@12 50 3 54V42Q@12 32 @17 21Q@23 12 @30 11Z")}" fill="{q("lat",SD)}"></path><path d="{X("M@21 8Q@27 7 @30 9Q@24 11 @18 18Q@17 12 @21 8Z")}" fill="{SD}"></path>'
    so=f'<path d="{X("M0 -6L@11 -5Q@24 -1 @34 3Q@33 26 @22 44L@16 58H@-16L@-22 44Q@-33 26 @-34 3Q@-24 -1 @-11 -5Z")}" fill="none" stroke="{B}" stroke-width="2.2" stroke-linejoin="round"></path><path d="M0 -2V54" stroke="{DK}" stroke-width="1.8"></path>'
    return (h+f'<g transform="scale(-1 1)">{h}</g>'+so+f'<path d="{X("M@-17 50H@17L@19 68H@-19Z")}" fill="{PA}" stroke="{B}" stroke-width="2" stroke-linejoin="round"></path>',100,y,0)
def frente(F,y):
    q=F.c;k=f1(.5+.5*F.w) if 0 else f'{.5+.5*F.w:.2f}';h=f'<path d="M0 -5L11 -5Q24 -1 33 3Q33 24 21 42L16 58L0 60Z" fill="{SK}"></path><path d="M2 4Q16 -2 27 3Q31 12 27 20Q16 27 2 21Z" fill="{q("pecB",HI)}" stroke="{DK}" stroke-width="1.2"></path><path d="M3 4Q16 -2 26 3Q27 7 25 9Q14 9 3 13Z" fill="{q("pecA",'#F3EDFF')}"></path><path d="M2 25H11V33H2ZM2 35H11V43H2ZM2 45H10L8 54H2Z" fill="{q("abd",HI)}"></path><path d="M14 27Q21 26 26 21Q24 34 18 44L14 48Z" fill="{SD}"></path>'
    return (f'<g transform="scale({1.16*(.5+.5*F.w):.2f} 1.1)">{h}<g transform="scale(-1 1)">{h}</g><path d="M0 -6L11 -5Q24 -1 34 3Q33 26 22 44L16 58H-16L-22 44Q-33 26 -34 3Q-24 -1 -11 -5Z" fill="none" stroke="{B}" stroke-width="2.2" stroke-linejoin="round"></path><path d="M-17.5 47H17.5Q21 58 22.5 73H3L0 62L-3 73H-22.5Q-21 58 -17.5 47Z" fill="{PA}" stroke="{B}" stroke-width="2" stroke-linejoin="round"></path><path d="M-17 52H17" stroke="{LV}" stroke-width="2.4"></path></g>',100,y,0)
def nuca():
    hc,hh=HC[CARA[0]],HH[CARA[0]]
    return f'<g transform="scale(1.1)"><path d="M-13 4L-12 -14H12L13 4Z" fill="{SD}" stroke="{B}" stroke-width="2"></path><path d="M-17 -20Q-20 -46 0 -47Q20 -46 17 -20L14 -10H-14Z" fill="{SK}" stroke="{B}" stroke-width="2.2" stroke-linejoin="round"></path><path d="M-17 -18Q-23 -51 0 -53Q23 -51 17 -18Q12 -13 8 -16Q0 -10 -8 -16Q-12 -13 -17 -18Z" fill="{hc}" stroke="{B}" stroke-width="1.8"></path><path d="M-10 -42Q0 -49 10 -43M-12 -34Q-2 -40 8 -36" stroke="{hh}" stroke-width="1.7" fill="none" stroke-linecap="round"></path><path d="M-18 -29Q-23 -29 -21 -21L-17 -18M18 -29Q23 -29 21 -21L17 -18" fill="{SK}" stroke="{B}" stroke-width="1.8"></path></g>'
def cara_f(i=None,k=.7):
    i=CARA[0] if i is None else i
    k=.8 if i<2 else k
    return f'<g transform="translate({-50*k:.1f} {-84*k:.1f}) scale({k})">{solo_cara(i)}</g>'
CARA=[3]
CUE=f'<path d="M-12.5 -14V-4Q-17 3 -35 7L-30 14H30L35 7Q17 3 12.5 -4V-14Z" fill="{SK}" stroke="{B}" stroke-width="2.2" stroke-linejoin="round"></path><path d="M-34 8.2L-29 16H29L34 8.2Q20 5 0 8Q-20 5 -34 8.2Z" fill="{SK}"></path><path d="M-12 -14H12V-6L0 1L-12 -6Z" fill="{SD}"></path><path d="M-11 -4L-3 8M11 -4L3 8M-24 9Q-12 8 -5 11M24 9Q12 8 5 11" stroke="{DK}" stroke-width="1.5" fill="none" stroke-linecap="round"></path>'

def pfr(F,det=0,k=.62):
    "media figura de piernas (lado derecho), origen en la cadera; det=1 por detras"
    import re
    q=F.c;w=.72+.28*F.w
    X=lambda d:re.sub(r'(-?[\d.]+) (-?[\d.]+)',lambda m:f'{f1(2+(float(m[1])-2)*w)} {m[2]}',d)
    P_=lambda d,f,x='':f'<path d="{X(d)}" fill="{f}" {x}></path>'
    o=P_('M1 0L34 -4Q45 24 40 52Q37 66 33 76Q40 96 33 120Q29 136 27 150L12 150Q11 134 8 116Q4 96 9 80Q3 60 2 34Z',SK,f'stroke="{B}" stroke-width="3.4" stroke-linejoin="round"')
    if not det:
        o+=P_('M33 6Q42 28 37 52Q34 64 29 69Q25 54 26 34Q28 16 33 6Z',q('qua',SD))+P_('M30 4Q24 22 23 42Q22 58 25 66Q18 62 14 52Q10 32 14 14Q20 4 30 4Z',q('qua',HI))+P_('M8 32Q8 50 15 62Q19 70 14 74Q7 70 6 56Q4 44 8 32Z',q('qua','#D9CBFF'))+P_('M16 76Q22 71 28 77Q28 86 22 88Q16 85 16 76Z',HI,f'stroke="{DK}" stroke-width="2"')+P_('M31 88Q36 102 31 120L25 136Q24 112 27 90Z',q('gem',SD))+P_('M13 88Q8 102 12 118L19 136Q18 112 17 92Z',q('gem',HI))
    else:
        o+=P_('M36 10Q42 32 37 54Q34 66 30 72Q25 60 25 40Q26 22 36 10Z',q('ham',SD))+P_('M21 12Q23 34 21 56Q18 72 14 70Q6 54 5 34Q7 18 21 12Z',q('ham',HI))+P_('M31 84Q39 98 33 116Q28 122 23 114Q22 96 31 84Z',q('gem',SD))+P_('M15 82Q22 96 21 116Q15 120 10 110Q7 94 15 82Z',q('gem',HI))+f'<path d="M20 124V146" stroke="{DK}" stroke-width="2"></path>'
    return f'<g transform="scale({k})">{o}</g>'
ZF=f'<path d="M-9 -4H7Q8 2 13 6Q16 10 14 14H-11Q-13 6 -9 -4Z" fill="#fff" stroke="{B}" stroke-width="2" stroke-linejoin="round"></path><path d="M-11 12H14" stroke="{HOT}" stroke-width="2.6"></path>'
ZC=f'<path d="M-7 -4H7L6 14Q0 20 -6 14Z" fill="#fff" stroke="{B}" stroke-width="2" stroke-linejoin="round"></path><path d="M-5 12Q0 17 5 12" stroke="{HOT}" stroke-width="2.4" fill="none"></path>'
def pose(n,t,F):
    "lista de piezas (svg, x, y, angulo[, espejo])"
    if n=='curlez': n='curl'
    if n=='fondosab': n='fondos'
    P0=(96,71.8);FT=(96,143);colg=lambda sh:(sh[0]+3,sh[1]+50)
    if n=='remoab':
        ln=mx(16,-6,t);return lat2(F,(64,118),ln,lp((126,92),(88,84),t),(128,136),(-.8,-.1),(.2,-1),cab=0,fa=-70,eq=[cable((230,96)),lambda sh,pu,e:(f'<path d="M0 -11V11" stroke="{ME}" stroke-width="6" stroke-linecap="round"></path>',pu[1],pu[2],0)],pre=[fijo(banco(40,130,54)+f'<path d="M142 110V{FL}" stroke="{S}" stroke-width="6"></path>')])
    if n=='unamano': return lat2(F,(70,82),70,lp((104,121),(88,86),t),(58,143),(-.6,-1),(1,.2),cab=34,eq=[enm(MAN)],foot2=(50,110),fa2=80,kpf2=(1,1),hand2=(122,108),pre=[fijo(banco(40,115,104))])
    if n=='hombrosent':
        return lat2(F,(84,106),-5,lp((104,56),(90,14),t),(126,143),(.6,1),(1,-1),cab=-3,eq=[enm(disco(11))],pre=[fijo(banco(58,119,60)+f'<path d="M66 116L58 58" stroke="{B}" stroke-width="14" stroke-linecap="round"></path><path d="M66 116L58 58" stroke="{PAD}" stroke-width="10" stroke-linecap="round"></path><path d="M63 112L56.5 62" stroke="{PADL}" stroke-width="2" stroke-linecap="round"></path>')])
    if n=='goblet':
        hp=lp((96,71.8),(72,112),t);ln=mx(0,22,t)
        return lat2(F,hp,ln,lambda sh:(sh[0]+20,sh[1]+14),FT,(.2,1),(1,-.3),cab=ln*.3,eq=[lambda sh,pu,e:(MAN,pu[1]+3,pu[2]+8,90)])
    if n=='talones':
        ay=mx(139,125,t);bar=lambda sh:(sh[0]-11,sh[1]-4)
        return lat2(F,(96,ay-71.2),2,lambda sh:(bar(sh)[0]+9,bar(sh)[1]+4),(96,ay),(.2,1),(1,-.1),cab=0,fa=mx(-14,30,t),eq=[lambda sh,pu,e:(disco(17),*bar(sh),0)],pre=[fijo(f'<path d="M78 {FL}V-46M86 {FL}V-46" stroke="{S}" stroke-width="3.5"></path><rect x="100" y="141" width="34" height="11" rx="3" fill="{PAD}" stroke="{B}" stroke-width="2"></rect>')])
    if n=='cruncpolea':
        ln=mx(14,74,t);r=math.radians(ln);hp=(82,112)
        return lat2(F,hp,ln,lambda sh:(sh[0]+math.sin(r)*13+math.cos(r)*13,sh[1]-math.cos(r)*13+math.sin(r)*13),(52,141),(1,1),(1,.6),cab=ln*.9,fa=70,eq=[cable((150,-70))],pre=[fijo(f'<path d="M150 {FL}V-60" stroke="{S}" stroke-width="6"></path><rect x="142" y="96" width="16" height="50" rx="3" fill="{PAD}" stroke="{B}" stroke-width="2"></rect>')])
    if n=='cinta':
        sl=lambda x:147-(x-40)*.2
        a=lp((124,0),(72,0),t)[0];b=lp((72,0),(124,0),t)[0];al=4*math.sin(math.pi*t)
        return lat2(F,(96,61+al*.3),5,lambda sh:(sh[0]+mx(-14,22,t),sh[1]+mx(40,30,t)),(a,sl(a)-8),(-1,.4),(1,-.1),cab=2,fa=mx(-16,14,t),off=(3,-1),foot2=(b,sl(b)-9-al*2.5),fa2=mx(20,-18,t),hand2=(96+mx(24,-12,t),61-41+mx(30,40,t)),
          pre=[fijo(f'<path d="M160 {sl(160)+4:.0f}L148 40L132 36" stroke="{S}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"></path><rect x="130" y="24" width="30" height="16" rx="5" fill="{PAD}" stroke="{B}" stroke-width="2"></rect><path d="M30 {sl(30)+6:.0f}L164 {sl(164)+6:.0f}" stroke="{B}" stroke-width="15" stroke-linecap="round"></path><path d="M30 {sl(30)+6:.0f}L164 {sl(164)+6:.0f}" stroke="{PAD}" stroke-width="11" stroke-linecap="round"></path><path d="M32 {sl(32)+2:.0f}L162 {sl(162)+2:.0f}" stroke="{PADL}" stroke-width="2"></path>')])
    if n=='trisobre':
        g=math.radians(mx(150,285,t));e=(106,6);h=(e[0]+FA*math.cos(g),e[1]+FA*math.sin(g))
        return lat2(F,(92,72.5),8,h,(94,143),(1,-.4),cab=8,eq=[cable((28,190))],pre=[fijo(f'<path d="M28 {FL}V20" stroke="{S}" stroke-width="6"></path>')])
    if n=='predicador':
        e=(104,82);g=math.radians(mx(38,-72,t));h=(e[0]+FA*math.cos(g),e[1]+FA*math.sin(g))
        return lat2(F,(72,106),16,h,(112,143),(.6,1),(1,-1),cab=14,eq=[enm(disco(12))],pre=[fijo(banco(46,119,44)+f'<path d="M112 {FL}V96" stroke="{S}" stroke-width="7"></path><path d="M92 82L118 104" stroke="{B}" stroke-width="15" stroke-linecap="round"></path><path d="M92 82L118 104" stroke="{PAD}" stroke-width="11" stroke-linecap="round"></path><path d="M94 80L119 101" stroke="{PADL}" stroke-width="2" stroke-linecap="round"></path>')])
    if n=='bulgara': return lat2(F,lp((96,73),(86,100),t),mx(4,12,t),colg,(112,143),(-1,0),(1,-.4),cab=4,eq=[enm(disco(11))],foot2=(40,110),fa2=80,kpf2=(1,1),pre=[fijo(banco(14,117,48))])
    if n=='piernascolg':
        g=math.radians(mx(88,2,t));hp=(84+mx(0,-6,t),62);ln=mx(0,-8,t)
        return lat2(F,hp,ln,(86,-28),(hp[0]+71*math.cos(g),hp[1]+71*math.sin(g)),(1,-.2),(.3,-1),cab=0,fa=mx(20,-40,t),eq=[fijo(f'<circle cx="86" cy="-30" r="5" fill="{ME}" stroke="{B}" stroke-width="2"></circle>')],pre=[fijo(f'<path d="M40 {FL}V-30H90" stroke="{S}" stroke-width="6" fill="none" stroke-linejoin="round"></path>')])
    if n in('aperturas','latpolea'):
        y=-20;S0=(133*1.0,y+11);o=[]
        tower=f'<path d="M188 {FL}V-78" stroke="{S}" stroke-width="6"></path><rect x="180" y="84" width="16" height="50" rx="3" fill="{PAD}" stroke="{B}" stroke-width="2"></rect>'
        for m in(0,1): o+=[(tower,0,0,0,m)] if n=='aperturas' or m==0 else []
        for m in(0,1): o+=[(ZF,113,FL-14,0,m),(pfr(F),100,FL-104,0,m)]
        if n=='aperturas':
            hd=lp((180,-22),(106,34),t);a,pu,e=brz(F,S0,hd,(.7,1));L_=(f'<path d="M0 0H200" stroke="{S}" stroke-width="2.5"></path>',pu[1],pu[2],ang((pu[1],pu[2]),(188,-74)))
            o+=[(*L_,0),(*L_,1)] if 0 else []
            o+=[frente(F,y),(CUE,100,y-3,0),(cara_f(),100,y-6,0)]
            for m in(0,1): o+=[(*L_,m)]+[(*p_,m) for p_ in a+[pu]]
            return o
        g=math.radians(mx(84,2,t));hd=(133+51*math.cos(g),y+11+51*math.sin(g));a,pu,e=brz(F,S0,hd,(.3,1));b,pb,_=brz(F,S0,(140,y+61),(1,.3))
        o+=[(f'<path d="M0 0H240" stroke="{S}" stroke-width="2.5"></path>',pu[1],pu[2],ang((pu[1],pu[2]),(12,146)),0)]
        o+=[frente(F,y),(CUE,100,y-3,0),(cara_f(),100,y-6,0)]
        return [(f'<path d="M188 {FL}V-78" stroke="{S}" stroke-width="6"></path><rect x="180" y="84" width="16" height="50" rx="3" fill="{PAD}" stroke="{B}" stroke-width="2"></rect>',0,0,0,1)]+o[1:]+[(*p_,1) for p_ in b+[pb]]+[(*p_,0) for p_ in a+[pu]]
    if n=='sentadilla':
        hp=lp((96,71.8),(70,110),t);ln=mx(3,36,t);r=math.radians(ln)
        bar=lambda sh:(sh[0]-math.cos(r)*11+math.sin(r)*4,sh[1]-math.sin(r)*11-math.cos(r)*4)
        return lat2(F,hp,ln,lambda sh:(bar(sh)[0]+9,bar(sh)[1]+4),FT,(.2,1),(1,-.3),cab=ln*.35,eq=[lambda sh,pu,e:(disco(19),*bar(sh),0)])
    if n in('muerto','rumano'):
        ru=n=='rumano';a,b=((72,92),62) if not ru else ((74,80),72)
        hp=lp(a,(94,71.8),t);ln=mx(b,2,t)
        return lat2(F,hp,ln,(mx(104,103,t),mx(123 if not ru else 110,82,t)),FT,(-1,0),(1,-.1),cab=ln*.55,eq=[enm(disco(21),0,3)])
    if n=='remo': return lat2(F,(72,84),58,lp((110,116),(90,88),t),FT,(-.6,-1),(1,-.2),cab=28,eq=[enm(disco(17))])
    if n=='remopolea':
        ln=mx(16,-6,t);return lat2(F,(64,118),ln,lp((126,98),(82,92),t),(128,136),(-.4,1),(.2,-1),cab=0,fa=-70,eq=[cable((230,98))],pre=[fijo(banco(40,130,54)+f'<path d="M142 110V{FL}" stroke="{S}" stroke-width="6"></path>')])
    if n in('curl','martillo'):
        e=(93,60);g=math.radians(mx(75,-42,t));h=(e[0]+FA*math.cos(g),e[1]+FA*math.sin(g))
        return lat2(F,P0,1,h,FT,(-1,.6),eq=[enm(disco(13),2,-1) if n=='curl' else enmr(MAN)])
    if n=='militar': return lat2(F,P0,mx(-3,1,t),lp((113,26),(99,-17),t),FT,(1,.7),cab=-4,eq=[enm(disco(15))])
    if n=='banca': return lat2(F,(124,100),-90,lp((90,76),(82,47),t),(152,143),(1,1),(.6,-1),cab=-90,hom=5,eq=[enm(disco(18))],pre=[fijo(banco(28,116,110))])
    if n=='inclinado': return lat2(F,(108,116),-48,lp((98,78),(96,40),t),(146,143),(.4,1),(.6,-1),cab=-40,hom=6,eq=[enm(disco(11))],pre=[fijo(f'<g stroke="{B}" stroke-width="2"><path d="M96 134V{FL}M64 100L54 {FL}" stroke="{S}" stroke-width="7"></path><rect x="-8" y="-5" width="88" height="11" rx="5" fill="{PAD}" transform="translate(102 130) rotate(-138)"></rect><path d="M-2 2.6H74" stroke="{PADL}" stroke-width="2.2" stroke-linecap="round" transform="translate(102 130) rotate(-138)"></path><rect x="88" y="126" width="38" height="10" rx="5" fill="{PAD}"></rect></g>')])
    if n=='flexiones':
        sy=mx(127,97,t);an=(30,139);dy=an[1]-sy;L=TH+SN+TO-4-.5;dx=math.sqrt(L*L-dy*dy);sh=(an[0]+dx,sy);hp=lp(an,sh,(TH+SN-.5)/L)
        ln=90+math.degrees(math.atan2(sy-an[1],dx)); 
        return lat2(F,hp,ln,(142,146),an,(-1,-1),(0,1),cab=ln-28,fa=68,off=(4,-1))
    if n=='fondos':
        hp=lp((104,112),(94,80),t);ln=mx(24,4,t)
        return lat2(F,hp,ln,(104,88),(hp[0]-34,hp[1]+42),(-1,-.2),(1,.3),cab=ln*.3,fa=50,pre=[fijo(f'<path d="M70 94H150M140 94V{FL}" stroke="{S}" stroke-width="5" stroke-linecap="round"></path>')],eq=[fijo(f'<path d="M62 96H142M74 96V{FL}" stroke="{ME}" stroke-width="6" stroke-linecap="round"></path>')])
    if n=='triceps':
        e=(99,59);g=math.radians(mx(-38,68,t));h=(e[0]+FA*math.cos(g),e[1]+FA*math.sin(g))
        return lat2(F,(92,75),8,h,(94,143),(-1,.3),cab=4,eq=[cable((150,-70)),enmr(f'<rect x="-9" y="-3" width="18" height="6" rx="3" fill="{ME}" stroke="{B}" stroke-width="2"></rect>')])
    if n=='zancada': return lat2(F,lp((94,74),(92,102),t),2,colg,(124,143),(-1,0),(1,-.5),eq=[enm(disco(11))],foot2=(58,136),fa2=48,kpf2=(1,.6))
    if n=='hipthrust':
        sh=(62,98);hp=lp((98,124),(102.5,101),t);ln=math.degrees(math.atan2(sh[0]-hp[0],hp[1]-sh[1]))
        return lat2(F,hp,ln,(hp[0]-3,hp[1]-17),(142,143),(0,1),(.2,-1),cab=mx(-40,-70,t),eq=[lambda s_,pu,e:(disco(18),hp[0]+3,hp[1]-19,0)],pre=[fijo(banco(30,108,42))])
    if n=='gemelos': return lat2(F,(96,mx(71.8,61,t)),1,colg,(96,mx(143,132,t)),(-1,0),fa=mx(0,32,t),eq=[enm(disco(11))])
    if n=='cuadriceps':
        hp=(74,98);k=(110,100);g=math.radians(mx(96,8,t))
        return lat2(F,hp,-10,(72,108),(k[0]+SN*math.cos(g),k[1]+SN*math.sin(g)),(-1,0),(1,-.15 if t<.5 else -1),cab=0,fa=mx(0,-62,t),pre=[fijo(f'<path d="M60 112L50 60" stroke="{PAD}" stroke-width="11" stroke-linecap="round"></path>'+banco(52,113,60))],eq=[lambda sh,pu,e:(f'<circle r="6" fill="{EQ}" stroke="{B}" stroke-width="2"></circle>',k[0]+33*math.cos(g)+7*math.sin(g),k[1]+33*math.sin(g)-7*math.cos(g),0)])
    if n=='crunch':
        ln=mx(-88,-48,t);hp=(96,136);r=math.radians(ln);return lat2(F,hp,ln,lambda sh:(sh[0]+math.sin(r)*18+math.cos(r)*8,sh[1]-math.cos(r)*18+math.sin(r)*8),(140,143),(1,-1),(0,-1),cab=ln+mx(0,22,t))
    if n=='encogimientos': return lat2(F,P0,1,lambda sh:(sh[0]+4,sh[1]+50),FT,(-1,0),eq=[enm(disco(17))],sube=mx(0,-9,t))
    if n=='muneca':
        g=math.radians(mx(38,-38,t));return lat2(F,(74,100),28,(122,94),(112,143),(0,1),(1,-1),cab=18,pre=[fijo(banco(48,113,46))],eq=[lambda sh,pu,e:(disco(12),pu[1]+10*math.cos(g),pu[2]+10*math.sin(g),0)])
    if n=='plancha':
        u=mx(0,-2,t);return lat2(F,(88,121+u),78,(144,145),(22,139),(-.6,1),(0,1),cab=60,fa=68,off=(4,-1))
    if n=='femoral':
        k=(112,104);g=math.radians(mx(172,250,t));k=(54,106);hp=(90,104)
        return lat2(F,hp,90,(150,128),(k[0]+SN*math.cos(g),k[1]+SN*math.sin(g)),(0,1),(0,1),cab=70,fa=mx(70,150,t),pre=[fijo(banco(58,118,92))],eq=[lambda sh,pu,e:(disco(7),k[0]+33*math.cos(g)-9*math.sin(g),k[1]+33*math.sin(g)+9*math.cos(g),0)])
    if n=='patada':
        g=math.radians(mx(80,172,t));hp=(96,84);return lat2(F,hp,38,(150,92),(hp[0]+70*math.cos(g),hp[1]+70*math.sin(g)) if 0 else (96,143),(.3,1),(1,-.2),cab=10,foot2=(hp[0]+70*math.cos(g)-2,hp[1]+66*math.sin(g)),fa2=mx(0,80,t),kpf2=(.4,1),pre=[fijo(f'<path d="M156 92V{FL}M148 92H166" stroke="{S}" stroke-width="6" stroke-linecap="round"></path>')])
    if n in('dominadas','jalon','laterales','pose'):
        if n=='dominadas': y=mx(20,-10,t);hd=(45,-33);pf=(1,.6)
        if n=='jalon': y=52;hd=(47,mx(4,40,t));pf=(1,.7)
        if n=='laterales': y=-20;g=math.radians(mx(78,2,t));hd=(33+51*math.cos(g),y+11+51*math.sin(g));pf=(.3,1)
        if n=='pose': y=-20;hd=(47+6*F.w,y-17-3*t);pf=(1,.55)
        fr_=n in('laterales','pose')
        sh=((33 if fr_ else 28)*(.6+.4*F.w),y+(11 if fr_ else 8));hd=(hd[0],hd[1]);o=[]
        if n=='dominadas': o=[fijo(f'<path d="M34 174V-33M166 174V-33" stroke="{S}" stroke-width="6"></path><path d="M30 -33H170" stroke="{ME}" stroke-width="7" stroke-linecap="round"></path>')]
        if n=='jalon': o=[(f'<path d="M100 -200V0" stroke="{S}" stroke-width="3"></path><path d="M40 8L50 0H150L160 8" stroke="{ME}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"></path>',0,hd[1],0)]
        # piernas
        hx=9;fy=dict(dominadas=(5,y+118,20),jalon=(22,142,0),laterales=(15,143,0),pose=0)[n]
        for m in(0,1):
            if n=='dominadas': L=[(ZC,111,y+152,4),(pfr(F,1),100,y+60,0)]
            elif n=='jalon': L=[(F.tibia(),124,112,92),(F.zapa(),123,143,0),(F.muslo(),106,104,18)]
            else: L=[(ZF,113,FL-14,0),(pfr(F),100,FL-104,0)]
            o+=[(*p_,m) for p_ in L]
        if n=='dominadas': o=o[:1]+[q for q in o[1:]]
        o+=[tras(F,y) if not fr_ else frente(F,y)]
        if fr_: o+=[(CUE,100,y-3,0),(cara_f(),100,y-6,0)]
        A_=[];a,pu,e=brz(F,(100+sh[0],sh[1]),(100+hd[0],hd[1]),pf)
        for m in(0,1):
            if n=='laterales': o+=[(MAN,pu[1],pu[2],pu[3]+90 if 0 else 0,m)]
            o+=[(*p_,m) for p_ in a+[pu]]
        if not fr_: o+=[(nuca(),100,y-3,0)]
        if n=='jalon': o+=[fijo(banco(70,112,60))]
        return o
VBX=dict(aperturas=(-8,-90,216,246),latpolea=(-8,-90,216,246),talones=(2,-54,190,212),unamano=(20,14,146,142),piernascolg=(20,-50,150,206),cinta=(16,-44,164,200),trisobre=(8,-52,188,208),cruncpolea=(20,-4,150,160),predicador=(16,6,146,150),hombrosent=(16,-14,160,170),bulgara=(0,-40,180,196),plancha=(6,50,192,112),femoral=(6,28,188,130),dominadas=(-12,-84,224,264),laterales=(-20,-88,240,244),pose=(10,-92,180,248),jalon=(-4,-52,208,208),banca=(14,10,172,146),flexiones=(8,36,186,120),crunch=(14,50,160,106),hipthrust=(14,36,172,120),inclinado=(22,-2,164,158))
def vbs(n): return ' '.join(map(str,VBX.get(n,(6,-52,188,208))))
DKR=['#464A63', '#2C5075', '#1B3C9E', '#075C99', '#2C1F9E', '#4D18A3', '#6D139C', '#7A55E0']
def piel(o,i):
    for a,b in [(SK,COL[i]),(HI,LI[i]),('#F3EDFF',LI[i]),('#D9CBFF',LI[i]),(SD,SH[i]),(DK,DKR[i])]: o=o.replace(a,b)
    return o
def svg_at(n,w,h,anim=True,p=1,vb=None,lab='',mus=1,hot=True,bg='none',sue=True,dur=1.25,**k):
    F=Fi(n,mus,hot);N=8 if anim else 1
    ts=[(1-math.cos(math.pi*i/N))/2 for i in range(N+1)] if anim else [p]
    fr=[pose(n,t,F) for t in ts];o=''
    for j in range(len(fr[0])):
        q=[f[j] for f in fr];m=len(q[0])>4 and q[0][4];A_=[q[0][3]]
        for z in q[1:]:
            a=z[3]
            while a-A_[-1]>180:a-=360
            while a-A_[-1]<-180:a+=360
            A_.append(a)
        tr=[f'translate({f1(z[1])}px,{f1(z[2])}px) rotate({f1(a)}deg)' for z,a in zip(q,A_)]
        at=tr[0].replace('px','').replace('deg','').replace(',',' ');sty=''
        if len(set(tr))>1:
            key=(tuple(tr));
            if key not in KF: KF[key]=f'k{len(KF)}'
            sty=f' style="animation: {KF[key]} {dur}s linear infinite alternate"'
        g=f'<g transform="{at}"{sty}>{q[0][0]}</g>'
        o+=f'<g transform="translate(200 0) scale(-1 1)">{g}</g>' if m else g
    if not hot: o=piel(o,CARA[0])
    su=f'<path d="M-20 {175 if n=="dominadas" else FL+1}H220" stroke="{S}" stroke-width="2.5"></path>' if sue else ''
    return f'<svg role="img" aria-label="{lab or "Muñeco haciendo el ejercicio"}" width="{w}" height="{h}" viewBox="{vb or vbs(n)}" style="display: block; flex: none; background: {bg}">{su}{o}</svg>'
def kfcss(html):
    import re
    u=set(re.findall(r'animation: (k\d+) ',html))
    return ''.join(f'@keyframes {v}{{'+''.join(f'{100*i/(len(k)-1):g}%{{transform:{t}}}' for i,t in enumerate(k))+'}' for k,v in KF.items() if v in u)
atleta=svg_at

# ---- mapa del cuerpo (mitad izquierda, se refleja)
SIL='M100 46L90 50Q88 60 74 64Q54 63 47 79Q42 93 41 107Q36 121 37 137Q30 151 29 181Q24 193 27 204Q32 211 38 202L42 183Q50 166 54 144Q60 128 64 108Q67 130 74 150Q65 166 63 184Q57 210 63 238Q66 252 70 262Q62 282 68 306Q73 320 75 331L67 341Q70 346 91 343L89 329Q96 304 94 284Q93 272 91 262Q98 238 99 208L100 200Z'
FF=dict(tra='M90 53Q86 62 72 66L90 70Q96 64 96 56Z',delL='M62 68Q51 70 47 83Q44 95 46 104Q52 101 55 97Q54 80 62 68Z',delA='M65 68Q73 69 75 70Q66 78 64 88Q62 93 58 96Q57 80 65 68Z',
pecA='M98 75Q84 67 75 71.5Q70 77 67.5 83Q82 82 98 91Z'.replace('71.5','71'),pecB='M67 86Q82 85 98 94V101Q95 107 86 107Q72 107 65 93Z',
bic='M62 96Q50 101 45 108Q39 122 41 136Q52 141 56 128Q62 112 62 96Z',ant='M41 141Q33 152 32 181L40 183Q50 164 52 145Q47 139 41 141Z',
abd='M86 111Q94 110 98 107V122H86Z|M86 125H98V138H86Z|M86 141H98V154H86Z|M86 157H98V187Q90 178 86 166Z|M67 108Q74 112 83 111L83 160Q77 156 74 148Q69 128 67 108Z',
qua='M69 186Q60 210 66 236Q69 247 74 251Q79 236 77 214Q76 198 69 186Z|M73 184Q80 200 81 220Q82 238 80 249Q86 244 88 230Q91 212 87 198Q82 188 73 184Z|M92 214Q91 232 85 245Q83 256 88 257Q94 251 95 238Q96 226 92 214Z|M89 196Q94 204 96.5 214L98 202Z'.replace('96.5','96'),
rod='M75 255Q80 251 86 259Q85 267 80 268Q75 265 75 255Z',gem='M70 272Q63 288 69 306Q73 317 76 322Q77 296 74 274Z|M88 270Q95 284 91 302Q88 314 85 322Q88 296 85 274Z',tib='M77 273Q81 292 79 322L82 326Q85 300 82 273Z')
FT_=dict(tra='M98 53L91 53Q87 63 72 67Q80 76 86 92Q92 108 98 126Z',lat='M71 73Q65 82 65 92L84 98Q82 84 71 73Z|M65 96L86 102Q91 118 97 131L96 152Q82 146 76 136Q68 118 65 96Z',lum='M97 156V177Q90 172 83 170Q78 160 77 143Q86 154 97 156Z',
delL='M62 68Q51 70 47 83Q44 93 45 102Q50 97 53 88Q55 77 62 68Z',delP='M65 68L70 69Q66 78 63 87Q60 93 48 102Q55 90 57 80Q60 72 65 68Z',
tri='M47 106Q39 117 40 130Q42 137 46 137Q50 126 52 103Z|M55 101Q62 95 62 104Q59 120 54 134Q51 139 49 137Q52 122 55 101Z',ant='M41 141Q33 152 32 181L40 183Q50 164 52 145Q47 139 41 141Z',
glu='M98 181Q84 170 72 180Q62 196 69 207Q86 215 98 204Z',ham='M68 211Q63 232 70 254Q76 262 79 250Q82 230 81 216Q75 215 68 211Z|M85 216Q92 214 97 210Q98 232 92 255Q87 262 84 250Q82 230 85 216Z',gem='M75 266Q62 284 69 304Q75 313 79.5 306Q81 286 75 266Z'.replace('79.5','79')+'|M86 266Q96 282 93 302Q88 311 83 305Q81 286 86 266Z')
GRU=dict(tra='Espalda',lat='Espalda',lum='Espalda',delA='Hombro',delL='Hombro',delP='Hombro',pecA='Pecho',pecB='Pecho',bic='Brazo',tri='Brazo',ant='Brazo',abd='Abdomen',glu='Glúteo',qua='Pierna',ham='Pierna',gem='Pierna')
MF,MT=FF,FT_
def cuerpo(m,f,sw_=1.8,stk=None,ci=None):
    ci=CARA[0] if ci is None else ci
    bd=stk or B;sil=f.get('sil','#463C96' if not stk else '#1E1C3C')
    h=f'<path d="{SIL}" fill="{sil}" stroke="{bd}" stroke-width="{sw_*1.3:.1f}"></path>'+''.join(f'<path d="{d}" fill="{f.get(k,f.get(GRU.get(k),"#6A5FC0" if not stk else H))}"></path>' for k,v in m.items() for d in v.split('|'))
    hd=(f'<path d="M89 38V50Q88 58 79 62.500Q90 67 100 67Q110 67 121 62.500Q112 58 111 50V38Z" fill="{SH[ci]}" stroke="{B}" stroke-width="1.6" stroke-linejoin="round"></path><g transform="translate(69 -5) scale(.62)">{piel(solo_cara(ci),ci)}</g>'.replace('62.500','62.5') if m is MF else f'<g transform="translate(100 51) scale(.92)">{piel(nuca_(ci),ci)}</g>')
    if stk: hd=f'<path d="M85 44L88 50L112 50L115 44L119 24Q117 8 100 8Q83 8 81 24Z" fill="{sil}"></path>' if m is MF else f'<path d="M85 44L88 50L112 50L115 44L119 24Q117 8 100 8Q83 8 81 24Z" fill="{sil}"></path>'
    return f'<g stroke="{bd}" stroke-width="{sw_}" stroke-linejoin="round">{h}<g transform="translate(200 0) scale(-1 1)">{h}</g></g>'+(f'<g stroke="{bd}" stroke-width="{sw_}">{hd}</g>' if stk else hd)

def nuca_(i):
    a=CARA[0];CARA[0]=i;o=nuca();CARA[0]=a;return o
def mapa(n,det=False):
    "colores del mapa para un ejercicio"
    a,b=MUS[n];return {k:HOT for k in a.split()}|{k:HOT2 for k in b.split() if k not in a.split()}
