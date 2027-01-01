import sys; sys.argv=['x']
from l3parts import *
L=[('ref','fan','fan','suit'),('b','reporter','reporter','hoodie'),('c','fergie','fergie','coatGrey'),('d','pep','pep','suitTie')]
its=[]
for i,w in enumerate(['fan','reporter','fergie','maradona','iniesta','benzema','ref']):
    its.append(nr(A(w,['hoodie','suitTie','tracksuit','jacketRed','suitGrey','hoodie','coatGrey'][i],None,140+i*270,1180,1.75,expr=['scared','shock','worried','gasp','scared','dread','shock'][i],look=[-.7,0],turn=-.1)))
part('/tmp/th/o_row.png',its,1,'#3377aa')
