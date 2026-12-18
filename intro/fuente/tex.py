import numpy as np
from PIL import Image, ImageDraw, ImageFilter
O='/tmp/claude-0/s/526862606030/scratchpad/bl/tex/'
# --- pelota: equirectangular, 6 caras x 3 paneles ---
W,H=4096,2048
j=(np.arange(H)+.5)/H*np.pi; i=(np.arange(W)+.5)/W*2*np.pi
th,ph=np.meshgrid(j,i,indexing='ij')
X=np.sin(th)*np.cos(ph); Y=np.sin(th)*np.sin(ph); Z=np.cos(th)
ax,ay,az=np.abs(X),np.abs(Y),np.abs(Z)
fx=(ax>=ay)&(ax>=az); fy=(~fx)&(ay>=az); fz=~(fx|fy)
m=np.where(fx,ax,np.where(fy,ay,az))
u=np.where(fx,Y,np.where(fy,Z,X))/m
f=np.where(fx,0,np.where(fy,1,2)); sg=np.where(fx,X>0,np.where(fy,Y>0,Z>0)).astype(int)
s=np.where(u<-1/3,0,np.where(u>1/3,2,1))
WH=np.array([238,234,224]);YE=np.array([246,196,40]);BL=np.array([22,78,178])
mid=((f+sg)%2==1)
col=np.where((s==1)[...,None],np.where(mid[...,None],YE,BL),WH).astype(float)
srt=np.sort(np.stack([ax,ay,az]),axis=0)
eF=(srt[2]-srt[1])*1.4; eU=np.minimum(np.abs(u+1/3),np.abs(u-1/3))*m*.9
e=np.minimum(eF,eU)
groove=np.clip(e/0.012,0,1); groove=groove*groove*(3-2*groove)   # 0 en la costura
col*= (0.55+0.45*groove)[...,None]
# leve variación de cuero
rng=np.random.default_rng(3); n=rng.normal(0,1,(H//8,W//8)); n=np.array(Image.fromarray(((n*20)+128).clip(0,255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(float)/255-.5
col*= (1+n*0.06)[...,None]
Image.fromarray(col.clip(0,255).astype(np.uint8)).save(O+'ball_col.png')
bump=(groove*255).astype(np.uint8)
Image.fromarray(bump).filter(ImageFilter.GaussianBlur(1.2)).save(O+'ball_bump.png')
# --- suelo: zona libre oscura + pista naranja + líneas (área 20 x 34 m, 60 px/m) ---
PX=60;FW,FD=20,34;w,h=FW*PX,FD*PX
im=Image.new('RGB',(w,h),(38,46,62));d=ImageDraw.Draw(im)
X0=lambda x:int((x+FW/2)*PX); Y0=lambda y:int((FD/2-y)*PX)
d.rectangle([X0(-4.5),Y0(9),X0(4.5),Y0(-9)],fill=(196,112,58))
lw=int(.05*PX)
def L(x1,y1,x2,y2): d.line([X0(x1),Y0(y1),X0(x2),Y0(y2)],fill=(245,242,236),width=lw)
L(-4.5,9,4.5,9);L(-4.5,-9,4.5,-9);L(-4.5,9,-4.5,-9);L(4.5,9,4.5,-9)
for y in (0,3,-3): L(-4.5,y,4.5,y)
im.save(O+'court.png')
# --- red: cuadrícula 10 cm, alfa ---
nw,nh=2000,200;net=Image.new('RGBA',(nw,nh),(0,0,0,0));dn=ImageDraw.Draw(net)
for x in range(0,nw+1,20): dn.line([x,0,x,nh],fill=(12,12,14,255),width=2)
for y in range(0,nh+1,20): dn.line([0,y,nw,y],fill=(12,12,14,255),width=2)
net.save(O+'net.png')
print('ok')
