# The robot of the portal, standing with its arms down: where the cape falls round it (body.ts, moods.ts).
import numpy as np
N=1; CINTURA=.392
def M(R,p):
    m=np.eye(4); m[:3,:3]=R; m[:3,3]=p; return m
def cintura(f): return M(np.eye(3),[0,CINTURA,0])
def _b(l):
    a=np.array([.204,.342,0]); d=np.array([.05,-1,.22]); d/=np.linalg.norm(d); t=np.array([.262,-.01,.045]); return a,a+[.17*.62,-.17*.25,0],t-d*.17,t,d
def braco(f,l,s):
    a,b,c,t,_=_b(l); s=np.asarray(s)[:,None]; r=1-s; p=a*r**3+3*b*r*r*s+3*c*r*s*s+t*s**3; p[:,0]*=l; return p
def mao(f,l):
    *_,t,d=_b(l); y=d*[l,1,1]; x=np.cross(y,[0,0,1]); x/=np.linalg.norm(x); return M(np.stack([x,y,np.cross(x,y)],1),t*[l,1,1])
def perna(f,l,s): s=np.asarray(s)[:,None]; return np.array([l*.088,.39,0])*(1-s)+np.array([l*.088,.07,.0])*s
