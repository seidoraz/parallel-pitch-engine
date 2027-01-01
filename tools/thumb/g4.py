from g2 import *
from n7 import ring
def glove(d,cx,cy,sc,rot,col=(255,255,255),acc=(255,138,30),flip=False):
    """big open goalkeeper glove seen from the palm side"""
    S0=420; im=Image.new('RGBA',(S0*2,S0*2),(0,0,0,0)); K=(20,14,16,255); c=S0
    fing=[(-96,-150,-14,128),(-36,-196,-5,150),(28,-200,4,152),(90,-160,13,132)]
    def caps(dr,x,y,a,l,w,f):
        a=np.radians(a); x2=x+np.sin(a)*l; y2=y-np.cos(a)*l; dr.line([(c+x,c+y),(c+x2,c+y2)],fill=f,width=int(w*2)); 
        for px,py in ((x,y),(x2,y2)): dr.ellipse([c+px-w,c+py-w,c+px+w,c+py+w],fill=f)
    q=ImageDraw.Draw(im)
    for g,main,ac in ((26,K,K),(0,col+(255,),acc+(255,))):
        for x,y,a,l in fing: caps(q,x,-60,a,l,31+g,main)
        caps(q,-98 ,40,-58,104,34+g,main)
        q.rounded_rectangle([c-128-g,c-110-g,c+128+g,c+130+g],70,fill=main); q.rounded_rectangle([c-104-g,c+110-g,c+104+g,c+196+g],26,fill=ac)
    for x,y,a,l in fing:
        aa=np.radians(a); q.line([(c+x+np.sin(aa)*20,c-60-np.cos(aa)*20),(c+x+np.sin(aa)*(l-6),c-60-np.cos(aa)*(l-6))],fill=acc+(255,),width=20)
    q.ellipse([c-62,c-40,c+62,c+84],fill=acc+(255,))
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im=im.rotate(rot,resample=Image.BICUBIC); n=int(S0*2*sc); im=im.resize((n,n),Image.LANCZOS); lay=Image.new('RGBA',(W,H),(0,0,0,0)); lay.paste(im,(int(cx-n/2),int(cy-n/2))); over(d,np.array(lay).astype(np.float32))
def path(d,p):
    p=np.array(p,float); t=np.linspace(0,1,15)[:,None]; c=(1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]; im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for e,col in ((7,(20,14,16,255)),(0,(255,222,54,255))):
        for i in range(1,14):
            r=17-5*i/14+e; q.ellipse([(c[i][0]-r)*2,(c[i][1]-r)*2,(c[i][0]+r)*2,(c[i][1]+r)*2],fill=col)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def G2(face='o_determined',txt='vs 100',gap=True):
    d=stad(np.zeros((H,W,3),np.float32)); d=cv2.GaussianBlur(d,(0,0),6); d=vignette(d,.25)
    gx0,gx1,gy0,gy1=700,1872,58,884
    im=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(im).rectangle([gx0,gy0,gx1,gy1],fill=(12,18,40,255)); over(d,np.array(im).astype(np.float32))
    lay=d.copy(); S=[crop(f'k{i}') for i in (1,2,3,4,5,6,7,8,9)]
    o=[[2,6,0,8,3,1,5,7,4,6,0,2],[7,3,8,1,6,2,4,0,5,8,7],[5,0,2,7,4,8,1,6,3,0]]
    for r,(sc,step,y,dm,x0) in enumerate([(.34,104,66,.30,712),(.42,124,168,.20,690),(.52,148,290,.10,716)]):
        for j,k in enumerate(o[r]): paste(lay,S[k],x0+j*step,y,sc,5,dm)
    if gap:
        im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); X,Y,R0=1724,182,92
        q.ellipse([(X-R0)*2,(Y-R0)*2,(X+R0)*2,(Y+R0)*2],fill=(16,26,60,255))
        for i in range(-3,4):
            t=np.sqrt(max(R0**2-(i*26)**2,0)); q.line([((X+i*26)*2,(Y-t)*2),((X+i*26)*2,(Y+t)*2)],fill=(120,150,210,255),width=5); q.line([((X-t)*2,(Y+i*26)*2),((X+t)*2,(Y+i*26)*2)],fill=(120,150,210,255),width=5)
        over(lay,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)); glow(lay,X,Y,210,(255,236,140),.35); ring(lay,X,Y,R0+6,22)
    for j,(n,x) in enumerate((('q2',800),('q1',1090),('q0',1390),('q3',1690))): paste(lay,crop(n),x,436+(j%2)*16,1.12,8,0)
    m=np.zeros((H,W,1),np.float32); m[gy0:gy1,gx0:gx1]=1; d[:]=d*(1-m)+lay*m
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for w,c in ((92,(20,14,16,255)),(66,(255,255,255,255))): q.line([(gx0*2,(gy1+14)*2),(gx0*2,gy0*2),(gx1*2,gy0*2),(gx1*2,(gy1+14)*2)],fill=c,width=w,joint='curve')
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
    for x,y,s,r,f,a in ((948,752,.50,10,False,(255,79,139)),(1236,782,.50,-6,True,(41,196,106)),(1540,752,.50,8,False,(255,138,30)),(1788,782,.46,-10,True,(138,92,255))): glove(d,x,y,s,r,(255,255,255),a,f)

    man(d,shift(L(face),-600,0,1.16),17)
    ball(d,812,945,112,False)
    over(d,text(txt,362,965,206,(255,222,54),18,scol=(20,14,16),osw=13,out=(255,255,255),shadow=14))
    return d
if __name__=='__main__': save(G2(),'GC3')
