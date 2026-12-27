from run import part
RO={'base':'ronaldo','patch':{'face':{'jawW':.98,'chinW':1.0,'chinLen':10,'chinFwd':.5,'faceLen':1.02,'nasolabial':.22},'hair':{'color':'#1b1310','color2':'#6a4a2c','quiff':24,'quiffDir':.4,'top':18,'front':14,'texture':'spiky','sides':3,'fade':False}}}
RB={'base':'ronaldo','patch':{'face':{'jawW':.96,'chinW':.98,'chinLen':12,'chinFwd':.5,'faceLen':1.0,'nasolabial':.22,'eyeW':18.5},'hair':{'quiff':26,'quiffDir':.6,'top':15,'texture':'smooth','sides':1}}}
ME={'base':'messi','patch':{'hair':{'top':14,'front':14,'locks':[{'th':-.45,'len':10,'dir':1.3,'w':18},{'th':-.2,'len':8,'dir':1.4,'w':18}],'quiff':14,'quiffDir':.8,'sides':3},'beard':{'thick':7,'color':'#74492b'},'face':{'eyeW':18.5,'eyeH':12.5}}}
def A(who,kit,n,x,y,s,pose='idle',expr='shock',**k):
    act={'t':0,'pose':pose,'expr':expr}
    if 'look' in k: act['look']=k.pop('look')
    return {'a':dict(who=who,kit=kit,number=n,x=x,y=y,scale=s,acts=[act],**k)}
if __name__=='__main__':
    its=[]
    for i,(w,e) in enumerate([(ME,'shock'),(ME,'scared'),(ME,'cry')]): its.append(A(w,'argentina2022',10,180+i*320,1290,2.0,expr=e))
    for i,(w,e) in enumerate([(RO,'shock'),(RB,'shock'),(RB,'cry')]): its.append(A(w,'portugal',7,1140+i*320,1350,1.8,expr=e))
    part('/tmp/th/c.png',its,1,'#8fb7dd')
    part('/tmp/th/d.png',[{'stand':{'y':520,'colors':['#75aadb','#ffffff','#c8102e'],'hop':2.6}},{'prop':'gold','x':400,'y':560,'s':3},{'prop':'wc','x':960,'y':900,'s':4},{'prop':'rubber','x':1500,'y':500,'s':3,'r':-30}],1,'#223')
