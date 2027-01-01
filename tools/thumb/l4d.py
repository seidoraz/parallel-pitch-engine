import sys; sys.argv=['x']
from l3parts import *
SU={'shirt':'#1f2a44','shirt2':'#f4f4f4','shorts':'#1f2a44','socks':'#1f2a44','trim':'#6fb7ef','style':'suit'}
part('/tmp/th/s_m0.png',[nr(A(mm,SU,None,800,2150,4.0,pose='point',expr='smirk',look=[.9,.1],turn=.2))],1,'#4477aa')
part('/tmp/th/s_m1.png',[nr(A(mm,SU,None,800,2150,4.0,pose='crossed',expr='smirk',look=[.9,.1],turn=.2))],1,'#4477aa')
part('/tmp/th/s_r0.png',[nr(A(rr,KP,None,1100,2260,3.9,pose='crossed',expr='rage',look=[-.8,-.1],turn=-.2))],1,'#4477aa')
part('/tmp/th/s_r1.png',[nr(A(rr,KP,None,1100,2260,3.9,pose='crossed',expr='angry',look=[-.8,-.1],turn=-.2))],1,'#4477aa')
