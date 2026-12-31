# Tecido da capa: simulação própria (XPBD) em volta do corpo. Saída: cache/capa.npy (121 quadros x U x V x 3), eixos do robô.
import numpy as np, sys, os, numba as nb
import pose as P
GORDO=float(os.environ.get('GORDO','0'))
SAI=sys.argv[1]; U,V=int(os.environ.get('UU',141)),int(os.environ.get('VV',121)); L=.80; ANG=np.radians(float(os.environ.get('ANG',86))); ABRE=np.radians(33); W0=.36; SUB=24
u=np.linspace(-1,1,U); s=np.linspace(0,L,V); ds=s[1]; r_hem=.078+L*np.sin(ABRE); W1=2*ANG*r_hem
larg=W0+(W1-W0)*s/L; du=larg/(U-1)
ZC=.004
def anel():
    th=u*ANG; r=.080+.0065*np.sin(np.linspace(0,2*np.pi*13,U)); y=.4175+.022*np.clip(np.cos(th)*2.2,0,1)+.004*np.cos(np.linspace(0,2*np.pi*13,U))
    return np.stack([r*np.sin(th),y,ZC-r*np.cos(th)],1)
AN=anel()
def ini():
    m=P.cintura(int(os.environ.get('HOLD',0))); th=u*ANG; X=np.zeros((U,V,3))
    for j in range(V):
        # sai quase deitado por cima dos ombros e depois cai
        a=min(1,s[j]/.16); rr=.08+min(s[j],.16)*.93+max(0,s[j]-.16)*np.sin(ABRE*.8); yy=.4175+.012*np.sin(a*np.pi)-max(0,s[j]-.16)*np.cos(ABRE*.8)
        X[:,j]=np.stack([rr*np.sin(th),np.full(U,yy),ZC-rr*np.cos(th)],1)
    X[:,0]=AN; return X@m[:3,:3].T+m[:3,3]
# guia macia da beirada: a barra da capa desce por cima do ombro, passa por trás do braço e abre até embaixo
from scipy.interpolate import PchipInterpolator
G0=np.array([[.0775,.4175,.012],[.112,.4215,.026],[.150,.4205,.027],[.186,.412,.014],[.215,.386,-.012],[.250,.335,-.052],[.288,.255,-.082],[.345,.11,-.108],[.450,-.205,-.135]])
gs=np.r_[0,np.cumsum(np.linalg.norm(np.diff(G0,axis=0),axis=1))]; GA=np.stack([PchipInterpolator(gs,G0[:,k],extrapolate=True)(s*gs[-1]/L) for k in range(3)],1); print('guia',gs[-1])
GF=np.interp(s,[0,.03,.2,.35,L],[.0,.12,.08,.05,.022]); NV=max(2,round(U*.03))
C=[]
idx=lambda i,j:i*V+j
for i in range(U):
    for j in range(V):
        if j+1<V: C.append((idx(i,j),idx(i,j+1),ds,0))
        if i+1<U: C.append((idx(i,j),idx(i+1,j),du[j],0))
        if i+1<U and j+1<V:
            w=(du[j]+du[j+1])/2; d=np.hypot(w,ds); C.append((idx(i,j),idx(i+1,j+1),d,1)); C.append((idx(i+1,j),idx(i,j+1),d,1))
        for k,t in((max(2,round(3*U/141)),2),(max(3,round(8*U/141)),3)):
            if j+k<V: C.append((idx(i,j),idx(i,j+k),k*ds,t))
            if i+k<U: C.append((idx(i,j),idx(i+k,j),k*du[j],t))
C=np.array(C); rng=np.random.default_rng(3); bl=np.array_split(np.arange(len(C)),len(C)//64); C=C[np.concatenate([bl[i] for i in rng.permutation(len(bl))])]
A,B=C[:,0].astype(np.int64),C[:,1].astype(np.int64); D=C[:,2]; TT=C[:,3].astype(np.int64)
COMP=np.array([0,2e-6,float(os.environ.get('B1',2.5e-4)),float(os.environ.get('B2',1.2e-3))])  # estica, cisalha, dobra curta, dobra longa
@nb.njit(cache=False)
def caixa(p,c,h,r):
    q=np.abs(p-c)-h+r; k=0
    m=np.maximum(q,0.); n=np.sqrt((m*m).sum()); i=max(q[0],max(q[1],q[2])); d=n+min(i,0.)-r
    g=np.zeros(3)
    if n>1e-9: g[:]=m/n
    else: g[np.argmax(q)]=1.
    for a in range(3):
        if p[a]<c[a]: g[a]=-g[a]
    return d,g
@nb.njit(cache=False)
def disco(p,x0,x1,y,r,rr):  # cilindro deitado em x, quina arredondada
    c=(x0+x1)/2; h=abs(x1-x0)/2; ax=p[0]-c; ry=np.sqrt((p[1]-y)**2+p[2]**2)+1e-9
    q0=abs(ax)-h+rr; q1=ry-r+rr; m0=max(q0,0.); m1=max(q1,0.); n=np.sqrt(m0*m0+m1*m1); d=n+min(max(q0,q1),0.)-rr
    if n<1e-9: 
        g0,g1=(1.,0.) if q0>q1 else (0.,1.)
    else: g0,g1=m0/n,m1/n
    return d,np.array([g0*(1. if ax>0 else -1.),g1*(p[1]-y)/ry,g1*p[2]/ry])
ESP=float(os.environ.get('ESP','.0055'))
@nb.njit(cache=False)
def passo(X,Vv,A,B,D,T,comp,w,dt,m0,m1,pin,seg0,seg1,raio,arr,mu,vento,gi,gk,gp):
    n=len(X); X0=X.copy(); f=np.exp(-arr*dt)
    for i in range(n):
        if w[i]>0:
            Vv[i,1]-=9.81*dt; Vv[i]=vento+(Vv[i]-vento)*f; X[i]+=Vv[i]*dt
    for i in range(len(pin)): X[i*(n//len(pin))]=pin[i]
    ia=1/(dt*dt)
    for c in range(len(A)):
        a,b=A[c],B[c]; ws=w[a]+w[b]
        if ws==0: continue
        d=X[a]-X[b]; l=np.sqrt((d*d).sum())+1e-12; e=l-D[c]
        if T[c]>=2 and e>0: continue
        k=e/(ws+comp[T[c]]*ia*1e-0)/l
        X[a]-=w[a]*k*d; X[b]+=w[b]*k*d
    for z in range(len(gi)): X[gi[z]]+=gk[z]*(gp[z]-X[gi[z]])
    R=m1[:3,:3].copy(); t=m1[:3,3].copy(); Rt=R.T.copy(); R0=m0[:3,:3].copy(); t0=m0[:3,3].copy(); c1=np.array([0,.207,0.]); h1=np.array([.171+GORDO,.201+GORDO,.111+GORDO]); c2=np.array([0,-.002,0.]); h2=np.array([.15,.012,.095])
    for i in range(n):
        if w[i]==0: continue
        for it in range(2):
            p=Rt@(X[i]-t); best=1e9; g=np.zeros(3)
            for k in range(6):
                if k==0: d,gg=caixa(p,c1,h1,.042)
                elif k==1: d,gg=disco(p,.160,.192,.342,.058,.005)
                elif k==2: d,gg=disco(p,-.192,-.160,.342,.058,.005)
                elif k==3: d,gg=disco(p,.18,.207,.342,.036,.004)
                elif k==4: d,gg=disco(p,-.207,-.18,.342,.036,.004)
                else: d,gg=caixa(p,c2,h2,.01)
                if d<best: best=d; g=gg
            if best<ESP:
                q=p+g*(ESP-best); novo=R@q+t; ant=R0@q+t0; mv=novo-ant
                X[i]=novo; dx=X[i]-X0[i]-mv; N=R@g; dn=(dx*N).sum(); tg=dx-dn*N; X[i]-=tg*min(1.,mu)
        perto=abs(X[i,0])>.03 and X[i,2]>-.2
        for k in range(len(seg0)-1):
            if raio[k]<=0 or not perto: continue
            if abs(X[i,1]-seg1[k,1])>.12 or abs(X[i,0]-seg1[k,0])>.12: continue
            a=seg1[k]; b=seg1[k+1]; e=b-a; h=((X[i]-a)*e).sum()/((e*e).sum()+1e-12); h=min(1.,max(0.,h)); c=a+h*e; d=X[i]-c; l=np.sqrt((d*d).sum())+1e-9; rr=raio[k]+ESP
            if l<rr:
                X[i]+=d/l*(rr-l); mv=c-(seg0[k]+h*(seg0[k+1]-seg0[k])); dx=X[i]-X0[i]-mv; dn=(dx*d).sum()/l; X[i]-=(dx-dn*d/l)*min(1.,mu*.5)
        if X[i,1]<.006: X[i,1]=.006
    for i in range(n):
        if w[i]>0: Vv[i]=(X[i]-X0[i])/dt
def segs(f):
    m=P.cintura(f); S=[];r=[]
    for l in(-1,1): S.append(np.array([[l*.07,.424,-.030],[l*.13,.419,-.034],[l*.185,.396,-.040]])@m[:3,:3].T+m[:3,3]); r+=[.017,.017,-1]
    for l in(-1,1):
        q=P.braco(f,l,np.linspace(0,1,20)); S.append(q@m[:3,:3].T+m[:3,3]); r+=[.034]*19+[-1]
        h=m@P.mao(f,l); S.append(np.stack([(h@[0,y,0,1])[:3] for y in(0,.05)])); r+=[.038,-1]
        S.append(P.perna(f,l,np.linspace(0,1,8))); r+=[.038]*7+[-1]
    return np.concatenate(S),np.array(r)
import time; T0=time.time()
gi=[];gk=[];gp=[]
for q in range(NV):
    for j in range(1,V):
        k=GF[j]*(1-q/NV)**2
        for i,sg in((q,-1),(U-1-q,1)):
            p=GA[j].copy(); p[0]-=q*du[j]*.35; p[2]-=q*du[j]*.75; p[0]*=sg; gi.append(i*V+j); gk.append(k); gp.append(p)
gi=np.array(gi);gk=np.array(gk);gp=np.array(gp)
X=ini().reshape(-1,3); Vv=np.zeros_like(X); w=np.ones(len(X)); w[::V]=0
out=[]
HO=int(os.environ.get('HOLD',0)); PRE=int(os.environ.get('PRE',72)); CIC=int(os.environ.get('CIC',2))
def quadro(f0,f1,arr,mu):
    dt=1/24/SUB
    for k in range(SUB):
        fa=f0+(f1-f0)*k/SUB; fb=f0+(f1-f0)*(k+1)/SUB; ma,mb=P.cintura(fa),P.cintura(fb); sa,r=segs(fa); sb,_=segs(fb)
        passo(X,Vv,A,B,D,TT,COMP,w,dt,ma,mb,AN@mb[:3,:3].T+mb[:3,3],sa,sb,r,arr,mu,np.array([0,0,-.05]),gi,gk,gp@mb[:3,:3].T+mb[:3,3])
for k in range(PRE): quadro(HO,HO,6 if k<PRE*.6 else 2.5,.15)
tr=[X.reshape(U,V,3).copy()]
np.save(SAI,X.reshape(U,V,3)-np.array([0,P.CINTURA,0])); print(round(time.time()-T0),'s'); sys.exit()
for f in range(P.N*CIC):
    quadro(f,f+1,2.2,.25); tr.append(X.reshape(U,V,3).copy())
tr=np.array(tr)
if CIC>=2:
    o=tr[-P.N-1:].copy(); a=tr[-2*P.N-1:-P.N]
    for i,f in enumerate(range(P.N-14,P.N+1)): k=i/14; k=k*k*(3-2*k); o[f]=o[f]*(1-k)+a[f if f<P.N else -1]*k if f<P.N else o[0]
    tr=o
np.save(SAI,tr.astype(np.float32)); print(round(time.time()-T0),'s',tr.shape,np.abs(tr).max(),tr[0,:,-1].min(0),tr[0,:,-1].max(0))
