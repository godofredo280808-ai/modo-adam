# 1RM de hombre en kg para 80 kg de peso corporal, en 5 niveles (5, 20, 50, 80 y 95 % de la gente). Fuente: strengthlevel.com. est=True: estimado
import json
RKN=['Sub 3','Sub 5','LTN','MTN','HTN','Chadlite','Chad','True Adam']
T={ # clave:(nombre, [B,N,I,A,E], salto de peso, sufijo)
'banca':('Press de banca',[49,70,96,127,160],2.5,''),'remoab':('Remo sentado abierto',[41,60,84,112,142],2.5,''),
'hombrosent':('Press de hombro sentado',[15,23,32,43,55],1,'c/u'),'jalon':('Jalón al pecho',[42,60,82,107,134],2.5,''),
'laterales':('Elevaciones laterales',[4,9,16,24,34],1,'c/u'),'curl':('Curl alterno',[7,13,21,31,42],1,'c/u'),
'triceps':('Tríceps en polea, barra',[17,34,57,86,119],2.5,''),'sentadilla':('Sentadilla',[66,95,131,173,219],2.5,''),
'rumano':('Peso muerto rumano',[55,84,120,164,211],2.5,''),'goblet':('Sentadilla goblet',[13,26,42,63,87],1,''),
'talones':('Talones en escalón, Smith',[39,72,119,177,243],2.5,''),'cruncpolea':('Crunch en polea',[23,41,65,95,128],2.5,''),
'inclinado':('Press inclinado',[19,27,38,50,64],1,'c/u'),'aperturas':('Aperturas en polea',[5,18,39,68,103],2.5,''),
'latpolea':('Lateral en polea',[1,7,18,36,58],1,''),'trisobre':('Tríceps sobre la cabeza',[12,24,41,62,86],2.5,''),
'tricuerda':('Tríceps con cuerda',[15,27,44,65,89],2.5,''),'unamano':('Remo a una mano',[17,27,42,59,78],1,''),
'remopolea':('Remo sentado cerrado',[41,60,84,112,142],2.5,''),'curlez':('Curl con barra EZ',[22,33,45,60,76],2.5,''),
'martillo':('Curl martillo',[9,15,23,32,43],1,'c/u'),'predicador':('Predicador a una mano',[8,13,20,29,38],1,''),
'bulgara':('Sentadilla búlgara',[10,18,30,44,60],1,'c/u'),'muerto':('Peso muerto',[80,113,154,202,254],2.5,''),
'militar':('Press militar',[29,44,62,84,107],2.5,'')}
EXPO=[1.33,1.14,1,.88,.8]
FIX=[56/49,75/70,98/96,124/127,151/160] # la media general mezcla pesos corporales; se corrige con la fila real de 80 kg en banca
P={ # peso corporal: repes de Sub 5 a Chadlite; lastre (parte de tu peso) y repes para Chad y True Adam
'dominadas':('Dominadas',[1,3,6,9,12],.25,.5,6),'fondosab':('Fondos',[1,5,10,15,20],.35,.7,8)}
Q={'piernascolg':('Piernas rectas colgando',[1,4,8,12,16,20,25]),'flexiones':('Flexiones',[1,8,16,26,38,50,65])}
def lim(k,bw):
    b,n,i,a,e=[v*c*(bw/80)**x for v,x,c in zip(T[k][1],EXPO,FIX)]
    return [b,n,(n+i)/2,i,(i+a)/2,a,e]
def niv(v,L):
    "L: 7 cortes. Devuelve (rango 0-7, nivel 0-2)"
    r=sum(v>=x-1e-9 for x in L);lo=L[r-1] if r else 0;hi=L[r] if r<7 else L[6]*1.15
    return r,max(0,min(2,int((v-lo)/(hi-lo)*3+1e-9)))
def rango(k,kg,reps,bw=77):
    if k in T: return niv(kg*(1+min(reps,15)/30),lim(k,bw))
    if k in P:
        _,R,p6,p7,rr=P[k];f=1+rr/30;v=(bw+kg)/bw*(1+min(reps,30)/30);L=[1+x/30 for x in R]+[(1+p6)*f,(1+p7)*f]
        r,n=niv(v,L)
        return (5,2) if kg<=0 and r>5 else (r,n)
    return niv(reps,Q[k][1])
txt=lambda x:f'{RKN[x[0]]} {["I","II","III"][x[1]]}'
def sube(k,reps,kg,bw=77):
    "peso para el siguiente nivel a esas repes"
    r0=rango(k,kg,reps,bw);w=kg
    while rango(k,w,reps,bw)<=r0: w+=T[k][2] if k in T else 1.25
    return w,rango(k,w,reps,bw)
es=lambda v:f'{v:g}'.replace('.',',')
if __name__=='__main__':
    for k,kg,r in [('dominadas',20,5),('dominadas',20,6),('dominadas',0,13),('dominadas',0,12),('unamano',38,10),('unamano',40,10),('unamano',42,10),('remopolea',70,12),('remopolea',75,12),('remoab',65,10),('remoab',70,10),('remoab',75,10),('curlez',35,10),('martillo',18,8),('martillo',20,8),('inclinado',28,10),('banca',70,8),('fondosab',0,20),('piernascolg',0,10)]: print(k,kg,r,txt(rango(k,kg,r)),es(sube(k,r,kg)[0]) if k in T else '')
    for k in T:
        L=lim(k,77);assert L==sorted(L)
    L=lim('banca',75);print([round(x) for x in L])
