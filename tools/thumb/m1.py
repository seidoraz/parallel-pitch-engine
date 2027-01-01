import sys; sys.argv=['x']
from l3parts import *
KM={'shirt':'#24408f','shirt2':'#1b3278','pattern':'stripes','shorts':'#15151a','socks':'#ffffff','trim':'#dfe6f5','numberColor':'#d9dde6','crest':False}
VE={'shirt':'#f2efe6','shorts':'#5a4632','socks':'#5a4632','trim':'#b5382c','crest':False}
L=[('m0','maradona','smirk','idle',[.1,0],0),('m1','maradona','joy','handOfGod',[.2,-.4],.1),('m2','maradona','smirk','presenting',[0,0],0)]
for n,w,e,p,l,t in L:
    try: part(f'/tmp/th/x_{n}.png',[nr(A(w,KM,None,900,2150,4.0,pose=p,expr=e,look=l,turn=t))],1,'#aa7744')
    except Exception as ex: print(n,str(ex)[:200])
