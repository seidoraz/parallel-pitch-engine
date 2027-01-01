import sys; sys.argv=['x']
from l3parts import *
KV={'shirt':'#f3f5fa','shorts':'#1c2450','socks':'#1c2450','trim':'#aab4cc','crest':False}
for i,e in enumerate(['shout','rage','determined']):
    part(f'/tmp/th/p_ze{i}.png',[nr(A(mm,KV,None,960,2150,4.1,pose='idle',expr=e,look=[0,0],turn=0))],1,'#4477aa')
part('/tmp/th/p_st.png',[{'stand':{'y':900,'colors':['#ffffff','#e9ecf6','#cfd6ea','#7f63b8'],'hop':2.6}}],1,'#223')
part('/tmp/th/big_ra.png',[nr(A(rr,KP,None,960,2110,3.3,pose='armsUp',expr='rage'))],1,'#4477aa')
