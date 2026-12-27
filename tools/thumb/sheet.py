import sys
from PIL import Image,ImageDraw,ImageFont
def mk(out,files,title="What If Messi AND Ronaldo Never Existed?"):
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15); n=len(files)
    for i,p in enumerate(files): Image.open(p).convert('RGB').resize((1280,720),Image.LANCZOS).save(f'{out}/{chr(65+i)}.jpg',quality=92)
    im=Image.new('RGB',(3*390,((n+2)//3)*300+20+130),(255,255,255)); d=ImageDraw.Draw(im)
    for i,p in enumerate(files):
        t=Image.open(p).convert('RGB').resize((360,203),Image.LANCZOS); x,y=15+(i%3)*390,15+(i//3)*300; im.paste(t,(x,y)); d.text((x,y+212),f'{chr(65+i)}   {title}'[:44],font=f,fill=(15,15,15)); d.text((x,y+234),'     Parallel Pitch',font=f,fill=(110,110,110))
    y=((n+2)//3)*300+20
    for i,p in enumerate(files): im.paste(Image.open(p).convert('RGB').resize((168,94),Image.LANCZOS),(15+i*188,y)); d.text((15+i*188,y+98),chr(65+i),font=f,fill=(0,0,0))
    im.save(f'{out}/phone_feed.png')
old="/home/claude/parallel-pitch-engine/out/Messi Ronaldo thumbnail v2.jpg"
if __name__=='__main__':
    mk('/tmp/pick/one',['f2.jpg',old,'f6b.jpg','f1.jpg','f3.jpg','f3c.jpg'])
    mk('/tmp/pick/two',['f3c.jpg','f1.jpg','f3.jpg',old,'f2.jpg','f6b.jpg'])
