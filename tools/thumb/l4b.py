from l3B import *
def goalc(d,x0,x1,y0,y1):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    dx=(x1-x0)*.1; 
    for i in range(0,25):
        u=i/24; q.line([((x0+u*(x1-x0))*2,y0*2),((x0+dx+u*(x1-x0-2*dx))*2,(y0+(y1-y0)*.34)*2)],fill=(240,246,255,150),width=5); q.line([((x0+dx+u*(x1-x0-2*dx))*2,(y0+(y1-y0)*.34)*2),((x0+dx+u*(x1-x0-2*dx))*2,(y1-26)*2)],fill=(240,246,255,150),width=5)
    for j in range(0,14):
        v=j/13; yy=y0+(y1-y0)*.34+v*((y1-26)-(y0+(y1-y0)*.34)); q.line([((x0+dx)*2,yy*2),((x1-dx)*2,yy*2)],fill=(240,246,255,150),width=5)
        q.line([(x0*2,(y0+v*(y1-y0))*2),((x0+dx)*2,(y0+(y1-y0)*.34+v*((y1-26)-(y0+(y1-y0)*.34)))*2)],fill=(240,246,255,150),width=5); q.line([(x1*2,(y0+v*(y1-y0))*2),((x1-dx)*2,(y0+(y1-y0)*.34+v*((y1-26)-(y0+(y1-y0)*.34)))*2)],fill=(240,246,255,150),width=5)
    for w,c in ((60,(20,14,16,255)),(42,(255,255,255,255))):
        q.line([(x0*2,y1*2),(x0*2,y0*2),(x1*2,y0*2),(x1*2,y1*2)],fill=c,width=w,joint='curve')
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)); return d
def tag(d,cx,cy,w,h,t,size,bg=(20,14,16),fg=(255,221,46),rot=0):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); q.rounded_rectangle([(cx-w/2-9)*2,(cy-h/2-9)*2,(cx+w/2+9)*2,(cy+h/2+9)*2],44,fill=(255,255,255,255)); q.rounded_rectangle([(cx-w/2)*2,(cy-h/2)*2,(cx+w/2)*2,(cy+h/2)*2],34,fill=bg+(255,))
    im=im.resize((W,H),Image.LANCZOS).rotate(rot,center=(cx,cy),resample=Image.BICUBIC); over(d,np.array(im).astype(np.float32)); over(d,text(t,cx,cy+2,size,fg,0,shadow=0,rot=rot))
def L(n):
    a=cv2.imread(f'/tmp/th/{n}.png',-1).astype(np.float32); return np.dstack([a[...,2::-1],a[...,3]])
def P(r='q_rs',cnt=True,txt='PASS IT!'):
    d=sky((70,170,255),(14,70,190)); grass(d,640); goalc(d,610,1290,236,690)
    if cnt: tag(d,950,520,330,190,'999',176)
    man(d,shift(L(r),462,64,1.12),14); man(d,shift(L('q_m0'),-350,60,1.12),14)
    over(d,text('10',410,935,210,(26,26,31),0,shadow=0,rot=2)); over(d,text('7',1612,945,210,(26,26,31),0,shadow=0,rot=-2))
    sh=np.zeros((H,W,4),np.float32); sh[...,3]=np.clip(1-np.hypot((x-842)/190,(y-1035)/34),0,1)*190; over(d,sh)
    ball(d,842,905,132,False)
    bubble(d,965,128,600,196,(1345,392),txt,138,0)
    return d
if __name__=='__main__': save(P('q_rs'),'LP2'); save(P('q_rp'),'LP3')
