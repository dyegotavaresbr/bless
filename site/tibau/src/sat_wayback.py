# mosaico z18 da versão mais recente do Esri Wayback, mesmo centro/extensão de z18b (sat.json)
import math,urllib.request,io,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
lat,lon=-4.84146364,-37.25240031;z=int(sys.argv[1]);r=int(sys.argv[2]);out=sys.argv[3]
U='https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/3692/{z}/{y}/{x}'
n=2**z;fx=(lon+180)/360*n;fy=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n;cx,cy=int(fx),int(fy)
im=Image.new('RGB',((2*r+1)*256,(2*r+1)*256))
def f(a):
    dx,dy=a;d=urllib.request.urlopen(urllib.request.Request(U.format(z=z,y=cy+dy,x=cx+dx),headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read()
    return dx,dy,Image.open(io.BytesIO(d)).convert('RGB')
with ThreadPoolExecutor(8) as ex:
    for dx,dy,t in ex.map(f,[(dx,dy) for dx in range(-r,r+1) for dy in range(-r,r+1)]):im.paste(t,((dx+r)*256,(dy+r)*256))
im.save(out,quality=95);print(out,im.size,round((fx-cx+r)*256,1),round((fy-cy+r)*256,1))
