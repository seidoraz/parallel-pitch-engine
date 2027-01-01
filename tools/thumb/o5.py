import sys; sys.argv=['x']
from l3parts import *
for e in ('grin','sly','confident'):
    try: part(f'/tmp/th/o_{e}.png',[nr(A(mm,'argentina2022',None,960,2040,3.7,pose='hips',expr=e,look=[.5,0],turn=.14))],1,'#3377aa')
    except Exception as x: print(e,str(x)[:100])
