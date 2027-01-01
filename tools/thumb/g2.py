from o6 import *
def bust(n,keep=470):
    s=crop(n); return s[:keep]
def pack(d,gx0,gx1,gy0,gy1,cols=7,rowsn=4,sc=.60):
    """goal packed with goalkeepers, clipped to the frame"""
    im=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(im).rectangle([gx0,gy0,gx1,gy1],fill=(12,18,40,255)); over(d,np.array(im).astype(np.float32))
    lay=d.copy(); S=[crop(f'k{i}') for i in range(10)]
    order=[[3,0,7,2,9,4,1,8],[1,8,4,6,0,7,3,2],[2,9,3,1,8,0,6,7],[7,6,0,3,2,1,4,9]]
    step=(gx1-gx0)/(cols-.35); rh=(gy1-gy0)/(rowsn+.02)
    for r in range(rowsn):
        for c in range(cols+1):
            k=order[r][c%8]; paste(lay,S[k],gx0+(c+(.0 if r%2 else .42))*step-10,gy0+6+r*rh+(26 if k==4 else 0),sc,6,max(0,.15-.05*r))
    m=np.zeros((H,W,1),np.float32); m[gy0:gy1,gx0:gx1]=1; d[:]=d*(1-m)+lay*m
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for w,c in ((92,(20,14,16,255)),(66,(255,255,255,255))): q.line([(gx0*2,(gy1+14)*2),(gx0*2,gy0*2),(gx1*2,gy0*2),(gx1*2,(gy1+14)*2)],fill=c,width=w,joint='curve')
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def G1(face='o_m',txt=None):
    d=stad(np.zeros((H,W,3),np.float32)); d=cv2.GaussianBlur(d,(0,0),6); d=vignette(d,.25)
    pack(d,720,1868,64,872)
    glow(d,420,420,620,(120,190,255),.45)
    man(d,shift(L(face),-560,-20,1.12),17)
    ball(d,905,935,126,False)
    if txt: over(d,text(txt,392,958,214,(255,222,54),18,scol=(20,14,16),osw=13,out=(255,255,255),shadow=14))
    return d
if __name__=='__main__': save(G1('o_m','1 vs 100'),'GC2')
