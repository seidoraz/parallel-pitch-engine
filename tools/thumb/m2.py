import sys; sys.argv=['x']
from l3parts import *
KM={'shirt':'#24408f','shirt2':'#1b3278','pattern':'stripes','shorts':'#15151a','socks':'#ffffff','trim':'#dfe6f5','numberColor':'#d9dde6','crest':False}
VE={'shirt':'#f4ead2','shorts':'#5a4632','socks':'#5a4632','trim':'#b5382c','crest':False}
S={'base':'maradona','patch':{'hair':{'top':10,'front':8,'sides':6,'back':6,'length':10,'texture':'smooth','recede':.5,'color':'#1d1714'},'beard':{'style':'moustache','thick':15,'color':'#1d1714'},'face':{'skin':'#c98d5f','cheekW':1.16,'jawW':1.16,'chinW':1.12,'age':.5},'body':{'height':.95,'build':1.25}}}
L=[('a0','maradona',KM,'joy','fistPump',[.2,-.4],.1),('a1','maradona',KM,'joy','armsUp',[.1,-.4],.05),('s0',S,VE,'gasp','handsOnHead',[-.7,.1],-.12),('s1',S,VE,'scared','handsOnHead',[-.7,.1],-.12)]
for n,w,k,e,p,l,t in L:
    try: part(f'/tmp/th/y_{n}.png',[nr(A(w,k,None,960,2150,4.0,pose=p,expr=e,look=l,turn=t))],1,'#aa7744')
    except Exception as ex: print(n,str(ex)[:200])
