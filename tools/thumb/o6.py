from o3 import *
def fly(d,n,cx,cy,sc,rot,dim=0.):
    s=crop(n); h,w=s.shape[:2]; R=int(np.hypot(h,w))+4; c=np.zeros((R,R,4),np.float32); y=(R-h)//2; x=(R-w)//2; c[y:y+h,x:x+w]=s; c[...,:3]*=c[...,3:]/255
    M=cv2.getRotationMatrix2D((R/2,R/2),rot,sc); M[0,2]+=cx-R/2; M[1,2]+=cy-R/2; o=cv2.warpAffine(c,M,(W,H),flags=cv2.INTER_AREA); al=np.maximum(o[...,3:],1)/255; o[...,:3]=np.clip(o[...,:3]/al,0,255)*(1-dim)
    over(d,stroke(o,6,(20,14,16))); over(d,o)
def puff(d,cx,cy,r,k=.9):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(im)
    for a,b,c in ((0,0,1),(-.9,.25,.7),(.9,.2,.72),(-.4,-.5,.62),(.5,-.45,.6)): q.ellipse([cx+a*r-c*r,cy+b*r-c*r,cx+a*r+c*r,cy+b*r+c*r],fill=(255,255,255,int(255*k)))
    over(d,np.array(im).astype(np.float32))
def C2(face='o_grin',txt='1 vs 100',ts=226):
    d=sky((96,196,255),(30,104,224)); rays(d,560,560,22,(255,255,255),.10); grass(d,720)
    goalc(d,1040,1880,60,960)
    V=[(crop(f'p{i}'),0) for i in range(8)]+[hat(crop('p0'),'helmet'),hat(crop('p1'),'chef'),hat(crop('p7'),'cap')]
    rows=[(262,.80,150,.40,1130,[7,3,1,4,0]),(372,1.10,188,0,1112,[6,4,9,3,2])]
    for top,sc,step,dim,x0,row in rows:
        for j,k in enumerate(row):
            s,up=V[k]; paste(d,s,x0+j*step,top-up*sc+(40*sc if k==5 else 0),sc,7,dim)
    fly(d,'f1',165,215,.50,42); fly(d,'f0',150,640,.50,80); fly(d,'f2',905,190,.44,-48)
    puff(d,70,860,60,.95); puff(d,230,800,44,.9)
    man(d,shift(L(face),-440,-10,1.06),16)
    ball(d,985,915,128,False)
    over(d,text(txt,455,962,ts,(255,222,54),18,scol=(20,14,16),osw=13,out=(255,255,255),shadow=14))
    return d
if __name__=='__main__': save(C2(),'OC2')
