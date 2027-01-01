from n7 import *
def hair(d,p0,p1,p2,p3,w=17,halo=True):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im); p=np.array([p0,p1,p2,p3],float); t=np.linspace(0,1,220)[:,None]; c=(1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
    for g,col in ((11,(255,255,255,255)),(0,(28,20,18,255))):
        if g and not halo: continue
        for i,(x,y) in enumerate(c):
            r=(w*(1-.62*i/219))+g; q.ellipse([(x-r)*2,(y-r)*2,(x+r)*2,(y+r)*2],fill=col)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def C7(t='NO TOUCH'):
    d=stad(np.zeros((H,W,3),np.float32)); d=cv2.GaussianBlur(d,(0,0),7); d=vignette(d*.86,.35)
    glow(d,1420,300,620,(255,232,150),.55)
    hair(d,(560,300),(560,10),(920,-10),(1166,270),21)
    man(d,shift(L('z_g'),-420,150,1.0),16)
    ball(d,1400,300,256,False)
    hair(d,(560,300),(560,10),(920,-10),(1166,270),21,False)
    ring(d,1146,272,108,22)
    tag(d,1130,655,400,108,'SENSOR:',90,rot=4)
    stamp(d,1330,812,880,196,t,178,4)
    return d
if __name__=='__main__': save(C7(),'NC7')
