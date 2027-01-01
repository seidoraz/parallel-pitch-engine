from g4 import *
OR=(255,122,20)
def trail(d,p0,p1,p2,w0,w1,col):
    p=np.array([p0,p1,p2],float); t=np.linspace(0,1,120)[:,None]; c=(1-t)**2*p[0]+2*(1-t)*t*p[1]+t*t*p[2]; im=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(im)
    for i,(x,y) in enumerate(c):
        r=w0+(w1-w0)*i/119; q.ellipse([x-r,y-r,x+r,y+r],fill=col+(int(30+205*i/119),))
    over(d,cv2.GaussianBlur(np.array(im).astype(np.float32),(0,0),2))
def H1(face='o_sly',txt='vs 100'):
    d=stad(np.zeros((H,W,3),np.float32)); d=cv2.GaussianBlur(d,(0,0),6); d=vignette(d,.25)
    gx0,gx1,gy0,gy1=742,1876,52,905
    im=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(im).rectangle([gx0,gy0,gx1,gy1],fill=(14,22,52,255)); over(d,np.array(im).astype(np.float32)); lay=d.copy()
    im=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(im)
    for i in range(0,40): q.line([(gx0+i*34,gy0),(gx0+i*34,gy1)],fill=(120,146,205,120),width=3); q.line([(gx0,gy0+i*34),(gx1,gy0+i*34)],fill=(120,146,205,120),width=3)
    over(lay,np.array(im).astype(np.float32)); glow(lay,1660,210,330,(255,240,160),.55)
    S=[crop(f'r{i}') for i in range(9)]
    def man2(k,x,y,sc,dm,gl,gr):
        paste(lay,S[k],x,y+(30*sc if k==8 else 0),sc,7,dm)
        if gl: glove(lay,x+gl[0],y+gl[1],gl[2],gl[3],(255,255,255),(30,120,255))
        if gr: glove(lay,x+gr[0],y+gr[1],gr[2],gr[3],(255,255,255),(30,120,255),True)
    for k,x,y in ((1,812,92),(3,1000,84),(5,1188,92),(0,1376,110)): man2(k,x,y,.70,.10,(-88,40,.26,-8),(88,36,.26,8) if x<1300 else None)
    man2(6,1806,330,.70,.06,(-96,-66,.32,-16),None)
    for k,x,y in ((2,880,330),(7,1090,322),(4,1300,334),(8,1510,352)): man2(k,x,y,.82,.03,(-104,46,.30,-10),(104,36,.30,10))
    for k,x,y in ((5,800,600),(0,1030,590),(1,1262,600),(3,1496,592),(2,1730,604)): man2(k,x,y,1.0,0,(-118,70,.36,-10),(118,60,.36,10))
    m=np.zeros((H,W,1),np.float32); m[gy0:gy1,gx0:gx1]=1; d[:]=d*(1-m)+lay*m
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for w,c in ((96,(20,14,16,255)),(70,(255,255,255,255))): q.line([(gx0*2,(gy1+14)*2),(gx0*2,gy0*2),(gx1*2,gy0*2),(gx1*2,(gy1+14)*2)],fill=c,width=w,joint='curve')
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
    man(d,shift(L(face),-650,40,1.26,0),17)
    trail(d,(560,930),(660,640),(880,470),18,96,(255,222,54)); ball(d,905,452,150,False)
    over(d,text('vs',150,985,150,(255,222,54),15,scol=(20,14,16),osw=12,out=(255,255,255),shadow=12)); over(d,text('100',500,935,290,(255,222,54),20,scol=(20,14,16),osw=15,out=(255,255,255),shadow=16))
    return d
if __name__=='__main__': save(H1(),'HC1')
