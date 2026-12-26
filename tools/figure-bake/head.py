import cv2,numpy as np
from PIL import Image
D="./"  # folder that holds nikhil-suit.png, the portrait with its background removed
im=Image.open(D+'nikhil-suit.png');X0,Y0,X1,Y1=140,0,500,480
a=np.array(im.crop((X0,Y0,X1,Y1)));rgb=a[:,:,:3];al=a[:,:,3]
S=3;R=cv2.resize(rgb,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4);A=cv2.resize(al,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
H,W=A.shape
P=lambda pts:np.array([[(x-X0)*S,(y-Y0)*S] for x,y in pts],np.int32)
m=(A>150).astype(np.uint8)
# ears, traced on the original pixels (right one was lost in the old cut-out)
cv2.fillPoly(m,[P([(448,188),(455,186),(462,192),(467,205),(470,222),(473,238),(474,252),(473,264),(469,272),(462,274),(455,270),(448,262),(442,300),(436,300)])],1)
cv2.fillPoly(m,[P([(187,234),(192,232),(198,236),(203,250),(211,285),(217,305),(217,315),(210,319),(203,316),(200,305),(196,280),(190,256),(186,242)])],1)
# below the jaw: neck only, no shirt, no brick
low=np.zeros_like(m);cv2.fillPoly(low,[P([(100,0),(520,0),(520,276),(452,276),(446,300),(443,330),(441,362),(436,385),(421,413),(404,434),(386,452),(371,461),(355,466),(346,464),(331,453),(313,434),(293,410),(276,389),(262,372),(252,348),(236,326),(218,322),(100,322)])],1)
m&=low
m=cv2.erode(m,np.ones((3,3)),iterations=2)
f=cv2.GaussianBlur(m.astype(np.float32),(0,0),3.2);m=(f>.5).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
# pad then sticker outline
pad=36;R=cv2.copyMakeBorder(R,pad,pad,pad,pad,cv2.BORDER_REPLICATE);m=cv2.copyMakeBorder(m,pad,pad,pad,pad,cv2.BORDER_CONSTANT)
k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
# one even, calm die line: grow, bridge the notches, then smooth the curve itself
pad2=60;m=cv2.copyMakeBorder(m,pad2,pad2,pad2,pad2,cv2.BORDER_CONSTANT);R=cv2.copyMakeBorder(R,pad2,pad2,pad2,pad2,cv2.BORDER_REPLICATE);pad+=pad2
o=cv2.dilate(m,k(24));o=cv2.morphologyEx(o,cv2.MORPH_CLOSE,k(56));o=(cv2.GaussianBlur(o.astype(np.float32),(0,0),13)>.47).astype(np.uint8);o|=cv2.dilate(m,k(13))
cc,_=cv2.findContours(o,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cc=max(cc,key=len)[:,0,:].astype(np.float64)
def sm(v,sg):
    r=np.arange(-int(4*sg),int(4*sg)+1);w=np.exp(-r*r/2/sg/sg);w/=w.sum();n=len(v);return np.array([np.convolve(np.concatenate([v[-len(r):,i],v[:,i],v[:len(r),i]]),w,'same')[len(r):len(r)+n] for i in(0,1)]).T
cc=sm(cc,16);o=np.zeros_like(m);cv2.fillPoly(o,[np.round(cc*16).astype(np.int32)],1,cv2.LINE_8,4)
s=lambda q:cv2.GaussianBlur(q.astype(np.float32),(0,0),1.6)
ma=s(m)[...,None]
paper=np.array([252,249,242],np.float32)
rgbo=R.astype(np.float32)*ma+paper*(1-ma)
out=np.dstack([rgbo,s(o)*255]).clip(0,255).astype(np.uint8)
ys,xs=np.where(o);b=(xs.min()-6,ys.min()-6,xs.max()+7,ys.max()+7);print('crop',b)
out=out[b[1]:b[3],b[0]:b[2]];O=o[b[1]:b[3],b[0]:b[2]]
Image.fromarray(out).save('head-full.png')
# chin / centre in card space
h,w=O.shape;print(w,h)
c,_=cv2.findContours(O,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0,:]
off=np.array([b[0],b[1]]);step=max(1,len(cc)//190);c=cc[::step]-off;print(len(c))
import json
px=lambda x,y:[((x-X0)*S+pad-b[0])/w,((y-Y0)*S+pad-b[1])/h]
json.dump({'w':int(w),'h':int(h),'outline':[[round(float(x)/w,4),round(float(y)/h,4)] for x,y in c],'chin':px(345,388),'neck':px(355,462),'earL':px(203,245),'ear':[px(*p) for p in [(449.5,187),(455,186),(462,192),(467,205),(470,222),(473,238),(474,252),(473,264),(469,272),(462,274),(455,270),(451.5,262),(452,240),(451,215)]]},open('head.json','w'))
# opaque webp: paper fill outside so there is no fringe
fl=out[:,:,:3].copy();fl[O==0]=(252,249,242)
Image.fromarray(fl).resize((w*2//3,h*2//3),Image.LANCZOS).save('head.webp',quality=90);Image.fromarray(fl).save('head-l.webp',quality=88)
b=Image.new('RGBA',(w,h),'#7fa58a');b.alpha_composite(Image.fromarray(out));b.save('headcheck.png')
import os;print(os.path.getsize('head.webp'),open('head.json').read()[-200:])

Image.open('head.webp').save('tex/head.webp',quality=90)
