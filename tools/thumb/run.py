import json,subprocess,sys
def part(out,items,scale=1,bg=None):
    r=subprocess.run(['/tmp/part.sh',out,json.dumps({'items':items}),str(scale)],capture_output=True,text=True)
    if r.stdout.strip(): print(r.stdout[:400])
    if bg: subprocess.run(['convert',out,'-background',bg,'-flatten',out.replace('.png','.jpg')])
