# Generates the /azizbicer wallpapers (public/cv/wall-desk.webp, wall-phone.webp): ring-banded
# spherulites seen between crossed polarisers (Maltese cross = sin^2(2θ)), Voronoi impingement with
# staggered nucleation. Run: python3 apps/web/scripts/cv-wallpaper.py (numpy + Pillow), then move the files.
import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(7)
def render(W,H,n,seed,fn,q):
    rng=np.random.default_rng(seed)
    pts=np.c_[rng.uniform(-0.05,1.05,n)*W, rng.uniform(-0.05,1.05,n)*H]
    # nucleation times: later nuclei grow less -> hyperbolic boundaries (dist + v*t)
    t0=rng.uniform(0,0.12,n)*max(W,H)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    best=np.full((H,W),1e9,np.float32); idx=np.zeros((H,W),np.int32); dx=np.zeros((H,W),np.float32); dy=np.zeros((H,W),np.float32)
    for i,(px,py) in enumerate(pts):
        ddx=xx-px; ddy=yy-py; d=np.sqrt(ddx*ddx+ddy*ddy)+t0[i]
        m=d<best; best[m]=d[m]; idx[m]=i; dx[m]=ddx[m]; dy[m]=ddy[m]
    r=np.sqrt(dx*dx+dy*dy)+1e-3
    th=np.arctan2(dy,dx)
    # crossed polarisers at 0/90 deg: intensity ~ sin^2(2 theta) -> Maltese cross
    cross=np.sin(2*th)**2
    # banding (ring-banded spherulite): retardation oscillates with radius
    period=rng.uniform(70,110,n)[idx]*(W/2560)
    band=0.8+0.2*np.cos(2*np.pi*r/period)
    # fibrillar texture: fine angular noise
    # fibrils: per-spherulite random angular noise (smoothed), so the radial lamellae look grown, not drawn
    K=720; noise=rng.normal(0,1,(n,K)); 
    from numpy.fft import rfft, irfft
    sp=rfft(noise,axis=1); sp[:,110:]=0; noise=irfft(sp,n=K,axis=1); noise/=noise.std(axis=1,keepdims=True)
    a=((th+np.pi)/(2*np.pi)*K).astype(np.int32)%K
    fib=np.clip(0.78+0.22*noise[idx,a],0.4,1.2)
    ret=(0.35+0.65*band)*fib
    I=cross*ret
    # birefringence colour: first-order grey/white to straw/orange (tie to Polywa orange), mostly neutral
    hue=np.clip(r/ (0.45*max(W,H)),0,1)
    base=np.array([0.075,0.082,0.09])
    warm=np.array([0.96,0.56,0.24])   # orange-amber
    cool=np.array([0.70,0.76,0.82])   # steel white
    mix=(0.5+0.5*np.cos(2*np.pi*r/period*0.5))[...,None]
    col=cool*(1-mix*0.55)+warm*(mix*0.55)
    img=base+ (I[...,None]**1.4)*col*0.5
    # boundaries darker
    img*=1.0
    # vignette for legibility of the menu bar & dock
    v=1-0.55*(((xx/W-0.5)**2+(yy/H-0.55)**2)*1.6)
    img*=np.clip(v,0.35,1)[...,None]
    img+=np.random.default_rng(1).normal(0,0.012,img.shape[:2])[...,None]  # film grain
    img=np.clip(img*255,0,255).astype(np.uint8)
    im=Image.fromarray(img).filter(ImageFilter.GaussianBlur(0.6*W/2560))
    im.save(fn,'WEBP',quality=q,method=6)
render(2560,1600,13,11,'wall-desk.webp',70)
render(1170,2532,7,5,'wall-phone.webp',68)
