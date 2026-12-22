# The snowball that hits a player's phone: a flying ball and the splat it leaves. Drawn as a soft heap lit from the top left.
import numpy as np, cv2, os
from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/assets/rules/');rng=np.random.default_rng(12)
def heap(mask,puff,grain,name,size,q=84,round_=False):
    a=cv2.GaussianBlur(mask,(0,0),7);a=np.clip((a-.42)/.16,0,1)
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)
    h=np.sqrt(1-(1-np.clip(d/puff,0,1))**2)*puff
    if round_: # a true ball, not a heap
        yy,xx=np.mgrid[:h.shape[0],:h.shape[1]];h=np.sqrt(np.clip(puff**2-(xx-350)**2-(yy-350)**2,0,None))
    n1=cv2.GaussianBlur(rng.normal(0,1,h.shape).astype(np.float32),(0,0),17);n2=cv2.GaussianBlur(rng.normal(0,1,h.shape).astype(np.float32),(0,0),5)
    h=cv2.GaussianBlur(h.astype(np.float32),(0,0),6)+n1*17*grain+n2*2.4*grain
    gy,gx=np.gradient(h);n=np.dstack([-gx,-gy,np.full_like(h,.85)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    l=np.array([-.35,-.68,.64]);l/=np.linalg.norm(l);t=np.clip((n@l)*.72+.38,0,1)[...,None]
    c=np.array([112,156,224])*(1-t)+np.array([255,255,255])*t
    im=Image.fromarray(np.dstack([c,a*255]).clip(0,255).astype(np.uint8),'RGBA');im=im.crop(im.getbbox());im=im.resize((size,round(size*im.height/im.width)),Image.LANCZOS)
    im.save(O+name,quality=q,method=6);print(name,im.size,os.path.getsize(O+name))
W,H=1400,1150;m=np.zeros((H,W),np.float32);C=(700,490);cv2.ellipse(m,C,(405,300),0,0,360,1,-1)
for k in range(17): # arms flung outwards, each ending in a blob, with a few loose lumps beyond
    a=k/17*2*np.pi+rng.uniform(-.12,.12);r=rng.uniform(1.04,1.27);w=int(rng.uniform(26,52))
    e=(int(C[0]+405*r*np.cos(a)),int(C[1]+300*r*np.sin(a)));s=(int(C[0]+330*np.cos(a)),int(C[1]+240*np.sin(a)))
    for i in range(30):
        f=i/29;cv2.circle(m,(int(s[0]+(e[0]-s[0])*f),int(s[1]+(e[1]-s[1])*f)),int(w*(1.9-1.25*f if f<.8 else .9+.1*f)),1,-1)
    if k%3==0:
        q=r+.17;cv2.circle(m,(int(C[0]+405*q*np.cos(a)),int(C[1]+300*q*np.sin(a))),int(w*.5)+6,1,-1)
for x,l,w in((530,230,30),(710,300,36),(870,215,26)): # drips
    for i in range(40): f=i/39;cv2.circle(m,(x,int(660+l*f)),int(w*(1.2-.4*f) if f<.85 else w*1.05),1,-1)
heap(m,95,1.0,'splat.webp',820)
b=np.zeros((700,700),np.float32);t=np.linspace(0,2*np.pi,90);r=285+9*np.sin(5*t+1)+6*np.sin(9*t)
cv2.fillPoly(b,[np.stack([350+r*np.cos(t),350+r*np.sin(t)],1).astype(np.int32)],1)
heap(b,300,1.6,'ball.webp',300,round_=True)
