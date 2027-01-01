from n4 import *
import random
def crop(n):
    a=L(n); ys,xs=np.where(a[...,3]>20); return a[max(ys.min()-2,0):, max(xs.min()-2,0):xs.max()+3]
def paste(d,s,cx,top,sc,out=7,dim=0.):
    h,w=s.shape[:2]; r=cv2.resize(np.dstack([s[...,:3]*(s[...,3:]/255),s[...,3]]),(int(w*sc),int(h*sc)),interpolation=cv2.INTER_AREA); al=np.maximum(r[...,3:],1)/255; r[...,:3]=np.clip(r[...,:3]/al,0,255)*(1-dim)
    lay=np.zeros((H,W,4),np.float32); x0=int(cx-r.shape[1]/2); y0=int(top); sx0,sy0=max(0,-x0),max(0,-y0); x1=min(W,x0+r.shape[1]); y1=min(H,y0+r.shape[0])
    if x1<=max(x0,0) or y1<=max(y0,0): return
    lay[max(y0,0):y1,max(x0,0):x1]=r[sy0:sy0+y1-max(y0,0),sx0:sx0+x1-max(x0,0)]
    if out: over(d,stroke(lay,out,(20,14,16)))
    over(d,lay)
def hat(s,kind):
    """adds headroom and a hat to a cropped person"""
    h,w=s.shape[:2]; up=110; o=np.zeros((h+up,w,4),np.float32); o[up:]=s; ys,xs=np.where(s[:60,:,3]>120); cx=(xs.min()+xs.max())/2; hw=(np.where(s[90,:,3]>120)[0].max()-np.where(s[90,:,3]>120)[0].min())/2+8
    im=Image.new('RGBA',(w*4,(h+up)*4),(0,0,0,0)); q=ImageDraw.Draw(im); K=(20,14,16,255); S4=lambda *v:[x*4 for x in v]
    if kind=='helmet':
        c=(255,205,30,255)
        for g,f in ((6,K),(0,c)): q.pieslice(S4(cx-hw-g,up-26-g,cx+hw+g,up+112+g),180,360,fill=f); q.rounded_rectangle(S4(cx-hw-16-g,up+40-g,cx+hw+4+g,up+58+g),8*4,fill=f)
        q.rounded_rectangle(S4(cx-9,up-28,cx+9,up+38),16,fill=(255,232,120,255))
    if kind=='chef':
        c=(255,255,255,255)
        for g,f in ((6,K),(0,c)):
            for dx,r in ((-.55,.5),(.55,.5),(0,.62)): q.ellipse(S4(cx+dx*hw-r*hw-g,up-62-r*hw*.5-g,cx+dx*hw+r*hw+g,up-62+r*hw*1.1+g),fill=f)
            q.rectangle(S4(cx-hw*.82-g,up-40-g,cx+hw*.82+g,up+44+g),fill=f)
        q.line(S4(cx-hw*.82,up+16,cx+hw*.82,up+16),fill=(190,198,214,255),width=10)
    if kind=='cap':
        c=(226,52,60,255)
        for g,f in ((6,K),(0,c)): q.pieslice(S4(cx-hw-g,up-22-g,cx+hw+g,up+116+g),180,360,fill=f); q.rounded_rectangle(S4(cx-hw-40-g,up+34-g,cx+hw*.2+g,up+52+g),8*4,fill=f)
    hh=np.array(im.resize((w,h+up),Image.LANCZOS)).astype(np.float32); al=hh[...,3:]/255; o[...,:3]=o[...,:3]*(1-al)+hh[...,:3]*al; o[...,3:]=np.maximum(o[...,3:],hh[...,3:]); return o,up
def C1(txt='1 vs 100',ts=222):
    d=sky((96,196,255),(30,104,224)); rays(d,520,520,22,(255,255,255),.10); grass(d,800)
    S=[crop(f'p{i}') for i in range(8)]; V=[(S[i],0) for i in range(8)]+[hat(S[0],'helmet'),hat(S[1],'chef'),hat(S[7],'cap')]
    order=[[7,2,8,1,4,6,0,9,5,3],[6,10,3,5,9,2,4,8,1,7],[1,4,8,7,6,10,0,9],[6,8,3,9,4,10,1]]
    for (top,sc,step,dim,x0),row in zip([(74,.62,122,.34,830),(172,.74,142,.24,800),(282,.88,172,.12,770),(408,1.05,196,0,800)],order):
        for j,k in enumerate(row):
            s,up=V[k]; paste(d,s,x0+j*step,top-up*sc+(40*sc if k==5 else 0),sc,6,dim)
    man(d,shift(L('o_m'),-520,-20,1.12),16)
    over(d,text(txt,1150,950,ts,(255,222,54),18,scol=(20,14,16),osw=13,out=(255,255,255),shadow=14))
    ball(d,150,950,112,False)
    return d
if __name__=='__main__': save(C1(),'OC1')
