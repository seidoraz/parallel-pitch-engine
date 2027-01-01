from comp import *
def glove(x0,x1,y0,y1,sc):
    s=cv2.imread('/tmp/th/big_gk.png',-1)[y0:y1,x0:x1].astype(np.float32); rgb=s[...,2::-1]
    h=cv2.cvtColor((rgb/255).astype(np.float32).copy(),cv2.COLOR_RGB2HSV); m=((h[...,0]>18)&(h[...,0]<40)&(h[...,1]>.75)&(h[...,2]>.6)).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((17,17),np.uint8))); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.uint8)
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))); a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)*255
    yy,xx=np.where(a>20); b=(slice(yy.min(),yy.max()+1),slice(xx.min(),xx.max()+1)); o=np.dstack([rgb,np.minimum(a,s[...,3])])[b]; hh,ww=o.shape[:2]; o=cv2.resize(o,(int(ww*sc/2),int(hh*sc/2)),interpolation=cv2.INTER_AREA); return o
def put(d,o,cx,cy,rot=0):
    L=np.zeros((H,W,4),np.float32); h,w=o.shape[:2]; x0,y0=960-w//2,540-h//2; L[y0:y0+h,x0:x0+w]=o; L=shift(L,cx-960,cy-540,1,rot); over(d,stroke(L,7,(20,14,16))); over(d,L); return L
y,x=np.mgrid[0:H,0:W].astype(np.float32)
def sky(a=(40,92,214),b=(8,20,74)):
    d=radial(1100,420,1300,a,b,.9); rays(d,1180,520,22,(255,255,255),.10,r=1700); return d
def grass(d,y0=860):
    g=np.zeros_like(d); st=((x-960)/np.maximum(y-y0+260,40)*1.6).astype(np.float32); m=(np.floor(st*2)%2)[...,None]; g[:]=np.array([38,160,70])*(1-m*.14); k=np.clip((y-y0)/3+.5,0,1)[...,None]; d[:]=d*(1-k)+g*k; return d
def goal(d,x1=1030,yb=86,yg=930):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for i in range(-2,22): q.line([(i*104-60,yb*2),(i*104-60,yg*2)],fill=(235,242,255,120),width=7)
    for j in range(0,20): q.line([(0,yb*2+j*104),(x1*2,yb*2+j*104)],fill=(235,242,255,120),width=7)
    a=np.array(im); a[:,int(x1*2):]=0; im=Image.fromarray(a); q=ImageDraw.Draw(im)
    for w,c in ((84,(20,14,16,255)),(60,(255,255,255,255))):
        q.line([(-50,yb*2),(x1*2,yb*2)],fill=c,width=w); q.line([(x1*2,yb*2-w//2),(x1*2,yg*2)],fill=c,width=w)
    q.line([(x1*2+14,yb*2+20),(x1*2+14,yg*2-6)],fill=(176,190,214,255),width=18); q.line([(-50,yb*2+16),(x1*2-20,yb*2+16)],fill=(176,190,214,255),width=16)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)); return d
def man(d,s,out=12,dim=0):
    if dim: s=s.copy(); s[...,:3]=s[...,:3]*(1-dim)+np.array([20,40,110])*dim
    over(d,stroke(s,22,(0,0,0),18),.45); over(d,stroke(s,out,(255,255,255))); over(d,s)
def ball(d,cx,cy,r,fly=True):
    L=np.zeros((H,W,4),np.float32); im=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(im); q.ellipse([960-r,540-r,960+r,540+r],fill=(252,252,255,255))
    def pent(px,py,rr,a0):
        q.polygon([(px+rr*np.cos(a0+k*2*np.pi/5),py+rr*np.sin(a0+k*2*np.pi/5)) for k in range(5)],fill=(24,22,30,255))
    pent(960-r*.08,540-r*.05,r*.34,-1.3)
    for k in range(5):
        a=-1.3+k*2*np.pi/5; px,py=960-r*.08+np.cos(a)*r*.92,540-r*.05+np.sin(a)*r*.92; pent(px,py,r*.3,a+.6); q.line([(960-r*.08+np.cos(a)*r*.34,540-r*.05+np.sin(a)*r*.34),(px,py)],fill=(24,22,30,255),width=max(3,int(r*.06)))
    L=np.array(im).astype(np.float32); mk=Image.new('L',(W,H),0); ImageDraw.Draw(mk).ellipse([960-r,540-r,960+r,540+r],fill=255); L[...,3]=np.minimum(L[...,3],np.array(mk))
    sh=np.clip((np.hypot(x-(960-r*.35),y-(540-r*.4))/r-.9)/1.1,0,1)[...,None]; L[...,:3]*=1-.45*sh
    t=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(t)
    for k,(o,ln,wd) in enumerate(((-.62,430,16),(0,560,22),(.62,430,16))): q.line([(960+r*1.05,540+o*r),(960+r*1.05+ln*.55,540+o*r-ln*.10)],fill=(255,255,255,150),width=wd)
    if fly: over(d,shift(np.array(t).astype(np.float32),cx-960,cy-540))
    L=shift(L,cx-960,cy-540); over(d,stroke(L,16,(255,255,255))); over(d,stroke(L,9,(20,14,16))); over(d,L)
def A(txt=True):
    d=sky(); grass(d); goal(d)
    for cx,cy,sc,k in ((1235,-95,.50,'rb'),(1730,-150,.5,'rb')): man(d,shift(load(k),cx-960,cy,sc),6,.28)
    man(d,shift(load('rb'),262,60,1.0),9,.08); man(d,shift(load('rb'),858,10,1.05),9,.08)
    man(d,shift(load('ra'),540,150,1.04),12)
    m=shift(load('gk'),-130,20,1.04); man(d,m,14)
    gl=glove(980,1420,220,980,1.75); gr=glove(1500,1900,220,980,1.75)
    put(d,gl,432,214,0); put(d,gr,728,226,0)
    ball(d,1012,196,64)
    if txt:
        over(d,text('MESSI IN',330,905,176,(255,255,255),15,scol=(20,14,16),out=(255,255,255),rot=3)) if 0 else None
        over(d,text('MESSI IN GOAL',650,965,186,(255,221,46),17,scol=(20,14,16),rot=2.2))
    over(d,text('7',1625,800,150,(255,255,255),7,shadow=0,rot=-2)) 
    return d
if __name__=='__main__':
    save(A(),'LA1')
