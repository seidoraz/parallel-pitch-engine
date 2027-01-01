from n2 import *
def stad(d):
    d[:]=radial(1250,300,1500,(36,74,150),(6,12,38),.9)
    rng=np.random.default_rng(3); im=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(im)
    for i in range(1500):
        x=rng.integers(0,W); y=rng.integers(250,700); c=[(70,90,150),(150,40,60),(40,56,110),(190,170,90)][rng.integers(0,4)]; q.ellipse([x-9,y-9,x+9,y+9],fill=c+(120,))
    over(d,cv2.GaussianBlur(np.array(im).astype(np.float32),(0,0),3))
    for cx in (120,1000,1800): glow(d,cx,60,330,(225,238,255),.75)
    grass(d,790); return d
def mon2(d,cx,cy,w,h,t,size):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); R=lambda g,r,c:q.rounded_rectangle([(cx-w/2-g)*2,(cy-h/2-g)*2,(cx+w/2+g)*2,(cy+h/2+g)*2],r*2,fill=c)
    R(40,50,(20,14,16,255)); R(28,42,(228,234,244,255)); R(8,24,(20,14,16,255)); R(0,18,(8,18,24,255))
    for i in range(1,9): q.line([((cx-w/2+i*w/9)*2,(cy-h/2+6)*2),((cx-w/2+i*w/9)*2,(cy+h/2-6)*2)],fill=(20,50,56,255),width=5)
    for i in range(1,4): q.line([((cx-w/2+6)*2,(cy-h/2+i*h/4)*2),((cx+w/2-6)*2,(cy-h/2+i*h/4)*2)],fill=(20,50,56,255),width=5)
    yl=cy+h*.33
    for wd,c in ((60,(120,10,24,255)),(32,(255,46,62,255))): q.line([((cx-w/2+24)*2,yl*2),((cx+w/2-24)*2,yl*2)],fill=c,width=wd)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)); over(d,text(t,cx,int(cy-h*.10),size,(255,255,255),0,shadow=0))
def C3(t='NO TOUCH',sz=170):
    d=stad(np.zeros((H,W,3),np.float32)); d=vignette(d,.3)
    man(d,shift(L('z_u'),-350,70,1.14),15)
    over(d,text('7',470,985,210,(240,214,120),8,scol=(20,14,16),shadow=0))
    mon2(d,1410,262,850,360,t,sz)
    glow(d,1440,790,360,(255,214,80),.9)
    wire(d,[(1640,455),(1830,590),(1780,790),(1600,790)])
    ball(d,1450,790,200,False)
    return d
def C4():
    d=stad(np.zeros((H,W,3),np.float32)); d=vignette(d,.3)
    man(d,shift(L('z_d0'),420,60,1.05),14)
    man(d,shift(L('z_u'),-350,70,1.14),15)
    over(d,text('7',470,985,210,(240,214,120),8,scol=(20,14,16),shadow=0))
    ball(d,1180,810,150,False)
    bubble(d,960,130,640,190,(660,420),'MY GOAL!',122,0)
    over(d,text('8',1440,985,210,(240,214,120),8,scol=(20,14,16),shadow=0))
    return d
if __name__=='__main__': save(C3(),'NC3'); save(C4(),'NC4')
