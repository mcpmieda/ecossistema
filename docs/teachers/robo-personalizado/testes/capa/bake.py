# python3 bake.py sim.npy : from the cloth at rest to wardrobe/cape-fall.ts
import sys, numpy as np, base64, numba as nb
from scipy.ndimage import gaussian_filter, map_coordinates
K=np.load(sys.argv[1]).astype(float); U,V,_=K.shape; A,D=49,25; STEP=.0005
S=np.stack([gaussian_filter(K[...,k],[.9,.7],mode='nearest') for k in range(3)],-1); S[0]=K[0]; S[-1]=K[-1]
gi,gj=np.meshgrid(np.linspace(0,U-1,A),np.linspace(0,V-1,D),indexing='ij')
P=np.stack([map_coordinates(S[...,k],[gi,gj],order=3,mode='nearest') for k in range(3)],-1).transpose(1,0,2)  # rows from the neck to the hem
q=np.round(P/STEP).astype(int); first=q[0].reshape(-1).astype('<i2'); d=np.diff(q,axis=0); print('largest step',np.abs(d).max()); assert np.abs(d).max()<128
fall=base64.b64encode(first.tobytes()+d.reshape(-1).astype(np.int8).tobytes()).decode()
P=q*STEP; T=[]
for j in range(D-1):
    for i in range(A-1): a,b,c,e=j*A+i,j*A+i+1,(j+1)*A+i,(j+1)*A+i+1; T+=[[a,b,c],[b,e,c]]
X=P.reshape(-1,3); T=np.array(T); tri=X[T]
du=np.gradient(P,axis=1); dv=np.gradient(P,axis=0); N=np.cross(du,dv); N/=np.linalg.norm(N,axis=-1,keepdims=True)
back=N[D//2,A//2]; print('normal behind',back.round(2)); s=1 if back[2]<0 else -1
def box(c,h): return np.r_[c,h]
B=np.array([box([0,.207,0],[.171,.201,.111]),box([0,.60,0],[.14,.106,.107]),box([0,-.002,0],[.15,.012,.095]),box([.088,-.18,0],[.03,.19,.03]),box([-.088,-.18,0],[.03,.19,.03]),box([.088,-.33,.01],[.06,.06,.09]),box([-.088,-.33,.01],[.06,.06,.09]),box([.185,.342,0],[.02,.055,.055]),box([-.185,.342,0],[.02,.055,.055])])
@nb.njit(parallel=True)
def ao(p,n,tri,B,dirs,own):
    out=np.zeros(len(p))
    for a in nb.prange(len(p)):
        nn=n[a]; t=np.zeros(3); t[0 if abs(nn[0])<.8 else 1]=1.; u=np.cross(t,nn); u/=np.sqrt((u*u).sum()); v=np.cross(nn,u); o=p[a]+nn*.004; hit=0.
        for k in range(len(dirs)):
            d=u*dirs[k,0]+v*dirs[k,1]+nn*dirs[k,2]; far=.55
            for b in range(len(B)):
                lo=-1e9; hi=1e9
                for e in range(3):
                    if abs(d[e])<1e-9:
                        if abs(o[e]-B[b,e])>B[b,3+e]: lo=1e9
                        continue
                    x=(B[b,e]-B[b,3+e]-o[e])/d[e]; y=(B[b,e]+B[b,3+e]-o[e])/d[e]
                    if x>y: x,y=y,x
                    lo=max(lo,x); hi=min(hi,y)
                if lo<=hi and hi>0: far=min(far,max(lo,0.))
            for q in range(len(tri)):
                e1=tri[q,1]-tri[q,0]; e2=tri[q,2]-tri[q,0]; h=np.cross(d,e2); det=(e1*h).sum()
                if abs(det)<1e-12: continue
                s_=o-tri[q,0]; uu=(s_*h).sum()/det
                if uu<0 or uu>1: continue
                w=np.cross(s_,e1); vv=(d*w).sum()/det
                if vv<0 or uu+vv>1: continue
                l=(e2*w).sum()/det
                if l>.001: far=min(far,l)
            hit+=min(1.,far/.55)**.7
        out[a]=hit/len(dirs)
    return out
rng=np.random.default_rng(1); m=220; r=np.sqrt((np.arange(m)+.5)/m); f=np.arange(m)*2.399963; dirs=np.stack([r*np.cos(f),r*np.sin(f),np.sqrt(1-r*r)],1)
pp=P[::2,::2].reshape(-1,3); nn=N[::2,::2].reshape(-1,3)*s; sh=[]
for side in(1,-1):
    a=ao(pp,nn*side,tri,B,dirs,0).reshape((D+1)//2,(A+1)//2); a=gaussian_filter(a,.6,mode='nearest'); print('side',side,a.min().round(2),a.mean().round(2),a.max().round(2)); a=np.clip(a/np.percentile(a if side==1 else a,97),0,1)**(1. if side==1 else 1.45); sh.append(np.round(255*np.clip(.1+.9*a,0,1)).astype(np.uint8))
shade=base64.b64encode(np.concatenate([x.reshape(-1) for x in sh]).tobytes()).decode()
def lines(t): return " +\n  ".join("'"+t[i:i+116]+"'" for i in range(0,len(t),116))
open(sys.argv[2] if len(sys.argv)>2 else '../../para-o-portal/src/teachers/home/robot/wardrobe/cape-fall.ts','w').write(f"""/* Where the cloth of the cape came to rest, let fall on this robot (cape.ts reads it). Made by a program, and
 * not to be changed by hand: 49 points across by 25 down, each {STEP*1000:g} mm of precision. */
export const STEP = {STEP:g};
export const FALL =
  {lines(fall)};
/** The light that gets to it: behind it, and then inside. */
export const SHADE =
  {lines(shade)};
"""); print('bytes',len(fall)+len(shade), 'sign',s)
