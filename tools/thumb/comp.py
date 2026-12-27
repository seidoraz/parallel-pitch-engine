import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1920,1080
def load(n): 
    a=cv2.imread(f'/tmp/th/p_{n}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
    if a.shape[2]==3: a=np.dstack([a,np.full(a.shape[:2],255,np.float32)])
    a[...,:3]=a[...,2::-1].copy(); return a  # rgb,a straight
def over(d,s,k=1.0):
    a=s[...,3:4]/255*k; d[...,:3]=d[...,:3]*(1-a)+s[...,:3]*a; return d
def shift(s,dx=0,dy=0,sc=1.0,rot=0,c=(960,540),flip=False):
    M=cv2.getRotationMatrix2D(c,rot,sc); M[0,2]+=dx; M[1,2]+=dy
    p=s.copy(); p[...,:3]*=p[...,3:4]/255
    if flip: p=p[:,::-1]
    p=cv2.warpAffine(p,M,(W,H),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC)
    a=np.clip(p[...,3:4],0,255); p[...,:3]=np.where(a>0.5,p[...,:3]/np.maximum(a,.5)*255,0); p[...,3:4]=a; return np.clip(p,0,255)
def stroke(s,w,col,blur=0):
    a=s[...,3]; k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*w+1,2*w+1)); d=cv2.dilate(a,k)
    if blur: d=cv2.GaussianBlur(d,(0,0),blur)
    o=np.zeros_like(s); o[...,:3]=col; o[...,3]=d; return o
def radial(cx,cy,r,cin,cout,p=1.0,ry=None):
    y,x=np.mgrid[0:H,0:W].astype(np.float32); t=np.clip(np.sqrt(((x-cx)/r)**2+((y-cy)/(ry or r))**2),0,1)**p
    return np.dstack([np.array(cin,np.float32)[i]*(1-t)+np.array(cout,np.float32)[i]*t for i in range(3)])
def glow(d,cx,cy,r,col,k=1.0,p=2.0):
    y,x=np.mgrid[0:H,0:W].astype(np.float32); t=np.clip(1-np.sqrt((x-cx)**2+(y-cy)**2)/r,0,1)**p*k
    d[...,:3]=255-(255-d[...,:3])*(1-t[...,None]*np.array(col,np.float32)/255); return d
def rays(d,cx,cy,n,col,k,rot=0,r=1600,w=.5):
    y,x=np.mgrid[0:H,0:W].astype(np.float32); th=np.arctan2(y-cy,x-cx)+rot; m=((th*n/(2*np.pi))%1<w).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.2)
    f=np.clip(1-np.hypot(x-cx,y-cy)/r,0,1); t=(m*f*k)[...,None]; d[...,:3]=d[...,:3]*(1-t)+np.array(col,np.float32)*t; return d
F='/tmp/th/lilita.ttf'
def text(t,x,y,size,fill,sw,scol=(20,14,16),rot=0,font=F,out=None,osw=0,shadow=14,grad=None):
    f=ImageFont.truetype(font,size); im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); dr=ImageDraw.Draw(im); p=(W,H)
    if shadow: dr.text((W,H+shadow),t,font=f,anchor='mm',fill=(0,0,0,150),stroke_width=sw+osw,stroke_fill=(0,0,0,150))
    if osw: dr.text(p,t,font=f,anchor='mm',fill=out,stroke_width=sw+osw,stroke_fill=out)
    dr.text(p,t,font=f,anchor='mm',fill=scol,stroke_width=sw,stroke_fill=scol)
    if grad:
        m=Image.new('L',im.size,0); ImageDraw.Draw(m).text(p,t,font=f,anchor='mm',fill=255); g=np.zeros((H*2,W*2,3),np.uint8); yy=np.clip((np.arange(H*2)-(H-size*.38))/(size*.76),0,1)[:,None]
        for i in range(3): g[...,i]=(grad[0][i]*(1-yy)+grad[1][i]*yy).astype(np.uint8)
        im.paste(Image.fromarray(g),(0,0),m)
    else: dr.text(p,t,font=f,anchor='mm',fill=fill)
    im=im.rotate(rot,resample=Image.BICUBIC,center=p); im=im.crop((W-x,H-y,2*W-x,2*H-y)); return np.array(im).astype(np.float32)
rng=np.random.default_rng(4)
def noise(sc,seed=1):
    r=np.random.default_rng(seed); n=cv2.resize(r.random((H//sc+2,W//sc+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); return n
def dust(s,field,dirx,diry=-.35,tile=20,reach=420,seed=3,ember=None):
    """field: HxW, 0 = solid, 1 = fully gone. returns the layer broken into flying squares"""
    r=np.random.default_rng(seed); out=np.zeros_like(s); solid=s.copy()
    items=[]
    for y in range(0,H,tile):
        for x in range(0,W,tile):
            b=s[y:y+tile,x:x+tile]
            if b[...,3].mean()<20: continue
            f=field[min(H-1,y+tile//2),min(W-1,x+tile//2)]+r.normal(0,.09)
            if f<=.12: continue
            solid[y:y+tile,x:x+tile,3]=0
            if r.random()<.12+.35*max(0,f-.5): continue
            g=min(1,max(0,f)); items.append((g,x,y,b))
    out=solid
    for g,x,y,b in items:
        d=reach*g**1.7*(.5+r.random()); dx=dirx*d+r.normal(0,26)*g; dy=diry*d+r.normal(0,70)*g
        z=max(.22,(1-.75*g)*(.75+.5*r.random())); n=max(4,int(tile*z)); p=cv2.resize(b,(n,n),interpolation=cv2.INTER_AREA)
        col=p[...,:3].reshape(-1,3).mean(0)
        if ember is not None and g>.3: col=col*(1-g*.6)+np.array(ember)*(g*.6)
        X,Y=int(x+dx),int(y+dy)
        if X<0 or Y<0 or X+n>=W or Y+n>=H: continue
        a=r.random()*90; box=cv2.boxPoints(((X+n/2,Y+n/2),(n,n),a)).astype(np.int32)
        if g<.25: out[Y:Y+n,X:X+n]=np.where(p[...,3:4]>30,p,out[Y:Y+n,X:X+n])
        else: cv2.fillPoly(out,[box],(float(col[0]),float(col[1]),float(col[2]),255.),lineType=cv2.LINE_AA)
    return np.clip(out,0,255)
def vignette(d,k=.45,p=2.2):
    y,x=np.mgrid[0:H,0:W].astype(np.float32); t=np.clip(np.hypot((x-W/2)/(W*.62),(y-H/2)/(H*.72)),0,1.3)**p; d[...,:3]*=(1-k*np.clip(t,0,1))[...,None]; return d
def checker(s,sz=34,a=(255,255,255),b=(196,200,206)):
    y,x=np.mgrid[0:H,0:W]; m=(((x//sz)+(y//sz))%2)[...,None]; o=s.copy(); o[...,:3]=np.where(m==0,np.array(a,np.float32),np.array(b,np.float32)); return o
def eraser(cx,cy,sc,rot):
    """pink rubber in a paper sleeve, worn at the working end"""
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); K=(24,15,20,255)
    def P(x0,y0,x1,y1,r,fill,w=0): d.rounded_rectangle([960+x0,540+y0,960+x1,540+y1],r,fill=fill,outline=K if w else None,width=w)
    P(-300,-105,260,105,46,(255,120,150,255),18); P(-278,-84,100,-40,20,(255,176,196,255)); 
    P(-60,-122,300,122,18,(43,108,222,255),18); d.rectangle([960-42,540-30,960+282,540+30],fill=(255,255,255,255)); d.rectangle([960-42,540-104,960+282,540-74],fill=(96,158,255,255))
    d.polygon([(960-292,540+60),(960-240,540+96),(960-291,540+96)],fill=(0,0,0,0))
    s=np.array(im).astype(np.float32); return shift(s,cx-960,cy-540,sc,rot)
def save(d,n):
    im=Image.fromarray(np.clip(d[...,:3],0,255).astype(np.uint8)); im=im.filter(ImageFilter.UnsharpMask(1.2,60,2)); im.save(f'/tmp/th/{n}.jpg',quality=93); return im
