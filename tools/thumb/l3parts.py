from l3base import *
import sys
KAG={**KA,'gloves':'#ff8a1e','longSleeves':False}
rr=R2(H5,jawW=1.0,chinW=.94,faceLen=1.03,chinLen=8,browW=7.8,browArch=8)
mm=M(16,-.5,18,15)
J={
 'gk':[nr(A(mm,KAG,None,620,2260,4.2,pose='handsOnHead',expr='gasp',look=[.8,0],turn=.16))],
 'ra':[nr(A(rr,KP,None,960,2110,3.3,pose='jump',expr='rage',look=[-.7,0],turn=-.2))],
 'rb':[nr(A(rr,KP,None,960,1700,2.5,pose='kick',expr='rage',look=[-.7,0],turn=-.2))],
 'rc':[nr(A(rr,KP,None,960,1700,2.5,pose='pointSky',expr='shout',look=[-.7,0],turn=-.2))],
 'rm':[nr(A(rr,KP,None,620,2400,4.0,pose='handsOnHead',expr='gasp',look=[.8,0],turn=.16))],
 'mm':[nr(A(mm,KA,None,960,2190,4.0,pose='handsOnHead',expr='gasp',look=[-.8,0],turn=-.16))],
}
if __name__=='__main__':
  for k in (sys.argv[1:] or J): part(f'/tmp/th/p_{k}.png',J[k],1,'#4477aa')
