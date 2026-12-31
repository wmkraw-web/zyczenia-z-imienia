# udawana kamera telefonu: kartka na drewnianym stole, ruch ręki, światło, szum
import cv2,numpy as np,sys,os,math
ark,out,N,tryb=sys.argv[1],sys.argv[2],int(sys.argv[3]),(sys.argv[4] if len(sys.argv)>4 else 'dzien')
W,H=720,1280;rng=np.random.default_rng(3);os.makedirs(out,exist_ok=True)
a=cv2.imread(ark);a=cv2.resize(a,(1050,1485),interpolation=cv2.INTER_AREA)
T=4200;yy,xx=np.mgrid[0:T,0:T].astype(np.float32)   # stół 1 px = 0.2 mm*... kartka 1050 px szer.
n=cv2.GaussianBlur(rng.normal(size=(T,T)).astype(np.float32),(0,0),sigmaX=90,sigmaY=3);n/=n.std();n2=cv2.GaussianBlur(rng.normal(size=(T,T)).astype(np.float32),(0,0),sigmaX=40,sigmaY=1);n2/=n2.std()
st=np.stack([92+9*n+5*n2,134+11*n+6*n2,176+12*n+6*n2],-1);
for y in range(0,T,520):st[y:y+4]*=.6
st=np.clip(st,0,255).astype(np.uint8)
ox,oy=(T-1050)//2,(T-1485)//2
sh=np.zeros((T,T),np.float32);sh[oy+14:oy+1485+22,ox+10:ox+1050+20]=1;sh=cv2.GaussianBlur(sh,(0,0),14)
p=np.clip(a.astype(np.float32)*.93+8,0,255).astype(np.uint8)
f=.8*H
if tryb=='telefon':W,H=960,1280;
p0=p.copy();yp,xp=np.mgrid[0:1485,0:1050].astype(np.float32)
for i in range(N):
    t=i/25;k=min(1,i/70);k=k*k*(3-2*k)
    til=math.radians(14+ (26*k if tryb!='gora' else 0)+3*math.sin(t*.7));yaw=math.radians(-7+16*math.sin(t*.42)*k);d=2650-250*k+70*math.sin(t*.5)
    jx,jy=6*math.sin(t*5.1)+4*math.sin(t*8.3),5*math.sin(t*4.3+1)+3*math.sin(t*9.1)
    Rx=np.array([[1,0,0],[0,math.cos(til),-math.sin(til)],[0,math.sin(til),math.cos(til)]]);Rz=np.array([[math.cos(yaw),-math.sin(yaw),0],[math.sin(yaw),math.cos(yaw),0],[0,0,1]])
    # y papieru w dół, dół kartki bliżej kamery
    R=Rx.T@Rz;tt=np.array([jx,jy-20,d*.78])
    K=np.array([[f,0,W/2],[0,f,H/2],[0,0,1]]);A=np.array([[1,0,-T/2],[0,1,-T/2],[0,0,1.]])
    Hm=K@np.column_stack([R[:,0],R[:,1],tt])@A
    im=cv2.warpPerspective(st,Hm,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    im*=1-.45*cv2.warpPerspective(sh,Hm,(W,H))[...,None];Hp=Hm@np.array([[1,0,ox],[0,1,oy],[0,0,1.]])
    if tryb=='telefon':
        # wygięcie: środek kartki odstaje od stołu, więc przesuwa się inaczej niż rogi
        g=np.sin(np.pi*xp/1050)*(16+10*math.sin(t*.4));p=cv2.remap(p0,xp+g*.5*math.sin(yaw),yp+g*math.sin(til)*1.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    al=cv2.warpPerspective(np.ones(a.shape[:2],np.float32),Hp,(W,H))[...,None];im=im*(1-al)+cv2.warpPerspective(p,Hp,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)*al
    gx,gy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));L=(1.08-.34*gx-.12*gy)
    if tryb=='wieczor':im*=np.array([.52,.74,.92])*(L[...,None]**1.6)*.8
    elif tryb=='telefon':
        e=1-.42*k;im*=np.array([.92+.12*k,.95+.03*k,1.0-.10*k])*e*L[...,None];c=1/(1+np.exp(-((gx*1.1+(gy-.5)*.7)-1.0+.1*math.sin(t))*14));im*=(1-.28*c)[...,None]
    else:im*=np.array([.97,1,1.02])*L[...,None]
    im=cv2.GaussianBlur(im,(0,0),.9 if tryb!='wieczor' else 1.2);im+=rng.normal(size=im.shape)*(3 if tryb!='wieczor' else 7)
    cv2.imwrite(f'{out}/{i:04d}.jpg',np.clip(im,0,255).astype(np.uint8),[1,88])
