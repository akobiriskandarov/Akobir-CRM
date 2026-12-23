import numpy as np,cv2
rng=np.random.default_rng(7)
def fbm(h,w,o=6,base=3,seed=0,asp=1):
    r=np.random.default_rng(seed);s=np.zeros((h,w),np.float32);a=1
    for i in range(o):
        n=base*2**i;s+=a*cv2.resize(r.normal(0,1,(max(2,int(n*h/w*asp)),n)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);a*=.5
    s-=s.min();return s/s.max()
def wr(n,rgb,a=None):
    im=np.clip(rgb,0,255)[...,::-1]
    if a is not None: im=np.dstack([im,np.clip(a,0,1)*255])
    cv2.imwrite(f'cut/{n}.png',im.astype(np.uint8))
H,W=1500,960;Y,X=np.mgrid[:H,:W];r=np.hypot((X-W/2)/W*1.5,(Y-H*.42)/H*1.35)
f=fbm(H,W,6,3,1);g=fbm(H,W,5,2,9)
f=np.clip((f-.3)*1.9,0,1)
lo,mi,hi=np.array([13,5,9.]),np.array([62,8,24.]),np.array([128,20,44.])
k=(np.clip(1-r,0,1)**1.1*(.45+.75*f))[...,None]
wr('bg_bordo',np.where(k<.5,lo+(mi-lo)*k*2,mi+(hi-mi)*(k*2-1)))
v=(np.clip(1.15-r*.55,0,1)*(.93+.1*(g-.5)))[...,None]
fib=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1)[...,None]*4+rng.normal(0,2,(H,W,1))
wr('bg_ivory',np.array([238,226,206.])*v+fib)
def torn(n,w,h,col,seed):
    P=60;hh,ww=h+2*P,w+2*P;y,x=np.mgrid[:hh,:ww].astype(np.float32)
    n1=(fbm(hh,ww,7,6,seed)-.5)*70;n2=(fbm(hh,ww,7,6,seed+5)-.5)*70+(fbm(hh,ww,3,60,seed+8)-.5)*14
    d=np.minimum(np.minimum(x-P,ww-P-x),np.minimum(y-P,hh-P-y))
    a=np.clip((d+n1)/1.5,0,1);inn=np.clip((d+n1-9+n2*.25)/1.5,0,1)[...,None]
    tex=(np.array(col)*(.9+.2*fbm(hh,ww,7,4,seed+2)[...,None])+np.random.default_rng(seed).normal(0,3,(hh,ww,1)))
    wr(n,tex*inn+np.array([236,225,208.])*(.93+.07*fbm(hh,ww,5,80,seed+3)[...,None])*(1-inn),a)
torn('torn_bordo',900,1150,[104,18,38],3);torn('torn_ivory',900,1150,[233,219,196],4);torn('torn_gold',900,700,[196,150,84],6)
s=fbm(700,500,6,4,21);yy,xx=np.mgrid[:700,:500];rr=np.clip(1-np.hypot((xx-250)/250,(yy-350)/350),0,1)
wr('steam',np.full((700,500,3),255.),np.clip((s-.38)*2,0,1)*rr**.8*.8)
