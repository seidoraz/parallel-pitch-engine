from run import part
from c import A
import sys
KA={'shirt':'#8fd0ff','shirt2':'#ffffff','pattern':'stripes','shorts':'#111111','socks':'#111111','trim':'#c8a24a','crest':False}
KP={'shirt':'#c4122e','shorts':'#0f5132','socks':'#b0102a','trim':'#0f5132','crest':False}
def M(q=23,d=-.45,top=16,fr=14,mo=.4,**h): return {'base':'messi','patch':{'face':{'eyeW':18.5,'eyeH':12.5,'browW':7.5,'nasolabial':.35},'hair':{'quiff':q,'quiffDir':d,'top':top,'front':fr,'sides':2,'locks':[],'recede':.3,**h},'beard':{'thick':7,'color':'#74492b','moustache':mo}}}
F={'jawW':1.04,'chinW':1.04,'chinLen':4,'chinFwd':.55,'faceLen':.97,'nasolabial':.3,'cheekbones':1.0,'browW':10,'browArch':7,'browLen':42,'eyeW':18.5,'eyeH':12.5}
H4={'quiff':34,'quiffDir':.7,'top':13,'front':16,'sides':0,'texture':'smooth','recede':.4,'part':-.55,'fade':True}
H6={'quiff':40,'quiffDir':.2,'top':10,'front':10,'sides':0,'recede':.5,'peak':.5,'texture':'smooth','fade':True}
H3={'quiff':18,'quiffDir':.8,'top':20,'front':18,'sides':1,'texture':'spiky','recede':.45,'fade':True,'hairline':-80}
def R(h): return {'base':'ronaldo','patch':{'face':F,'hair':h}}
if __name__=='__main__':
    its=[]
    for i,(h,e) in enumerate([(H4,'rage'),(H6,'rage'),(H3,'rage')]): its.append(A(R(h),KP,None,200+i*330,1330,2.0,expr=e,look=[-.55,0],turn=-.16))
    for i,(m,e) in enumerate([(M(),'gasp'),(M(18,-.8,20,16),'gasp'),(M(20,.6,18,14,.0),'gasp')]): its.append(A(m,KA,None,1180+i*300,1230,2.0,expr=e,look=[.7,0],turn=.16))
    part('/tmp/th/k.png',its,1,'#1b4fa8')
