from run import part
from parts5 import *
import copy,cv2,numpy as np
H5={'quiff':24,'quiffDir':.95,'top':16,'front':17,'sides':0,'texture':'smooth','recede':.45,'peak':.25,'part':-.6,'fade':True}
def R2(h,**f): r=copy.deepcopy(R(h)); r['patch']['face'].update(f); return r
SIL={'base':'messi','patch':{'hair':{'top':12,'front':10,'sides':7,'back':8,'length':44,'locks':[],'quiff':18,'quiffDir':.9,'recede':0,'texture':'smooth'},'beard':{'style':'none'},'face':{'earOut':.7,'earSize':.85,'jawW':1.0,'chinW':1.0,'faceLen':1.02},'body':{'height':1.0,'build':1.02}}}
def nr(i): i=dict(i); i['rim']=False; return i
def down2(a,b):
    s=cv2.imread(f'/tmp/th/{a}.png',-1); m=s.astype(np.float32); m[...,:3]*=m[...,3:4]/255; q=cv2.resize(m,(1920,1080),interpolation=cv2.INTER_AREA); al=np.maximum(q[...,3:4],1)/255; q[...,:3]=np.clip(q[...,:3]/al,0,255); cv2.imwrite(f'/tmp/th/{b}.png',q.astype(np.uint8))
