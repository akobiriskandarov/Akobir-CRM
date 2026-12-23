import numpy as np,json,os
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;NAT=[4,6,6,5,5,5,11,5.6,2.4];DUR=json.load(open('web/dur.json')) if os.path.exists('web/dur.json') else NAT
S=np.cumsum([0]+DUR);T=S[-1];N=int(T*SR);mus=np.zeros((N,2));fx=np.zeros((N,2));rng=np.random.default_rng(3)
at=lambda i,t:S[i]+t*DUR[i]/NAT[i]
def put(b,t,x,g=1,pan=0):
    i=int(t*SR);
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
tt=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def whoosh(d,f0=300,f1=2500,pk=.6):
    n=int(d*SR);x=rng.normal(0,1,n);u=np.linspace(0,1,n);o=np.zeros(n);B=6
    for k in range(B):
        fc=f0*(f1/f0)**(k/(B-1));o+=bp(x,fc*.7,fc*1.4)*np.exp(-((u*(B-1)-k)/1.1)**2)
    e=np.where(u<pk,(u/pk)**2.2,((1-u)/(1-pk))**1.6);return o*e/(np.abs(o*e).max()+1e-9)
def hit(d=1.1,f=48,a=85):
    t=tt(d);ph=2*np.pi*np.cumsum(f+a*np.exp(-t*28))/SR;x=np.sin(ph)*np.exp(-t*4.2);x+=.25*bp(rng.normal(0,1,len(t)),200,1800)*np.exp(-t*45);return x/np.abs(x).max()
def tick(f=2200,d=.09):t=tt(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t))*np.exp(-t*70)
def pop(f=420):t=tt(.14);return np.sin(2*np.pi*np.cumsum(f+500*t/.14)/SR)*np.exp(-t*30)
def bell(f,d=2.2):t=tt(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in[(1,1,2.2),(2.01,.45,3.5),(3.02,.2,5),(5.4,.08,8)])*np.minimum(1,t/.004)
def shimmer(b,t,g=.05,base=1174.7):
    for i,m in enumerate([1,1.25,1.5,2,2.5,3]):put(b,t+i*.055,bell(base*m,1.6),g*(1-.1*i),(-1)**i*.5)
def scratch(d=.16):x=bp(rng.normal(0,1,int(d*SR)),2500,7000);return x/np.abs(x).max()*np.hanning(len(x))
def flutter(d):
    x=bp(rng.normal(0,1,int(d*SR)),900,5000);t=tt(d)[:len(x)];x*=(.4+.6*np.abs(np.sin(2*np.pi*9*t+np.sin(t*5))))*np.sin(np.pi*t/d);return x/np.abs(x).max()
def riser(d):t=tt(d);u=t/d;x=bp(rng.normal(0,1,len(t)),500,6000)*u**3+.4*np.sin(2*np.pi*np.cumsum(110*2**(u*2))/SR)*u**2.5;return x/np.abs(x).max()
# --- musiqa: yumshoq pad + pluck
n2f=lambda n:440*2**((n-69)/12)
CH=[[50,57,62,65,69],[46,53,58,62,65],[41,48,57,60,65],[48,55,60,64,67]];BR=[[43,50,58,62,67],[46,53,58,62,65],[41,53,57,60,65],[48,55,60,64,67]]
bar=2.5;k=0;t=0
while t<T:
    c=(CH if k%8<4 else BR)[k%4];d=bar+1.2;x=tt(d);env=np.minimum(1,x/.8)*np.minimum(1,(d-x)/1.2)
    for j,n in enumerate(c):
        f=n2f(n)
        for det,p in((.997,-.6),(1.003,.6)):
            w=sum(np.sin(2*np.pi*f*det*h*x+rng.random()*6)/h**1.9 for h in range(1,6));put(mus,t,w*env,.05 if j else .085,p)
    calm=S[6]+DUR[6]*.47<t<S[6]+DUR[6]*.66
    if t>S[1]-.1 and t<S[8] and not calm:
        for q in range(8):
            n=c[1:][[0,2,3,1,2,3,1,2][q]]+12;put(mus,t+q*bar/8,bell(n2f(n),.9)*np.exp(-tt(.9)*3),.035,.5*np.sin(q*1.7+k))
        for q in(0,4):put(mus,t+q*bar/8,hit(.5,46,40),.10)
    t+=bar;k+=1
ir=rng.normal(0,1,(int(1.8*SR),2))*np.exp(-np.arange(int(1.8*SR))/SR*3.4)[:,None];ir=np.stack([bp(ir[:,i],250,6000) for i in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
# --- effektlar
W=lambda i,t,d,g=.3,p=0,a=300,b=2500:put(fx,at(i,t)-d*.6,whoosh(d,a,b),g,p)
H=lambda i,t,g=.5:put(fx,at(i,t),hit(),g)
W(0,.35,.7,.35);W(0,.5,.6,.3,-.7);W(0,.65,.6,.3,.7);H(0,1.0,.5);put(fx,at(0,3.0),riser(1.0),.22);W(1,0,.9,.45,0,200,3500);H(1,.02,.55)
shimmer(fx,at(1,.6),.045);W(1,.45,.6,.2,.4);W(1,1.2,.5,.2);[put(fx,at(1,x),pop(300),.18) for x in(2.0,2.08)];W(1,2.6,.25,.3,.2,800,5000);H(1,2.75,.3)
[put(fx,at(1,x),tick(900,.05),.14) for x in(3.78,3.86,3.95,4.1)];H(1,4.12,.6);W(1,4.4,.8,.22,0,150,1200);put(fx,at(1,5.2),riser(.8),.18)
W(2,.0,.6,.35);H(2,.2,.45);W(2,1.45,.6,.3);W(2,1.7,.6,.25,.4);H(2,2.02,.7);shimmer(fx,at(2,2.08),.035,880);W(2,2.35,.5,.22)
[put(fx,at(2,2.6+i*.2),tick(1500+i*90,.05),.06,.4) for i in range(9)];put(fx,at(2,4.25),bell(1174.7,1.4),.07);put(fx,at(2,5.0),riser(1.0),.24);W(3,-.02,.8,.42,0,250,4000)
put(fx,at(3,0),flutter(2.1*DUR[3]/5),.16);H(3,.45,.4);[put(fx,at(3,.8+i*.0715),tick(1800+rng.random()*700,.03),.045,.3) for i in range(10)];W(3,2.15,.6,.3,.3)
for i in range(4):put(fx,at(3,2.87+i*.32),scratch(),.10,.1);put(fx,at(3,3.0+i*.32),tick(2100,.07),.10)
put(fx,at(3,4.15),pop(180),.35);put(fx,at(3,4.15),bell(587.3,1.0),.07);W(3,4.85,.8,.4,0,200,2000)
put(fx,at(4,.05),bell(1568,2.0),.09);W(4,1.05,.7,.3);W(4,2.05,.5,.24,.4);W(4,3.05,.5,.24,-.4);W(4,3.7,.6,.25,.5);H(4,.95,.35);W(4,5.0,.5,.42,0,400,4000)
H(5,.25,.45);[put(fx,at(5,.7+i*.13),hit(.35,90,60),.22,(-1)**i*.5) for i in range(4)];[put(fx,at(5,1.2+i*.1),bell(1900+rng.random()*900,.5),.035,rng.random()*1.4-.7) for i in range(13)]
shimmer(fx,at(5,2.6),.035);[put(fx,at(5,x),pop(340),.16) for x in(2.9,3.07,3.24)];[put(fx,at(5,x),tick(700,.05),.13) for x in(4.4,4.6,4.78)];H(5,4.86,.6)
W(6,.6,.9,.22,0,150,1500);H(6,1.7,.55);put(fx,at(6,3.7),flutter(1.8),.13);W(6,4.6,.25,.3,0,900,5000);H(6,4.85,.5);W(6,5.55,.6,.3,.6)
for i in range(4):put(fx,at(6,5.7+i*.42),hit(.4,42,30),.5);put(fx,at(6,5.83+i*.42),hit(.3,38,22),.3)
W(6,6.95,.7,.28,-.6);H(6,7.45,.3);put(fx,at(6,7.4),riser(1.0),.18);H(6,8.45,.75);shimmer(fx,at(6,8.45),.05,1174.7);W(6,8.9,.5,.18);H(6,10.05,.5);put(fx,at(6,10.4),riser(.6),.16)
W(7,0,.7,.35)
for i in range(5):put(fx,at(7,.42+i*.27),tick(1500*1.122**i,.09),.13);put(fx,at(7,.42+i*.27),bell(587.3*[1,1.122,1.26,1.5,1.682][i],.6),.05)
W(7,2.35,.7,.3);W(7,2.75,.6,.22);[put(fx,at(7,2.98+i*.22),pop(330+80*i),.28,[-.5,.5,.5][i]) for i in range(3)];[put(fx,at(7,3.1+i*.42),pop(620),.13) for i in range(3)];H(7,4.0,.5);W(7,5.4,.6,.3)
H(8,.5,.5);shimmer(fx,at(8,.9),.04)
fx=fx+.28*np.stack([fftconvolve(fx[:,i],ir[:,i])[:N] for i in(0,1)],1);mus=mus*.8+.35*np.stack([fftconvolve(mus[:,i],ir[:,i])[:N] for i in(0,1)],1)
f=np.ones(N);n=int(.5*SR);f[:n]=np.linspace(0,1,n)**.5;m=int(1.3*SR);f[-m:]=np.linspace(1,0,m)**1.3
mus=np.stack([sosfilt(butter(2,110,'high',fs=SR,output='sos'),mus[:,i]) for i in(0,1)],1);r=lambda b:np.sqrt((b**2).mean());print('rms',r(mus),r(fx));mus*=.55*r(fx)/r(mus);x=(fx+mus)*f[:,None];x=np.tanh(x/np.percentile(np.abs(x),99.9)*1.1);x*=.7/np.abs(x).max();wavfile.write('fx.wav',SR,(x*32767).astype(np.int16));print(T,x.shape)
