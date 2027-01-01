import sys; sys.argv=['x']
from l3parts import *
from g1 import gk
for n,w,c,e,g in [('q0','fan','#ff8a1e','scared','#fff'),('q1','benzema','#29c46a','shock','#fff'),('q2','ref','#ff4f8b','scared','#fff'),('q3','fan','#8a5cff','shock','#fff')]:
    part(f'/tmp/th/{n}.png',[nr(A(w,gk(c),None,960,1500,2.4,pose='idle',expr=e,look=[-.75,.25],turn=-.08))],1,'#3377aa')
for e in ('focused','determined','sly'):
    part(f'/tmp/th/o_{e}.png',[nr(A(mm,'argentina2022',None,960,2060,3.9,pose='hips',expr=e,look=[.75,-.35],turn=.18))],1,'#3377aa')
