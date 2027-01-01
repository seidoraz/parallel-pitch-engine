from l3A import *
def fist(cx,cy,r=88):
    s=load('fist'); m=np.clip(r-np.hypot(x-cx,y-cy)+.5,0,1); s=s.copy(); s[...,3]*=m; return s
def curve(d,t,cx,cy,size,bend,fill,sw,scol,gap=0):
    f=ImageFont.truetype(F,size); w=[f.getlength(c)+gap for c in t]; tot=sum(w); px=-tot/2
    for c,wi in zip(t,w):
        u=px+wi/2; yy=cy+bend*(u/(tot/2))**2; a=-np.degrees(np.arctan(2*bend*u/(tot/2)**2)); over(d,text(c,int(cx+u),int(yy),size,fill,sw,scol=scol,shadow=0,rot=a)); px+=wi
def shirt(d,cx,cy,w=880,name='RONALDO',num='7',col=(250,251,255),ink=(26,34,92),trim=(122,84,190)):
    im=Image.new('RGBA',(W*2,(H+500)*2),(0,0,0,0)); q=ImageDraw.Draw(im); s=w/880*2
    P=lambda pts:[(cx*2+a*s,cy*2+b*s) for a,b in pts]
    body=[(-170,0),(-90,34),(0,46),(90,34),(170,0),(330,28),(470,210),(352,300),(300,236),(300,900),(-300,900),(-300,236),(-352,300),(-470,210),(-330,28)]
    q.line(P(body+[body[0]]),fill=(255,255,255,255),width=int(56*s/2),joint='curve'); q.polygon(P(body),fill=(255,255,255,255))
    q.line(P(body+[body[0]]),fill=(20,14,16,255),width=int(30*s/2),joint='curve'); q.polygon(P(body),fill=col+(255,))
    q.line(P([(-170,0),(-90,34),(0,46),(90,34),(170,0)]),fill=trim+(255,),width=int(26*s/2),joint='curve')
    for sg in (-1,1):
        q.line(P([(sg*470,210),(sg*352,300)]),fill=trim+(255,),width=int(24*s/2)); q.polygon(P([(sg*300,236),(sg*262,150),(sg*288,420),(sg*300,900),(sg*262,900),(sg*250,420)]),fill=(206,212,232,255))
    q.polygon(P([(-330,28),(-250,70),(-180,190),(-270,110)]),fill=(214,220,238,255)); q.polygon(P([(330,28),(250,70),(180,190),(270,110)]),fill=(214,220,238,255))
    q.line(P(body+[body[0]]),fill=(20,14,16,255),width=int(12*s/2),joint='curve')
    L=np.array(im.resize((W,H+500),Image.LANCZOS)).astype(np.float32)[:H]; over(d,down(stroke(L,26,(0,0,0),22),14) if 0 else stroke(L,24,(0,0,0),20),.45); over(d,L)
    curve(d,name,cx,cy+int(122*w/880),int(122*w/880),int(14*w/880),ink,0,ink,gap=8); over(d,text(num,cx,cy+int(338*w/880),int(372*w/880),ink,0,shadow=0))
def crowd(d):
    s=load('st'); c=cv2.GaussianBlur(s,(0,0),1.2); k=np.clip((y-560)/260,0,1)[...,None]; c=shift(c,0,-170,1.35); d[:]=d*(1-.95*k)+ (c[...,:3]*1.15+18)*(.95*k); return d
def Z(e='ze0',name='RONALDO',num='7'):
    d=radial(960,430,1250,(74,118,232),(10,14,58),.9); rays(d,960,470,26,(255,255,255),.13,r=1700)
    crowd(d); d=vignette(d,.45); glow(d,960,420,760,(120,170,255),.55)
    m=shift(load(e),0,-66,.97); man(d,m,16)
    shirt(d,960,548,930,name,num)
    for sg,fx,fy in ((-1,408,511),(1,1512,511)):
        f=fist(*( (L0 if sg<0 else R0) )); X=960+sg*352; over(d,shift(f,X-(L0 if sg<0 else R0)[0],566-(L0 if sg<0 else R0)[1],1.0))
    return d
p=load('fist')
import sys
L0,R0=(470,708),(1356,672)
if __name__=='__main__':
    save(Z(),'LZ1')
