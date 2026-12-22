# artes dos quadros (originais, geradas): mar em faixas, dunas com sol, folhas de coqueiro
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math
rg=np.random.default_rng(4)
def tex(im,s=7):
    a=np.asarray(im).astype('f4'); n=rg.normal(0,1,a.shape[:2]); n=np.asarray(Image.fromarray((n*40+128).clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(1.2))).astype('f4')-128
    return Image.fromarray((a+n[...,None]*s/14).clip(0,255).astype('u1'))
def mar(w,h):
    im=Image.new('RGB',(w,h),'#efe3cd'); d=ImageDraw.Draw(im); cs=['#dfe8e6','#a9cdd0','#5f9fae','#2f7389','#1f546d','#3b8296','#9cc7c9','#f3ecdc','#e2c99f','#d3b27f']
    y0=h*.34
    d.ellipse([w*.62,h*.1,w*.62+h*.2,h*.3],fill='#e39a5b')
    for k,c in enumerate(cs):
        y=y0+(h-y0)*k/len(cs); p=[(x,y+h*.018*math.sin(x/w*7+k*1.3)+h*.012*math.sin(x/w*15+k*2.1)) for x in range(0,w+8,8)]; d.polygon(p+[(w,h),(0,h)],fill=c)
    return tex(im)
def dunas(w,h):
    im=Image.new('RGB',(w,h),'#f0dcc0'); d=ImageDraw.Draw(im); d.ellipse([w*.3,h*.16,w*.3+w*.42,h*.16+w*.42],fill='#d9774a')
    for k,c in enumerate(['#e7b98a','#d49a68','#b8774c','#8c5238']):
        y=h*(.52+.12*k); p=[(x,y+h*.05*math.sin(x/w*4.2+k*1.9)) for x in range(0,w+8,8)]; d.polygon(p+[(w,h),(0,h)],fill=c)
    return tex(im)
def folhas(w,h):
    im=Image.new('RGB',(w,h),'#f2ece0'); d=ImageDraw.Draw(im)
    for (x,y,a,L,c) in [(.5,1.0,-1.62,.86,'#3f6b4a'),(.3,1.02,-1.9,.7,'#6d9468'),(.72,1.02,-1.22,.72,'#87a77c')]:
        for t in np.linspace(.12,1,26):
            bx,by=w*x+math.cos(a)*L*h*t,h*y+math.sin(a)*L*h*t
            for s in(1,-1):
                l=h*.26*math.sin(math.pi*min(1,t*.9+.12)); aa=a+s*(.95-.35*t); ex,ey=bx+math.cos(aa)*l,by+math.sin(aa)*l; nx,ny=-math.sin(aa)*h*.008,math.cos(aa)*h*.008
                d.polygon([(bx-nx,by-ny),((bx+ex)/2-nx*2,(by+ey)/2-ny*2),(ex,ey),((bx+ex)/2+nx*2,(by+ey)/2+ny*2),(bx+nx,by+ny)],fill=c)
    return tex(im,5)
mar(1200,800).save('bl3d/q_mar.png'); dunas(640,880).save('bl3d/q_dunas.png'); folhas(640,880).save('bl3d/q_folhas.png')
