import cv2,numpy as np,os,glob
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
O='/home/claude/quiz/public/assets/rules/';os.makedirs(O,exist_ok=True)
# puffy snow: turn the outline into a soft heap and light it from the top left
a=np.asarray(Image.open('out/snowcap.png'))[...,3].astype(np.float32)/255
a=gf(a,7);a=np.clip((a-.42)/.16,0,1)
d=edt(a>.5);h=np.sqrt(1-(1-np.clip(d/62,0,1))**2)*62;h=gf(h,7)+gf(np.random.default_rng(3).normal(0,1,h.shape),16)*26
gy,gx=np.gradient(h);n=np.dstack([-gx,-gy,np.ones_like(h)*.85]);n/=np.linalg.norm(n,axis=2,keepdims=True)
l=np.array([-.35,-.68,.64]);l/=np.linalg.norm(l);t=np.clip((n@l)*.72+.36,0,1)[...,None]
c=np.array([120,158,222])*(1-t)+np.array([255,255,255])*t
im=Image.fromarray(np.dstack([c,a*255]).clip(0,255).astype(np.uint8),'RGBA');bb=im.getbbox();im=im.crop(bb);im=im.resize((520,int(520*im.height/im.width)),Image.LANCZOS);im.save('out/snowcap2.png');im.save(O+'snowcap.webp',quality=88);print('cap',im.size)
def tint(f,sel,ramp):
    im=np.asarray(Image.open(f'out/{f}.png')).astype(np.float32);rgb=im[...,:3]/255;hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV);w=gf(sel(hsv).astype(np.float32)*(im[...,3]>8),1.0)[...,None]
    yy=np.linspace(0,1,im.shape[0])[:,None]*np.ones(im.shape[1]);new=ramp(yy,hsv[...,2],hsv[...,1]);im[...,:3]=(rgb*(1-w)+new*w).clip(0,1)*255;Image.fromarray(im.astype(np.uint8)).save(f'out/{f}-t.png')
mix=lambda a,b,t:np.array(a)/255*(1-t[...,None])+np.array(b)/255*t[...,None]
tint('garland',lambda h:(h[...,0]>85)&(h[...,0]<165)&(h[...,1]<.42)&(h[...,2]>.4),lambda y,v,s:mix((10,70,36),(46,150,74),np.clip((v-.35)/.5,0,1)))
tint('streak',lambda h:((h[...,0]<48)|(h[...,0]>352))&~((h[...,2]<.86)&(h[...,1]>.72)),lambda y,v,s:np.zeros(y.shape+(3,)))
src=np.asarray(Image.open('out/streak.png')).astype(np.float32);hsv=cv2.cvtColor(src[...,:3]/255,cv2.COLOR_RGB2HSV);three=(hsv[...,2]<.84)&((hsv[...,0]>345)|(hsv[...,0]<6))&(hsv[...,1]>.6);inner=gf(((hsv[...,0]>22)&(hsv[...,0]<60)).astype(np.float32),1.2);three=gf(three.astype(np.float32),.8)
H,Wd=src.shape[:2];y=(np.linspace(0,1,H)[:,None]*np.ones(Wd));sh=np.clip((1-hsv[...,1])*.9-.32,-.12,.3)[...,None]
out=mix((255,120,24),(222,30,14),np.clip((y-.05)/.95,0,1))+sh*.7;inn=mix((255,150,20),(255,226,96),np.clip((y-.3)/.6,0,1))+sh*.5
col=out*(1-inner[...,None])+inn*inner[...,None];col=col*(1-three[...,None])+src[...,:3]/255*three[...,None];src[...,:3]=col.clip(0,1)*255;Image.fromarray(src.astype(np.uint8)).save('out/streak-t.png')
os.replace('out/garland-t.png','out/garland_.png');os.replace('out/streak-t.png','out/streak_.png')
P=lambda f:f'out/{f}_.png' if os.path.exists(f'out/{f}_.png') else f'out/{f}.png'
from PIL import ImageEnhance as IE
for f in ('garland','lights-1','lights-2'): (lambda x:x if f=='garland' else IE.Color(x).enhance(1.75))(Image.open(P(f)).resize((2200,330),Image.LANCZOS)).save(O+f+'.webp',quality=80,alpha_quality=85,method=6)
for f in glob.glob('out/*.png'):
    k=os.path.basename(f)[:-4]
    if k in('garland_','streak_','garland','lights-1','lights-2','snowcap','snowcap2'):continue
    Image.open(P(k)).resize((360,360),Image.LANCZOS).save(O+k+'.webp',quality=86,method=6)
s=Image.new('RGBA',(24*260,260))
for i in range(24): s.paste(Image.open(f'coin/{i}.png').resize((260,260),Image.LANCZOS),(i*260,0))
s.save(O+'coin-spin.webp',quality=80,method=6)
bg=Image.new('RGB',(1600,700),(18,28,96))
for f in ('garland','lights-1','lights-2'):
    x=Image.open(P(f)).resize((1600,240));bg.paste(x,(0,0),x)
bg.paste(im,(20,300),im);x=Image.open(P('streak'));bg.paste(x,(620,260),x);bg.save('deco.png')
