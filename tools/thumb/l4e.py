from l4b import *
def dugout(d,x0,x1,y0,y1):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); p=lambda *a:[(u*2,v*2) for u,v in a]
    q.polygon(p((x0,y0),(x1,y0),(x1,y1),(x0,y1)),fill=(34,62,128,255))
    for i in range(6):
        sx=x0+30+i*190; q.rounded_rectangle([sx*2,(y1-420)*2,(sx+160)*2,(y1+40)*2],50,fill=(22,30,58,255)); q.rounded_rectangle([(sx+14)*2,(y1-404)*2,(sx+146)*2,(y1-150)*2],40,fill=(44,58,104,255))
    for k in range(3): u=x0+120+k*330; q.polygon(p((u,y0),(u+90,y0),(u-120,y1),(u-210,y1)),fill=(255,255,255,26))
    for w,c in ((70,(20,14,16,255)),(50,(240,244,252,255))): q.line(p((x0,y1),(x0,y0),(x1,y0)),fill=c,width=w,joint='curve')
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)); return d
def stamp(d,cx,cy,w,h,t,size,rot):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for g,c in ((20,(20,14,16,255)),(12,(255,255,255,255)),(0,(222,22,40,255))): q.rounded_rectangle([(cx-w/2-g)*2,(cy-h/2-g)*2,(cx+w/2+g)*2,(cy+h/2+g)*2],34+g*2,fill=c)
    im=im.resize((W,H),Image.LANCZOS).rotate(rot,center=(cx,cy),resample=Image.BICUBIC); over(d,np.array(im).astype(np.float32)); over(d,text(t,cx,cy+4,size,(255,255,255),0,shadow=0,rot=rot))
def BN():
    d=sky((96,190,255),(22,86,206)); grass(d,760); dugout(d,960,1990,70,800)
    man(d,shift(L('s_r1'),470,120,1.06),14)
    man(d,shift(L('s_m0'),-300,58,1.14),14)
    stamp(d,1168,236,640,156,'BENCHED',138,4)
    return d
if __name__=='__main__': save(BN(),'LN1')
