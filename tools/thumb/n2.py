from l4b import *
from l4e import stamp
def monitor(d,cx,cy,w,h,rot=0):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); R=lambda g,r,c:q.rounded_rectangle([(cx-w/2-g)*2,(cy-h/2-g)*2,(cx+w/2+g)*2,(cy+h/2+g)*2],r*2,fill=c)
    R(44,54,(20,14,16,255)); R(32,46,(226,232,242,255)); R(8,26,(20,14,16,255)); R(0,20,(10,22,26,255))
    for i in range(1,8): q.line([((cx-w/2+i*w/8)*2,(cy-h/2+6)*2),((cx-w/2+i*w/8)*2,(cy+h/2-6)*2)],fill=(24,60,62,255),width=5)
    for i in range(1,4): q.line([((cx-w/2+6)*2,(cy-h/2+i*h/4)*2),((cx+w/2-6)*2,(cy-h/2+i*h/4)*2)],fill=(24,60,62,255),width=5)
    yl=cy+h*.30; x0=cx-w/2+22; pts=[(x0,yl),(x0+w*.10,yl),(x0+w*.13,yl-h*.10),(x0+w*.17,yl-h*.62),(x0+w*.21,yl+h*.12),(x0+w*.24,yl),(cx+w/2-22,yl)]; P=[(a*2,b*2) for a,b in pts]
    q.line(P,fill=(120,10,24,255),width=58,joint='curve'); q.line(P,fill=(255,46,62,255),width=32,joint='curve')
    im=im.resize((W,H),Image.LANCZOS)
    if rot: im=im.rotate(rot,center=(cx,cy),resample=Image.BICUBIC)
    over(d,np.array(im).astype(np.float32))
def wire(d,pts):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); t=np.linspace(0,1,60)[:,None]; p=np.array(pts,float); c=((1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3])*2; c=[tuple(a) for a in c]
    for w,col in ((52,(20,14,16,255)),(28,(255,204,40,255))): q.line(c,fill=col,width=w,joint='curve')
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def C1():
    d=sky((40,110,214),(8,20,74)); d=vignette(d,.4); glow(d,1400,420,760,(120,190,255),.55)
    man(d,shift(L('z_p'),-190,20,1.12),15)
    monitor(d,1408,330,800,420)
    over(d,text('NO.',1500,262,250,(255,255,255),0,shadow=0))
    wire(d,[(1560,560),(1680,660),(1640,760),(1490,800)])
    ball(d,1330,860,196,False)
    return d
def C2():
    d=sky((40,110,214),(8,20,74)); d=vignette(d,.4); glow(d,1400,420,760,(120,190,255),.55)
    man(d,shift(L('z_p'),-330,70,1.08),15)
    ball(d,1480,660,290,False)
    bubble(d,1270,160,1080,216,(700,420),'I TOUCHED IT!',164,0)
    stamp(d,1490,690,600,200,'FALSE',190,-8)
    return d
if __name__=='__main__': save(C1(),'NC1'); save(C2(),'NC2')
