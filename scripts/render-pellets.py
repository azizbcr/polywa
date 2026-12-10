# Renders the decorative plastic-pellet images in apps/web/public/img (no stock photos needed).
# Usage: python3 scripts/render-pellets.py out.jpg SEED "HEX,HEX,..." BG_HEX [translucency 0-1] [count]
import numpy as np, sys
from PIL import Image, ImageFilter
rng=np.random.default_rng(int(sys.argv[2]))
W,H=1600,1000
out=sys.argv[1]
pal=[tuple(int(c[i:i+2],16) for i in (0,2,4)) for c in sys.argv[3].split(',')]
bg=np.array([int(sys.argv[4][i:i+2],16) for i in (0,2,4)],float)
trans=float(sys.argv[5]) if len(sys.argv)>5 else 0.0
img=np.zeros((H,W,3)); img[:]=bg
# vignette gradient bg
yy,xx=np.mgrid[0:H,0:W]
img*= (1.0-0.35*((xx/W-0.7)**2+(yy/H-0.3)**2))[...,None]
zbuf=np.full((H,W),-1e9)
N=int(sys.argv[6]) if len(sys.argv)>6 else 900
light=np.array([-0.5,-0.7,0.9]); light/=np.linalg.norm(light)
rim=np.array([0.13,0.83,0.93])*255
layers=[]
for i in range(N):
    depth=rng.random()           # 0 far .. 1 near
    r=12+depth*46
    cx=rng.random()*W; cy=rng.random()*H
    a=r*(0.8+0.4*rng.random()); b=r*(0.55+0.3*rng.random()); ang=rng.random()*np.pi
    col=np.array(pal[rng.integers(len(pal))],float)
    layers.append((depth,cx,cy,a,b,ang,col))
layers.sort(key=lambda t:t[0])
for depth,cx,cy,a,b,ang,col in layers:
    R=int(max(a,b))+2
    x0,x1=int(max(cx-R,0)),int(min(cx+R,W)); y0,y1=int(max(cy-R,0)),int(min(cy+R,H))
    if x0>=x1 or y0>=y1: continue
    X,Y=np.meshgrid(np.arange(x0,x1)-cx,np.arange(y0,y1)-cy)
    c,s=np.cos(ang),np.sin(ang)
    u=(X*c+Y*s)/a; v=(-X*s+Y*c)/b
    d=u*u+v*v; m=d<1
    if not m.any(): continue
    nz=np.sqrt(np.clip(1-d,0,1))
    # normal in screen space
    nx=(u*c - v*s); ny=(u*s + v*c)
    n=np.stack([nx,ny,nz*1.2],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    diff=np.clip((n*light).sum(-1),0,1)
    spec=np.clip((n*np.array([-0.3,-0.5,1])/np.linalg.norm([-0.3,-0.5,1])).sum(-1),0,1)**40
    edge=np.clip(1-nz,0,1)**3
    shade=col*(0.25+0.85*diff)[...,None] + 255*spec[...,None]*0.9 + rim*edge[...,None]*0.35
    fog=0.35+0.65*depth
    shade=shade*fog+bg*(1-fog)
    reg=img[y0:y1,x0:x1]
    alpha=(1-trans*0.6*nz) if trans>0 else np.ones_like(nz)
    reg[m]=reg[m]*(1-alpha[m,None])+shade[m]*alpha[m,None]
im=Image.fromarray(np.clip(img,0,255).astype('uint8'))
# depth of field: blur top-left region slightly
bl=im.filter(ImageFilter.GaussianBlur(5))
mask=Image.fromarray((np.clip(1-((xx/W-0.65)**2*2.2+(yy/H-0.55)**2*2.2),0,1)*255).astype('uint8'))
im=Image.composite(im,bl,mask)
im.save(out,quality=82)
