import sys; sys.argv=['x']
from l3parts import *
from g1 import gk
W=[('r0','fan','scared'),('r1','benzema','shock'),('r2','ref','scared'),('r3','reporter','shock'),('r4','fan','shock'),('r5','ref','shock'),('r6','benzema','scared'),('r7','reporter','scared'),('r8','iniesta','shock')]
for n,w,e in W: part(f'/tmp/th/{n}.png',[nr(A(w,gk('#ff7a14','#fff'),None,960,1500,2.4,pose='idle',expr=e,look=[-.55,-.5],turn=-.06))],1,'#3377aa')
