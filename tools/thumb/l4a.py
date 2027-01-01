import sys; sys.argv=['x']
from l3parts import *
MIA={'shirt':'#f9a8c9','shorts':'#1a1a1f','socks':'#f9a8c9','trim':'#1a1a1f','numberColor':'#1a1a1f','crest':False}
S={}
for i,(p,e) in enumerate([('idle','smirk'),('think','think'),('hips','smirk'),('shrug','worried')]):
    try: part(f'/tmp/th/q_m{i}.png',[nr(A(mm,MIA,None,800,2150,4.0,pose=p,expr=e,look=[.9,.1],turn=.2))],1,'#4477aa')
    except Exception as ex: print('m',i,ex)
for i,(p,e) in enumerate([('armsOut','rage'),('plead','shout'),('presenting','rage'),('pointDown','rage')]):
    try: part(f'/tmp/th/q_r{i}.png',[nr(A(rr,MIA,None,1100,2260,3.9,pose=p,expr=e,look=[-.8,.15],turn=-.2))],1,'#4477aa')
    except Exception as ex: print('r',i,ex)
