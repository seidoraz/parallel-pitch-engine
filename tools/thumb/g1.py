import sys; sys.argv=['x']
from l3parts import *
def gk(c,t='#ffffff',g='#ffffff'): return {'shirt':c,'shorts':'#1b2030','socks':c,'trim':t,'gloves':g,'longSleeves':True,'crest':False}
C=['#ff8a1e','#29c46a','#ffd23f','#ff4f8b','#8a5cff','#1fc8d8','#e8404a','#b6e62e','#f4f6fa','#3a4256']
W=[('fan','scared'),('reporter','shock'),('ref','dread'),('benzema','scared'),('iniesta','shock'),('fan','focused'),('reporter','determined'),('ref','shock'),('benzema','focused'),('fan','shock')]
if __name__=='__main__':
  for i,(w,e) in enumerate(W):
      part(f'/tmp/th/k{i}.png',[nr(A(w,gk(C[i],'#ffffff' if i!=8 else '#3a4256',['#ffffff','#ffd23f','#ff8a1e'][i%3]),None,960,1480,2.3,pose='armsUp' if i==0 else ('gk' if i%2 else 'idle'),expr=e,look=[-.6,.35],turn=-.08))],1,'#3377aa')
