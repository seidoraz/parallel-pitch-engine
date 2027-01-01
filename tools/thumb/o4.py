import sys; sys.argv=['x']
from l3parts import *
from o2 import jac,P
part('/tmp/th/o_r.png',[nr(A(mm,'argentina2022',None,900,1180,2.35,pose='run',expr='smirk',look=[.5,0],turn=.2))],1,'#3377aa')
part('/tmp/th/o_k.png',[nr(A(mm,'argentina2022',None,900,1180,2.35,pose='kick',expr='joy',look=[.5,0],turn=.2))],1,'#3377aa')
for n,w,k,e in [('f0','fan',jac('#ff8a1e','#fff36b'),'shock'),('f1','benzema',jac('#ffd23f','#2b2f3a','hoodie'),'shock'),('f2','ref',jac('#2f9e5a'),'scared')]:
    part(f'/tmp/th/{n}.png',[nr(A(w,k,None,960,1100,1.9,pose='armsUp',expr=e,look=[.6,0],turn=.1))],1,'#3377aa')
