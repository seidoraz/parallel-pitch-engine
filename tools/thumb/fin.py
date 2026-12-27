from comp import *
import numba
INK=np.array([20,14,16],np.float32)
def down(s,dy):
    o=np.empty_like(s); o[dy:]=s[:-dy]; o[:dy]=s[0:1]; return o
@numba.njit
def slivers(rgb,al,out,edge,thin):
    H,W=al.shape
    def_=0
    for axis in range(4):
        n=H if axis<2 else W; m=W if axis<2 else H
        for i in range(n):
            k=0
            # first solid pixel from this side
            for j0 in range(m):
                j=j0 if axis%2==0 else m-1-j0
                y,x=(i,j) if axis<2 else (j,i)
                if al[y,x]>128: k=1; break
            if not k: continue
            if (axis==2 and j0==0) or (axis==3) or (axis<2 and j0==0): continue
            # non-black run at the very edge followed by a black line = piece poking out of the contour
            run=0; q=j0
            lim=edge if axis==2 else edge//4
            while q<m and run<lim:
                j=q if axis%2==0 else m-1-q
                y,x=(i,j) if axis<2 else (j,i)
                if rgb[y,x,0]*.3+rgb[y,x,1]*.59+rgb[y,x,2]*.11<42: break
                run+=1; q+=1
            if run<lim and run>0:
                for r in range(run+1):
                    j=(j0+r) if axis%2==0 else m-1-(j0+r); y,x=(i,j) if axis<2 else (j,i); out[y,x]=1
            # black, thin pale line, black again
            p=q; cnt=0
            while p<m and p<q+34:
                j=p if axis%2==0 else m-1-p; y,x=(i,j) if axis<2 else (j,i)
                dark=rgb[y,x,0]*.3+rgb[y,x,1]*.59+rgb[y,x,2]*.11<48
                if not dark:
                    e=p
                    while e<m and e<p+thin:
                        j=e if axis%2==0 else m-1-e; yy,xx=(i,j) if axis<2 else (j,i)
                        if rgb[yy,xx,0]*.3+rgb[yy,xx,1]*.59+rgb[yy,xx,2]*.11<48: break
                        e+=1
                    if e<p+thin and e<m:
                        for r in range(p,e):
                            j=r if axis%2==0 else m-1-r; yy,xx=(i,j) if axis<2 else (j,i); out[yy,xx]=1
                        p=e; continue
                    break
                p+=1
def clean(s,edge=40,thin=5,ymax=1080):
    """one solid contour: fill pieces that poke out of the outline and the pale slivers inside it"""
    s=s.copy(); y=np.mgrid[0:H,0:W][0]; a8=np.pad((s[...,3]>128).astype(np.uint8),160,mode='edge')
    op=np.maximum(cv2.morphologyEx(a8,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(301,241))),cv2.morphologyEx(a8,cv2.MORPH_OPEN,np.ones((1,300),np.uint8)))
    G=lambda q:cv2.GaussianBlur(q.astype(np.float32),(0,0),12)[160:-160,160:-160]
    w=np.clip((160-y)/50,0,1); fld=G(op)*w+G(a8)*(1-w); na=np.where(y<235,np.clip((fld-.5)*16+.5,0,1),s[...,3]/255)
    # light chips cut off by the hairline
    g=s[...,:3]@np.array([.3,.59,.11],np.float32); n,l,st,_=cv2.connectedComponentsWithStats(((g>62)&(s[...,3]>128)).astype(np.uint8),connectivity=4)
    for i in range(1,n):
        if 60<st[i,4]<900 and st[i,1]+st[i,3]<285 and g[l==i].mean()>105: s[cv2.dilate((l==i).astype(np.uint8),np.ones((5,5),np.uint8))>0,:3]=INK
    new=(s[...,3]<200)&(na>.02)&(y<235); s[new,:3]=INK; s[...,3]=na*255
    o=np.zeros(s.shape[:2],np.uint8); slivers(s[...,:3],s[...,3],o,edge,thin); o[ymax:]=0; o=cv2.morphologyEx(o,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    a=(s[...,3]>128).astype(np.uint8); er=cv2.erode(np.pad(a,20,mode='edge'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)))[20:-20,20:-20]
    band=((a==1)&(er==0)).astype(np.uint8); band[ymax:]=0
    m=cv2.GaussianBlur(cv2.morphologyEx(np.maximum(o,band),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)[...,None]
    r=s.copy(); r[...,:3]=s[...,:3]*(1-m)+INK*m; return r
def flat(s):
    """the browser leaves hairline ticks on flat colour: take them out where nothing else is near"""
    g=s[...,:3]@np.array([.3,.59,.11],np.float32); q=np.stack([np.roll(s[...,:3],k,0) for k in range(-4,5)]); med=np.median(q,0); calm=(cv2.erode(g.astype(np.float32),np.ones((13,13),np.uint8))>70)&(np.abs(g-med@np.array([.3,.59,.11]))>1.2)&(np.abs(g-med@np.array([.3,.59,.11]))<30)
    m=cv2.GaussianBlur(cv2.dilate(calm.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.7)[...,None]; r=s.copy(); r[...,:3]=s[...,:3]*(1-m)+med*m; return r
def kitmask(o,red):
    h=cv2.cvtColor((o[...,:3]/255).astype(np.float32),cv2.COLOR_RGB2HSV); H_,S_,V_=h[...,0],h[...,1],h[...,2]; a=o[...,3]>10
    if red: m=(((H_>336)|(H_<4))&(S_>.6))|((H_>130)&(H_<175)&(S_>.3))
    else: m=((H_>185)&(H_<235)&(S_>.12)&(V_>.3))|((H_>35)&(H_<52)&(S_>.45)&(V_>.6))|((S_<.1)&(V_>.88))
    m=m&a; n,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8); keep=np.zeros_like(m)
    for i in range(1,n):
        if st[i,1]+st[i,3]>880 and st[i,4]>120 and st[i,1]>620: keep|=(l==i)
    return cv2.GaussianBlur(cv2.morphologyEx(keep.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),.8)[...,None]
def person(d,o,red,k=.85,out=16,clip=None):
    g=o[...,:3]@np.array([.3,.59,.11],np.float32); s=o.copy(); g=np.clip(((g-128)*1.15+128)*1.1,0,255)[...,None]*np.array([1,1,1.03]); s[...,:3]=s[...,:3]*(1-k)+g*k
    v=o[...,:3]; mu=v.mean(-1,keepdims=True); v=np.clip((v-mu)*1.2+mu*1.04,0,255); q=kitmask(o,red); s=flat(s); s[...,:3]=s[...,:3]*(1-q)+v*q; s=clean(s)
    st=stroke(s,out,(255,255,255)); sh=down(stroke(s,22,(0,0,0),20),12)
    if clip is not None:
        for z in (s,st): z[...,3]*=clip
        sh=down(stroke(s,22,(0,0,0),20),12)
    over(d,sh,.5); over(d,st); over(d,s)
def tog(d,cx,cy,on=False,sc=1.0):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); s2=2*sc; w,h=(330 if on else 340)*s2,150*s2; c=(W,H); col=(24,186,80,255) if on else (230,24,42,255)
    q.rounded_rectangle([c[0]-w/2,c[1]-h/2,c[0]+w/2,c[1]+h/2],h/2,fill=col); q.rounded_rectangle([c[0]-w/2+44*s2,c[1]-h/2+11*s2,c[0]+w/2-(120 if on else 44)*s2,c[1]-h/2+25*s2],7*s2,fill=tuple(min(255,int(v+70)) for v in col[:3])+(255,))
    r=(47 if on else 45)*s2; kx=c[0]+(w/2-(22 if on else 24)*s2-r)*(1 if on else -1); q.ellipse([kx-r+5*s2,c[1]-r+8*s2,kx+r+5*s2,c[1]+r+8*s2],fill=(0,0,0,80)); q.ellipse([kx-r,c[1]-r,kx+r,c[1]+r],fill=(255,255,255,255))
    f=ImageFont.truetype(F,int((118 if on else 114)*s2)); q.text((c[0]-(58*s2 if on else -56*s2),c[1]+4*s2),'ON' if on else 'OFF',font=f,anchor='mm',fill=(255,255,255,255))
    s=shift(np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32),cx-960,cy-540)
    over(d,down(stroke(s,18,(0,0,0),12),16),.45); over(d,stroke(s,24,(20,14,16))); over(d,stroke(s,12,(255,255,255))); over(d,s)
clipm=None
def fin(ron='r5',nums=True,k=.85,rdy=36,rs=1.06):
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    d=radial(960,520,1150,(48,124,244),(10,36,116),.95); rays(d,960,520,26,(255,255,255),.10,r=1700)
    c=radial(938,390,760,(255,240,128),(250,146,12),1.0); rays(c,938,390,22,(255,255,255),.36,r=1500)
    e0=lambda y:640+(y-540)*.075; e1=lambda y:1240-(y-540)*.075
    m=np.clip(x-e0(y)+.5,0,1)*np.clip(e1(y)-x+.5,0,1); d=d*(1-m[...,None])+c*m[...,None]
    band=lambda w:np.clip(np.clip(w+.5-np.abs(x-e0(y)),0,1)+np.clip(w+.5-np.abs(x-e1(y)),0,1),0,1)[...,None]
    d=d*(1-band(14))+INK*band(14); d=d*(1-band(7))+255*band(7)
    s=shift(load('sil_n'),-34,0); a=(s[...,3]>128).astype(np.uint8); a=np.pad(a,80,mode='edge'); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71))) if 0 else a
    b=a.copy(); b[80+860:]=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((1,75),np.uint8))[80+860:]; b=np.clip((cv2.GaussianBlur(b.astype(np.float32),(0,0),7)-.5)*9+.5,0,1)[80:-80,80:-80]; s[...,3]=b*255; s[...,:3]=np.array([11,13,22])
    over(d,stroke(s,26,(255,250,205),34),.95)
    person(d,shift(load('mF'),-76,4,1.05),False,k); person(d,shift(load(ron),-19,32,1.12),True,k,clip=clipm(x,y) if clipm else None)
    over(d,down(stroke(s,20,(0,0,0),16),10),.35); over(d,stroke(s,16,(255,255,255))); over(d,s); hi=s.copy(); hi[...,:3]=(38,46,84); hi[...,3]*=np.clip(1-(y-60)/620,0,1); over(d,hi,.55)
    over(d,text('?',939,348,520,(255,214,51),0,shadow=0))
    bx=d[1004:1056,462:524]; mk=((bx@np.array([.3,.59,.11]))<150).astype(np.uint8); d[1004:1056,462:524]=cv2.inpaint(np.clip(bx,0,255).astype(np.uint8),cv2.dilate(mk,np.ones((7,7),np.uint8)),5,cv2.INPAINT_TELEA)
    if nums:
        # printed on the shirt, not stuck on top of it
        over(d,text('10',147,950,118,(22,24,34),7,scol=(255,255,255),shadow=0,rot=5)); over(d,text('7',1694,899,150,(255,214,51),8,shadow=0,rot=-6))
    tog(d,456,888,False,1.08); tog(d,1396,888,False,1.08); tog(d,926,884,True,1.3); return d
if __name__=='__main__':
    import sys
    save(fin(),'z1')
