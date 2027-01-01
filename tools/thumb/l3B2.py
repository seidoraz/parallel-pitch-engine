from l3B import *
def down(s,dy):
    o=np.empty_like(s); o[dy:]=s[:-dy]; o[:dy]=s[0:1]; return o
def rr_(w0,h0,x0,y0,x1,y1,rad):
    mk=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(mk).rounded_rectangle([x0*2,y0*2,x1*2,y1*2],rad*2,fill=255); return np.array(mk.resize((W,H),Image.LANCZOS)).astype(np.float32)
def lay(a,col): o=np.zeros((H,W,4),np.float32); o[...,:3]=col; o[...,3]=a; return o
def B2(txt=True):
    d=radial(700,480,1400,(96,206,255),(18,92,196),.9); rays(d,520,520,24,(255,255,255),.13,r=1700)
    x0,y0,x1,y1=1010,70,1780,1010
    out=rr_(0,0,x0-54,y0-54,x1+54,y1+54,110); mid=rr_(0,0,x0-44,y0-44,x1+44,y1+44,100); inn2=rr_(0,0,x0-10,y0-10,x1+10,y1+10,76); inn=rr_(0,0,x0,y0,x1,y1,70)
    sh=down(np.dstack([np.zeros((H,W,3),np.float32),cv2.GaussianBlur(out,(0,0),24)]),18); over(d,sh,.5); over(d,lay(out,(20,14,16)))
    g=np.clip((y-20)/1040,0,1)[...,None]; gold=np.array([255,226,110],np.float32)*(1-g)+np.array([222,140,26],np.float32)*g; G=np.dstack([gold,mid]); over(d,G)
    hl=rr_(0,0,x0-34,y0-34,x1+34,y1+34,92)-rr_(0,0,x0-26,y0-26,x1+26,y1+26,86); over(d,lay(np.clip(hl,0,255),(255,248,206)),.9); over(d,lay(inn2,(20,14,16)))
    c=radial(1400,420,1000,(206,240,255),(92,164,226),.9); man(c,shift(load('mb'),432,70,.98),12)
    for a,wd,k in ((1290,64,.42),(1400,24,.36)):
        m=(np.abs((x+(y-540)*.55)-a-60)<wd).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.2)[...,None]*k; c=c*(1-m)+255*m
    M=(inn/255)[...,None]; d=d*(1-M)+c*M
    man(d,shift(load('rw'),-190,74,1.05),14); over(d,text('7',455,990,180,(91,63,160),0,shadow=0,rot=2))
    if txt: bubble(d,840,128,560,176,(640,420),"I'M MESSI?!",92,0)
    return d
if __name__=='__main__': save(B2(),'LB2')
