from l4b import *
def arms(s,y0):
    rgb=s[...,:3]/255; h=cv2.cvtColor(rgb.astype(np.float32),cv2.COLOR_RGB2HSV); m=((h[...,0]>8)&(h[...,0]<36)&(h[...,1]>.28)&(h[...,2]>.35)&(s[...,3]>200)).astype(np.uint8); m[:y0]=0
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((23,23),np.uint8)); m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23))); a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)*255
    o=s.copy(); o[...,3]=np.minimum(a,s[...,3]); return o
def C(title_bg=0,sc=1.1):
    a,b=((30,150,190),(6,20,62)) if title_bg==0 else ((255,214,92),(240,120,40))
    d=radial(960,420,1300,a,b,.9); grass(d,820); d=vignette(d,.5); glow(d,470,470,620,(120,235,255),.55); glow(d,1500,470,620,(255,120,150),.5)
    r=shift(L('u_r0'),452,40,1.16); man(d,r,15)
    m0=shift(L('u_m1'),-292,-40,1.24); man(d,m0,15)
    bx,by,br=508,886,166
    glow(d,bx,by,330,(255,240,130),.75)
    over(d,m0) if 0 else None
    return d,m0,(bx,by,br)
def done(d,m0,b,txt='PASS IT!'):
    bx,by,br=b
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    for w,c in ((34,(20,14,16,255)),(20,(255,221,46,255))): q.ellipse([(bx-br-26)*2,(by-br-26)*2,(bx+br+26)*2,(by+br+26)*2],outline=c,width=w*2)
    ball(d,bx,by,br,False); over(d,arms(m0,760))
    tag(d,1050,500,520,300,'999',290)
    bubble(d,1050,136,610,196,(1404,372),txt,142,0); over(d,text('7',1560,850,210,(26,26,31),0,shadow=0,rot=-2))
    return d
if __name__=='__main__':
    for i in (0,):
        s=C(i); save(done(*s),f'LC{i}')
