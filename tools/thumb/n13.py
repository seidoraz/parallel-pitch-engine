from n11 import *
def C10(t='NO TOUCH'):
    d=stad(np.zeros((H,W,3),np.float32)); d=cv2.GaussianBlur(d,(0,0),7); d=vignette(d*.86,.35)
    glow(d,800,230,520,(255,232,150),.55)
    S=[(1308,340),(1276,214),(1200,120),(1096,104),(972,196)]
    strand(d,S,17); man(d,shift(L('z_j'),330,20,1.04),16)
    ball(d,800,318,214,False); strand(d,S,17,False); ring(d,980,192,92,20)
    tag(d,300,640,430,116,'SENSOR:',98,rot=4); stamp(d,500,805,880,204,t,184,4)
    return d
if __name__=='__main__': save(C10(),'NC10')
