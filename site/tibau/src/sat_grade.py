import cv2,numpy as np,sys
ref=cv2.imread(sys.argv[1]);ref=ref[int(ref.shape[0]*.33):]  # só a parte de terra da captura do Google Earth
def stats(im):
    l=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32).reshape(-1,3);return l.mean(0),l.std(0)
src=cv2.imread('sat/z18b.jpg');c=src[700:2100,700:2100]   # bairro em volta do lote (sem o mar)
mr,sr=stats(ref);ms,ss=stats(c);print('ref',mr.round(1),sr.round(1),'src',ms.round(1),ss.round(1))
def grade(im,k=.85,sharp=0):
    l=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    t=(l-ms)/ss*sr+mr;kk=np.array([.45,k,k],np.float32);l=l*(1-kk)+t*kk
    out=cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
    if sharp:
        bl=cv2.GaussianBlur(out,(0,0),sharp);out=cv2.addWeighted(out,1.7,bl,-.7,0)
    return out
g18=grade(src,sharp=1.3);cv2.imwrite('sat/z18g.jpg',g18,[cv2.IMWRITE_JPEG_QUALITY,84])
z17=cv2.resize(cv2.imread('sat/z17c.jpg'),(4096,4096),interpolation=cv2.INTER_AREA)
cv2.imwrite('sat/z17g.jpg',grade(z17,sharp=1.0),[cv2.IMWRITE_JPEG_QUALITY,78])
cv2.imwrite('sat/cmp.jpg',np.hstack([src[1100:1700,1100:1700],g18[1100:1700,1100:1700]]))
