from PIL import Image,ImageDraw,ImageFont
var=Image.open('/tmp/w54/thumbs.jpg').convert('RGB'); w,h=var.size; var=var.crop((18,int(h*.523),w-8,int(h*.985)))
goat=Image.open('/home/claude/parallel-pitch-engine/out/Messi Ronaldo thumbnail v2.jpg').convert('RGB')
cards=[('1',Image.open('/tmp/th/MV3.jpg'),'This Market-Stall Shirt Sold for $9,300,000'),('2',var,'What If VAR Existed at Every World Cup?'),('3',Image.open('/tmp/th/MV1.jpg'),'This Market-Stall Shirt Sold for $9,300,000'),('4',goat,'What If Messi AND Ronaldo Never Existed?')]
o=Image.new('RGB',(760,4*176+20),(15,15,15)); d=ImageDraw.Draw(o); B='/usr/share/fonts/truetype/dejavu/DejaVuSans'; f=ImageFont.truetype(B+'-Bold.ttf',23); g=ImageFont.truetype(B+'.ttf',17)
for i,(n,im,t) in enumerate(cards):
    y=16+i*176; o.paste(im.resize((272,153),Image.LANCZOS),(14,y)); d.rounded_rectangle([14+222,y+125,14+266,y+148],4,fill=(0,0,0)); d.text((258,y+136),'7:12',font=g,anchor='mm',fill=(255,255,255))
    ln=['']
    for q in t.split():
        if d.textlength((ln[-1]+' '+q).strip(),font=f)>430: ln.append(q)
        else: ln[-1]=(ln[-1]+' '+q).strip()
    for j,l in enumerate(ln[:3]): d.text((304,y+6+j*31),l,font=f,fill=(241,241,241))
    d.text((304,y+14+len(ln)*31),f'Card {n}  ·  small football channel  ·  1 day ago',font=ImageFont.truetype(B+'.ttf',15),fill=(170,170,170))
o.save('/tmp/th/cards11.png')
