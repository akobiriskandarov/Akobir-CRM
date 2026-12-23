import cv2,numpy as np
from scipy import ndimage as nd
R=lambda n:cv2.imread(f'up/{n}.png',-1)
def save(n,im,crop=True,mx=1600):
    a=im[...,3]
    if crop:
        ys,xs=np.where(a>8);y0,y1,x0,x1=max(ys.min()-6,0),ys.max()+7,max(xs.min()-6,0),xs.max()+7;im=im[y0:y1,x0:x1]
    s=mx/max(im.shape[:2])
    if s<1: im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'cut/{n}.png',im);print(n,im.shape[1],im.shape[0])
def poly(sh,pts,blur=1.6):
    m=np.zeros(sh[:2],np.uint8);cv2.fillPoly(m,[np.array(pts,np.float32).round().astype(np.int32)],255,cv2.LINE_AA)
    m=cv2.GaussianBlur(m,(0,0),blur).astype(np.float32)/255;return np.clip((m-.3)/.6,0,1)
def mul(im,m):o=im.copy();o[...,3]=(o[...,3]*m).astype(np.uint8);return o
T=lambda pts,ox,oy,s,px=0,py=0:[(ox+s*(x-px),oy+s*(y-py)) for x,y in pts]
# whole ones
for n in ['toyxona_binolar','shahar_kochalari','lokatsiya_pin','qandil','samarqand_oshi','shashlik','salat','gullar','stullar','toy_stoli','kuyov','kelin','menejer','ofitsiant','hisob_kitob']: save(n,R(n))
hs=R('qol_siqish');save('qol',hs,mx=1881)
# bubbles
b=R('izohlar');p=[(28,310),(30,250),(45,190),(75,135),(120,95),(180,72),(240,65),(480,52),(540,55),(595,70),(650,95),(700,140),(735,210),(745,270),(745,340),(730,400),(700,455),(670,500),(625,530),(600,535),(615,660),(575,660),(538,632),(436,553),(215,552),(160,533),(110,503),(70,457),(42,400)]
save('bubble',mul(b,poly(b.shape,T(p,640,600,1.6547))))
# chair
c=R('stullar');H,W=c.shape[:2];Y,X=np.mgrid[:H,:W]
m=(((X-531)/228)**2+((Y-455)/278)**2<1)|((X<590)&(Y>440))
m=m.astype(np.float32)
for q in [[(290,350),(352,290),(372,300),(357,335),(350,365),(352,398),(330,398)],[(200,360),(280,365),(356,390),(357,430),(350,455),(280,482),(200,480)],[(334,450),(364,440),(394,626),(376,628)]]: m=np.maximum(m,poly(c.shape,[(x*2,y*2) for x,y in q],1))
m[(X>404)&(X<452)&(Y>958)&(Y<1145)]=0
m=cv2.GaussianBlur(m,(0,0),1)
save('chair',mul(c,m))
# pen
k=R('shartnoma');P=[(1588,680),(1603,637),(1648,552),(1663,502),(1799,320),(1806,290),(1833,250),(1838,212),(1933,95),(2000,33),(2025,28),(2055,50),(2050,75),(2056,90),(2048,122),(1987,217),(1952,252),(1922,300),(1908,295),(1887,322),(1862,357),(1737,537),(1702,582),(1607,687),(1597,692)]
pm=poly(k.shape,T(P,1000,560,1.3333,1500));hsv=cv2.cvtColor(k[...,:3],cv2.COLOR_BGR2HSV)
gap=poly(k.shape,T([(2040,95),(2000,130),(1900,290),(1925,290),(2050,100)],1000,560,1.3333,1500))>.5
pm[gap&(hsv[...,1]<60)&(hsv[...,2]>200)]=0
save('pen',mul(k,pm))
# contract front sheet, mirrored
src=np.float32([(210,45),(1460,-75),(1800,1618),(365,1755)]);w,h=1040,1400
M=cv2.getPerspectiveTransform(src,np.float32([(0,0),(w,0),(w,h),(0,h)]))
s=cv2.warpPerspective(k,M,(w,h),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)[...,:3]
s=s[:,10:w-10];w=s.shape[1];cv2.imwrite('sheet_raw.png',s)
s[:,w//2:]=s[:,:w-w//2][:,::-1]
def paper(im,x0,y0,x1,y1):
    L=cv2.GaussianBlur(im[y0:y1,x0-12:x0].mean(1,keepdims=True).astype(np.float32),(1,61),0)
    Rr=cv2.GaussianBlur(im[y0:y1,x1:x1+12].mean(1,keepdims=True).astype(np.float32),(1,61),0)
    t=np.linspace(0,1,x1-x0)[None,:,None];im[y0:y1,x0:x1]=np.clip(L*(1-t)+Rr*t+np.random.default_rng(1).normal(0,1.2,(y1-y0,x1-x0,1)),0,255)
paper(s,120,400,w-120,1210)
o=np.dstack([s,np.full(s.shape[:2],255,np.uint8)]);cv2.imwrite('cut/contract.png',o);print('contract',w,h)
# calculator + bills
k=R('pul_va_kalkulyator');P=[(1766,815),(1783,794),(1810,791),(2172,846),(2215,860),(2225,900),(2210,935),(2040,1405),(2015,1440),(1970,1455),(1945,1450),(1565,1360),(1535,1340),(1538,1308),(1547,1283),(1697,960)]
cm=poly(k.shape,T(P,700,600,1.575,1500,750));calc=mul(k,cm)
ys,xs=np.where(calc[...,3]>8);print('calc bbox',xs.min()-6,ys.min()-6,xs.max(),ys.max());save('calc',calc);k2=mul(k,1-cv2.erode(cm,np.ones((25,25))));k2=k2;ys,xs=np.where(k[...,3]>8);x0,y0,x1,y1=max(xs.min()-6,0),max(ys.min()-6,0),xs.max()+7,ys.max()+7;cv2.imwrite('cut/bills.png',cv2.resize(k2[y0:y1,x0:x1],None,fx=.88,fy=.88,interpolation=cv2.INTER_AREA));ys,xs=np.where(calc[...,3]>8);open('cut/calc.json','w').write(str([float(((xs.min()+xs.max())/2-(x0+x1)/2)/(x1-x0)),float(-((ys.min()+ys.max())/2-(y0+y1)/2)/(x1-x0)),float((xs.max()-xs.min()+13)/(x1-x0))]))
q=np.float32([(100,585),(1200,118),(1480,690),(385,1110)]);w,h=1200,580
g=cv2.warpPerspective(k,cv2.getPerspectiveTransform(q,np.float32([(0,0),(w,0),(w,h),(0,h)])),(w,h))[...,:3].astype(np.float32)
f=g[:,::-1].copy();r=np.zeros((h,w),np.float32);cv2.fillPoly(r,[np.array([(720,h+50),(760,420),(860,330),(w+50,300),(w+50,h+50)])],1);r=cv2.GaussianBlur(r,(0,0),14)[...,None]
g=g*(1-r)+f*r;cv2.imwrite('cut/bill.png',np.dstack([g[8:-8,8:-8],np.full((h-16,w-16),255)]).astype(np.uint8))
# people
k=R('menejer_va_mijoz');P=[(1125,-2000),(3000,-2000),(3000,3000),(1050,3000),(1062,1480),(1095,1282),(1114,1180),(1080,1158),(980,1118),(915,1088),(868,1034),(838,997),(838,958),(860,948),(940,973),(1010,988),(1066,985),(1018,937),(988,897),(993,875),(1016,874),(1062,903),(1132,957)]
wm=poly(k.shape,T(P,850,1050,.9333,750,750));save('mijoz',mul(k,wm))
hole=(cv2.dilate(wm,np.ones((13,13)))>.05)
ma=k.copy();hand=hole&(X[:k.shape[0],:1]*0==0)if 0 else hole
YY,XX=np.mgrid[:k.shape[0],:k.shape[1]]
inside=np.zeros(k.shape[:2],np.uint8);cv2.fillPoly(inside,[np.array([(600,900),(1150,900),(1195,1240),(1192,1420),(1150,1560),(1000,1660),(600,1660)],np.int32)],1)
z=(hole&(inside>0)&(XX<1200)).astype(np.uint8)
sm=cv2.resize(ma[...,:3],None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);zz=cv2.dilate(cv2.resize(((wm>.02)&(YY>1050)|(XX>1150)&(YY>1100)).astype(np.uint8),(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST),np.ones((11,11)))
zz[:, :160]=0
fil=cv2.resize(cv2.inpaint(sm,zz,6,cv2.INPAINT_TELEA),(k.shape[1],k.shape[0]),interpolation=cv2.INTER_CUBIC)
zs=cv2.GaussianBlur(z.astype(np.float32),(0,0),3)[...,None];ma[...,:3]=(ma[...,:3]*(1-zs)+fil*zs).astype(np.uint8)
a=ma[...,3].astype(np.float32)*(1-wm);a=np.where(z>0,255.,a);a=np.where((wm>.02)&(z==0),0,a);ma[...,3]=cv2.GaussianBlur(a.astype(np.float32),(0,0),1).astype(np.uint8)
save('menejer_yaqin',ma)
# cars
k=R('shahar_kochalari')
for n,P in dict(car_b=[(152,985),(160,955),(205,925),(235,893),(270,864),(320,857),(385,861),(430,884),(461,905),(467,945),(456,985),(435,996),(420,986),(345,1010),(330,1036),(305,1042),(285,1031),(200,1021),(160,1006)],car_w=[(427,870),(440,849),(480,819),(530,811),(600,814),(640,829),(658,855),(659,885),(650,916),(630,926),(615,916),(560,936),(550,956),(530,959),(470,946),(465,905),(440,885)]).items(): save(n,mul(k,poly(k.shape,T(P,1150,800,.8,0,750),.9)))
# cloche
k=R('taom_qopqogi');H,W=k.shape[:2];Y,X=np.mgrid[:H,:W].astype(np.float32)
dm=((Y<1120)&(X>383)&(X<1985))|((((X-1180)/812)**2+((Y-1120)/222)**2)<1);dm=cv2.GaussianBlur(dm.astype(np.float32),(0,0),1.5)
save('dome',mul(k,dm));save('cloche',k)
# crockery parts
k=R('idishlar');lab,n=nd.label(k[...,3]>60)
for i in range(1,n+1):
    m=lab==i
    if m.sum()<3000: continue
    ys,xs=np.where(m);save(f'dish_{int(xs.mean())}_{int(ys.mean())}',mul(k,cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),1)))
save('idishlar',k)
# clipboard, blank rows
k=R('tekshiruv_royxati');s=k[...,:3].copy();paper(s,520,395,1480,1540);k[...,:3]=s;save('clipboard',k)
ys,xs=np.where(k[...,3]>8);print('clip off',xs.min()-6,ys.min()-6)
k=R('telefon');s=k[...,:3].copy();paper(s,560,380,1300,960);k[...,:3]=s;save('phone',k);ys,xs=np.where(k[...,3]>8);print('phone off',xs.min()-6,ys.min()-6)
# table
k=R('toy_stoli');H,W=k.shape[:2];Y,X=np.mgrid[:H,:W].astype(np.float32);cx,cy,rx,ry=1170,575,955,368
e=((X-cx)/rx)**2+((Y-cy)/ry)**2
hsv=cv2.cvtColor(k[...,:3],cv2.COLOR_BGR2HSV);V=k[...,:3].min(2)
ok=(e<.97)&(hsv[...,1]<26)&(V>205)&(cv2.Laplacian(cv2.GaussianBlur(V,(0,0),2),cv2.CV_32F).__abs__()<1.2)
u,v=(X-cx)/rx,(Y-cy)/ry;B=np.stack([np.ones_like(u),u,v,u*u,v*v,u*v,v**3],-1)
C=np.linalg.lstsq(B[ok][::50],k[...,:3][ok][::50].astype(np.float32),rcond=None)[0];top=np.clip(B@C+np.random.default_rng(2).normal(0,1,(H,W,1)),0,250)
em=np.clip((1-np.sqrt(e))/.035,0,1)[...,None];base=k.copy();base[...,:3]=(k[...,:3]*(1-em)+top*em).astype(np.uint8)
a=k[...,3].astype(np.float32);q=np.where(k[470,:,3]>128)[0];qx=(q[0]+q[-1])/2;qr=(q[-1]-q[0])/2/np.sqrt(1-((470-cy)/ry)**2);e2=((X-qx)/qr)**2+((Y-cy)/ry)**2;ea=np.clip((1-np.sqrt(e2))*rx/3,0,1)*255;a=np.where(Y<cy,np.where(Y>470,a,ea),a);base[...,3]=a.astype(np.uint8)
cv2.imwrite('cut/table_empty.png',base[:, :]);cv2.imwrite('cut/table_full.png',k)
seeds=dict(p1=(1250,800,1.1),p2=(720,740,1),p3=(430,580,1),p4=(560,370,1),p5=(1720,740,1),p6=(1890,575,1),p7=(1800,390,1),g1=(700,460,.55),g2=(1010,650,.6),g3=(1430,640,.6),g4=(1660,460,.55),fl=(1180,360,1.7),b1=(760,240,.8),b2=(1600,240,.8))
D=np.stack([np.hypot(X-x,(Y-y)*1.5)/w for x,y,w in seeds.values()]);L=D.argmin(0)
fl=((X>850)&(X<1500)&(Y<470)&(np.abs(X-1175)<330))|((X>1040)&(X<1300)&(Y<650));L[fl]=list(seeds).index('fl')
import json;pos={}
for i,n in enumerate(seeds):
    m=cv2.GaussianBlur((L==i).astype(np.float32),(0,0),5);m*=np.where((e<1.0)|(Y<cy-60),1,0)
    im=mul(k,m);ys,xs=np.where(im[...,3]>8);bb=[int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1];cv2.imwrite(f'cut/t_{n}.png',im[bb[1]:bb[3],bb[0]:bb[2]]);pos[n]=bb
json.dump(pos,open('cut/table.json','w'));print(pos)
