from l3A import *
def bubble(d,cx,cy,w,h,tip,t,size,rot=0):
    im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(im)
    def sh(g,c): q.rounded_rectangle([(cx-w/2-g)*2,(cy-h/2-g)*2,(cx+w/2+g)*2,(cy+h/2+g)*2],(h/2)*1.5,fill=c); q.polygon([((cx-w*.16-g)*2,(cy+h*.3)*2),((cx+w*.10+g)*2,(cy+h*.3)*2),((tip[0])*2,(tip[1]+g*1.6)*2)],fill=c)
    sh(11,(20,14,16,255)); sh(0,(255,255,255,255)); over(d,np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)); over(d,text(t,cx,cy+2,size,(226,20,40),0,shadow=0,rot=rot))
def B():
    d=radial(560,480,1300,(255,206,92),(226,96,30),.9); rays(d,520,520,24,(255,255,255),.16,r=1700)
    # mirror
    mk=Image.new('L',(W*2,H*2),0); q=ImageDraw.Draw(mk); q.rounded_rectangle([1040*2,46*2,1880*2,1180*2],120,fill=255); mk=np.array(mk.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    fr=np.zeros((H,W,4),np.float32); fr[...,3]=mk*255; 
    over(d,stroke(fr,62,(20,14,16))); g=stroke(fr,50,(240,246,255)); over(d,g); over(d,stroke(fr,12,(20,14,16)))
    c=radial(1460,420,1000,(190,236,255),(70,140,214),.9); rays(c,1460,470,22,(255,255,255),.22,r=1400)
    s=shift(load('mm'),500,40,1.02); man(c,s,12)
    for a,wd,k in ((1180,70,.30),(1290,26,.26)):
        m=np.clip(1-np.abs((x+(y-540)*.55)-a-300)/wd*1.0,0,1)>0; c=c*(1-m[...,None]*k*.55)+255*(m[...,None]*k*.55)
    d=d*(1-mk[...,None])+c*mk[...,None]
    man(d,shift(load('rm'),-170,70,1.04),14)
    over(d,text('7',470,985,170,(255,214,51),8,shadow=0,rot=2)); 
    bubble(d,905,140,640,200,(690,430),"I'M MESSI?!",104,0)
    return d
if __name__=='__main__': save(B(),'LB1')
