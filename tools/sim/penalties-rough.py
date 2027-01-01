import numpy as np
rng=np.random.default_rng(7); G,Hh,R=7.32,2.44,.11
def shots(n):
    side=rng.choice([-1,0,1],n,p=[.43,.13,.44]); x=np.where(side==0,rng.normal(0,.55,n),side*rng.normal(2.55,.62,n)); z=np.abs(rng.normal(.55,.62,n)); v=rng.normal(23.5,2.6,n).clip(15,31)
    return side,x,z,11/v
def run(N,n=200000,k=.0,early=True):
    side,x,z,t=shots(n); on=(np.abs(x)<G/2-R)&(z<Hh-R)
    if N==1:
        g=rng.choice([-1,0,1],n,p=[.45,.10,.45]); c=g*1.55; move=.62+0*t; reach=.95+move*1.0
        lat=np.abs(x-c); d=np.hypot(lat/1.35,np.maximum(z-1.1,0)/1.05); p=np.clip(.86-.52*d,0,.9)*(d<1.15); miss=rng.random(n)>p*k
        return (on&miss).mean()
    pos=(np.arange(N)+.5)/N*G-G/2; w=G/N
    dx=np.abs(x[:,None]-pos[None]); i=dx.argmin(1); dist=dx[np.arange(n),i]
    react=rng.normal(.24,.04,n); mv=np.clip(t-react,0,None)*3.6; cap=w/2+.15
    lat=np.maximum(dist-.38-np.minimum(mv,cap),0); up=np.maximum(z-1.75-np.minimum(mv*.6,.55),0); d=np.hypot(lat,up)
    hand=np.clip(.93-.10*(t<.42)-.9*d-.16*(z<.25),0,.985); block=np.clip(1-(w-.5)/.9,0,1)
    p=np.maximum(hand,block*np.where(z<1.8,.995,.90)*(d<.4)); return (on&(rng.random(n)>p)).mean()
# calibrate one keeper to Opta 77 %
ks=np.linspace(.3,1.6,27); val=[run(1,60000,k) for k in ks]; k=ks[np.argmin(np.abs(np.array(val)-.77))]
print('k',round(k,2)); off=shots(200000); print('on target',round(((np.abs(off[1])<G/2-R)&(off[2]<Hh-R)).mean(),3))
for N in (1,2,3,4,5,6,7,8,9,10,12,15,24): print(N, f'{100*run(N,400000,k):.2f} %')
