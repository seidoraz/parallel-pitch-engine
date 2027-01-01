from l4b import *
def ptag(d,cx,cy,w,h,t,size,rot,anchor=None,bg=(255,222,54),fg=(20,14,16)):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); nx=w*.16
    P=lambda g:[((cx-w/2+nx-g*.4)*2,(cy-h/2-g)*2),((cx+w/2+g)*2,(cy-h/2-g)*2),((cx+w/2+g)*2,(cy+h/2+g)*2),((cx-w/2+nx-g*.4)*2,(cy+h/2+g)*2),((cx-w/2-g*1.2)*2,cy*2)]
    for g,c in ((26,(255,255,255,255)),(12,(20,14,16,255)),(0,bg+(255,))): q.polygon(P(g),fill=c); q.line(P(g)+[P(g)[0]],fill=c,width=16,joint='curve')
    hx=cx-w/2+nx*.92; q.ellipse([(hx-20)*2,(cy-20)*2,(hx+20)*2,(cy+20)*2],fill=(20,14,16,255)); q.ellipse([(hx-10)*2,(cy-10)*2,(hx+10)*2,(cy+10)*2],fill=(255,255,255,255))
    im=im.resize((W,H),Image.LANCZOS).rotate(rot,center=(cx,cy),resample=Image.BICUBIC); L=np.array(im).astype(np.float32)
    if anchor:
        a=np.radians(-rot); hxr=cx+(hx-cx)*np.cos(a); hyr=cy+(hx-cx)*np.sin(a)
        s=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(s)
        for wd,c in ((26,(20,14,16,255)),(14,(250,250,250,255))): q.line([(anchor[0]*2,anchor[1]*2),(hxr*2,hyr*2)],fill=c,width=wd)
        over(d,np.array(s.resize((W,H),Image.LANCZOS)).astype(np.float32))
    over(d,stroke(L,20,(0,0,0),16),.4); over(d,L); over(d,text(t,int(cx+nx*.36),cy+4,size,fg,0,shadow=0,rot=rot))
def market(d):
    d[:]=radial(960,420,1300,(255,196,98),(190,92,40),.95)
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for i in range(-1,13):
        x0=i*170; c=(214,40,48,255) if i%2==0 else (250,246,238,255)
        q.polygon([(x0*2,0),((x0+170)*2,0),((x0+190)*2,190*2),((x0+10)*2,190*2)],fill=c); q.ellipse([(x0+10)*2,140*2,(x0+190)*2,240*2],fill=c)
    im=im.resize((W,H),Image.LANCZOS); L=np.array(im).astype(np.float32); over(d,stroke(L,10,(20,14,16))); over(d,L)
    return d
def hang(d,cx,cy,w,col,trim):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); s=w/880*2; P=lambda pts:[(cx*2+a*s,cy*2+b*s) for a,b in pts]
    b=[(-170,0),(0,60),(170,0),(330,28),(470,210),(352,300),(300,236),(300,820),(-300,820),(-300,236),(-352,300),(-470,210),(-330,28)]
    q.line(P(b+[b[0]]),fill=(20,14,16,255),width=int(34*s/2),joint='curve'); q.polygon(P(b),fill=col+(255,)); q.line(P([(-170,0),(0,60),(170,0)]),fill=trim+(255,),width=int(34*s/2),joint='curve'); q.line(P([(0,-120),(0,-10)]),fill=(60,50,46,255),width=10)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32),.92)
def V3():
    d=np.zeros((H,W,3),np.float32); market(d)
    for cx,c,t in ((150,(66,158,92),(255,255,255)),(960,(240,240,236),(60,90,180)),(1240,(226,84,60),(255,230,120))): hang(d,cx,330,250,c,t)
    man(d,shift(L('y_s0'),500,70,1.02),13)
    man(d,shift(L('x_m0'),-290,58,1.14),15)
    over(d,text('10',600,965,250,(226,230,240),9,scol=(20,14,16),shadow=0))
    ptag(d,1085,838,700,290,'$9.3M',206,7,(800,770))
    return d
def V1():
    d=sky((40,120,230),(8,24,92)); grass(d,830); d=vignette(d,.35); glow(d,620,430,680,(150,210,255),.5)
    man(d,shift(L('y_a0'),-360,60,1.12),15)
    over(d,text('10',560,985,250,(226,230,240),9,scol=(20,14,16),shadow=0))
    ball(d,1180,240,120,False)
    ptag(d,1330,770,900,360,'$9.3M',268,7,(770,830))
    return d
if __name__=='__main__':
    save(V3(),'MV3'); save(V1(),'MV1')
