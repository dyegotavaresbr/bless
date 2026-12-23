import math,urllib.request,io,json
from PIL import Image;import numpy as np
lat,lon=-4.84146364,-37.25240031;z=15;r=2
n=2**z;fx=(lon+180)/360*n;fy=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n;cx,cy=int(fx),int(fy)
im=np.zeros(((2*r+1)*256,(2*r+1)*256))
for dx in range(-r,r+1):
  for dy in range(-r,r+1):
    d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{cx+dx}/{cy+dy}.png',timeout=30).read()
    a=np.array(Image.open(io.BytesIO(d)).convert('RGB')).astype(float)
    im[(dy+r)*256:(dy+r+1)*256,(dx+r)*256:(dx+r+1)*256]=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
px=(fx-cx+r)*256;py=(fy-cy+r)*256;mpp=156543.03392*math.cos(math.radians(lat))/n
np.save('dem/dem.npy',im);json.dump({'cu':px,'cv':py,'mpp':mpp,'w':im.shape[1]},open('dem/dem.json','w'))
print(im.shape,px,py,mpp,im.min(),im.max(),im[int(py),int(px)])
c=im[int(py)-60:int(py)+60:12,int(px)-60:int(px)+60:12];print(np.round(c).astype(int))
v=(im-im.min())/(im.max()-im.min());Image.fromarray((v*255).astype('uint8')).save('dem/dem.png')
