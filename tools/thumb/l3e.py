import sys; sys.argv=['x']
from l3parts import *
KRM={'shirt':'#f5f7fc','shorts':'#f5f7fc','socks':'#f5f7fc','trim':'#5b3fa0','crest':False}
KBA={'shirt':'#1f3f9c','shirt2':'#a8123c','pattern':'stripes','shorts':'#1f2f7c','socks':'#1f2f7c','trim':'#f2c230','crest':False}
part('/tmp/th/p_rw.png',[nr(A(rr,KRM,None,620,2400,4.0,pose='handsOnHead',expr='gasp',look=[.8,0],turn=.16))],1,'#4477aa')
part('/tmp/th/p_mb.png',[nr(A(mm,KBA,None,960,2190,4.0,pose='handsOnHead',expr='gasp',look=[-.8,0],turn=-.16))],1,'#4477aa')
