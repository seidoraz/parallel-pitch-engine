from n4 import *
def ring(d,cx,cy,r,w=20,col=(255,222,54)):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for e,c in ((9,(20,14,16,255)),(0,col+(255,))): q.ellipse([(cx-r-e)*2,(cy-r-e)*2,(cx+r+e)*2,(cy+r+e)*2],outline=c,width=(w+2*e)*2)
    over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32))
def C5(t='NO TOUCH?'):
    d=stad(np.zeros((H,W,3),np.float32)); d=vignette(d,.3)
    man(d,shift(L('z_e'),-330,10,1.06),15)
    over(d,text('7',520,1010,170,(240,214,120),8,scol=(20,14,16),shadow=0))
    glow(d,1010,190,380,(255,232,150),.7)
    ball(d,1010,205,150,False)
    ring(d,822,250,92,18)
    stamp(d,1400,610,900,240,t,172,-7)
    return d
if __name__=='__main__': save(C5(),'NC5')
