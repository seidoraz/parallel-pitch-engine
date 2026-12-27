import sys
from PIL import Image,ImageDraw,ImageFont
def feeds(src,out):
    im=Image.open(src).convert('RGB'); o=Image.new('RGB',(800,440),(255,255,255)); d=ImageDraw.Draw(o); d.rectangle([400,0,800,440],fill=(15,15,15))
    for x in (20,420):
        y=16
        for w,bw,bh,m,fs in ((360,34,17,7,12),(168,28,13,4,10),(120,24,12,3,9)):
            f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',fs); h=round(w*9/16); t=im.resize((w,h),Image.LANCZOS); o.paste(t,(x,y)); d.rounded_rectangle([x+w-m-bw,y+h-m-bh,x+w-m,y+h-m],3,fill=(0,0,0)); d.text((x+w-m-bw/2,y+h-m-bh/2),'4:07',font=f,anchor='mm',fill=(255,255,255)); y+=h+22
    o.save(out)
if __name__=='__main__': feeds(sys.argv[1],sys.argv[2])
