import sys; sys.argv=['x']
from l3parts import *
BR={'base':'messi','patch':{'hair':{'top':13,'front':12,'sides':5,'back':6,'length':12,'locks':[],'quiff':14,'quiffDir':.8,'recede':.25,'texture':'smooth','color':'#2a1d16'},'beard':{'style':'stubble','thick':4,'color':'#2f2018'},'face':{'skin':'#e0ad86','jawW':.96,'chinW':.95,'faceLen':1.1,'cheekW':.94},'body':{'height':1.02,'build':.98,'tattoo':False}}}
for n,e,p,l,t in [('0','smirk','idle',[-.3,0],-.12)]:
    try: part(f'/tmp/th/z_d{n}.png',[nr(A(BR,KP,None,1000,2230,4.0,pose=p,expr=e,look=l,turn=t))],1,'#3377aa')
    except Exception as ex: print(n,str(ex)[:300])
