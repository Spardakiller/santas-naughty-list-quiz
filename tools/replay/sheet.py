import sys,glob
from PIL import Image,ImageDraw
d=sys.argv[1];fs=sorted(glob.glob(d+'/*.png'));sel=sys.argv[3:] and sys.argv[3].split(',');fs=[f for f in fs if not sel or any(s in f for s in sel)]
cw=int(sys.argv[4]) if len(sys.argv)>4 else 640;C=3 if cw<800 else 2;ch=cw*9//16;o=Image.new('RGB',(C*(cw+6),((len(fs)+C-1)//C)*(ch+6)))
for i,f in enumerate(fs):
    x=Image.open(f).convert('RGB').resize((cw,ch),Image.LANCZOS);ImageDraw.Draw(x).text((4,ch-12),f.split('/')[-1][:-4],fill=(255,255,0));o.paste(x,((i%C)*(cw+6),(i//C)*(ch+6)))
o.save(sys.argv[2])
