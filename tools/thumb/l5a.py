import sys; sys.argv=['x']
from l3parts import *
MIA={'shirt':'#f9a8c9','shorts':'#1a1a1f','socks':'#f9a8c9','trim':'#1a1a1f','numberColor':'#1a1a1f','crest':False}
part('/tmp/th/u_m0.png',[nr(A(mm,MIA,None,800,2150,4.0,pose='crossed',expr='smirk',look=[-.7,.05],turn=-.06))],1,'#4477aa')
part('/tmp/th/u_m1.png',[nr(A(mm,MIA,None,800,2150,4.0,pose='hug',expr='smirk',look=[-.7,.05],turn=-.06))],1,'#4477aa')
part('/tmp/th/u_r0.png',[nr(A(rr,MIA,None,1100,2260,3.9,pose='idle',expr='rage',look=[-.85,.2],turn=-.24))],1,'#4477aa')
part('/tmp/th/u_r1.png',[nr(A(rr,MIA,None,1100,2260,3.9,pose='point',expr='rage',look=[-.85,.2],turn=-.24))],1,'#4477aa')
