from n9 import *
def strand(d,pts,w=17,halo=True):
    from scipy.interpolate import splprep,splev
    p=np.array(pts,float).T; tck,_=splprep(p,s=0,k=3); x,y=splev(np.linspace(0,1,420),tck)
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for g,col in ((10,(255,255,255,255)),(0,(30,21,18,255))):
        if g and not halo: continue
        for i,(a,b) in enumerate(zip(x,y)):
            r=max(w*(1-.78*i/419),4)+g; q.ellipse([(a-r)*2,(b-r)*2,(a+r)*2,(b+r)*2],fill=col)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def ticks(d,cx,cy,a0,a1,n,r0,r1):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for w,c in ((34,(20,14,16,255)),(18,(255,222,54,255))):
        for a in np.radians(np.linspace(a0,a1,n)): q.line([((cx+r0*np.cos(a))*2,(cy+r0*np.sin(a))*2),((cx+r1*np.cos(a))*2,(cy+r1*np.sin(a))*2)],fill=c,width=w)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def C8(r='z_h',t='NO TOUCH'):
    d=stad(np.zeros((H,W,3),np.float32)); d=cv2.GaussianBlur(d,(0,0),7); d=vignette(d*.86,.35)
    glow(d,430,300,560,(255,232,150),.5)
    H1=[(1236,300),(1190,150),(1066,72),(925,92),(836,168),(770,190),(688,262)]
    strand(d,H1,19); man(d,shift(L(r),350,60,1.06),16)
    ball(d,452,290,236,False); strand(d,H1,19,False)
    ticks(d,690,262,-75,40,4,64,112)
    tag(d,300,650,430,116,'SENSOR:',98,rot=4); stamp(d,500,815,880,204,t,184,4)
    return d
if __name__=='__main__': save(C8(),'NC8')
