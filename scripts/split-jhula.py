import cv2, numpy as np
src='/Users/nishimalik/Downloads/office_work/laadli/public/art/tree.webp'
im=cv2.imread(src); h,w=im.shape[:2]
poly=np.array([(1022,222),(1300,222),(1308,330),(1330,440),(1398,498),(1442,590),(1440,668),(1365,700),(1348,808),(1250,852),(1236,896),(1150,896),(1085,850),(1062,840),(965,766),(936,708),(856,632),(860,560),(918,500),(944,420),(1000,330)],np.int32)
m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[poly],255)
a=cv2.GaussianBlur(m,(0,0),3)
ramp=np.clip((np.arange(h)-222)/12,0,1)[:,None]
a=(a*ramp).astype(np.uint8)
sw=cv2.cvtColor(im,cv2.COLOR_BGR2BGRA); sw[:,:,3]=a
# still layer: fill the swing area with plain night sky taken from the empty left of the canvas
hole=cv2.dilate(m,np.ones((9,9),np.uint8)); hole[:226]=0
patch=np.roll(im,-640,axis=1).astype(float)
ring=cv2.dilate(hole,np.ones((31,31),np.uint8))-hole
b,g,r=[im[:,:,i].astype(int) for i in range(3)]; nv=(ring>0)&((b-np.maximum(r,g))>22)&(np.maximum(np.maximum(r,g),b)<130)
d=(im.astype(float)[nv].mean(0)-patch[nv].mean(0)); print(d)
patch=np.clip(patch+d,0,255)
f=cv2.GaussianBlur(hole,(0,0),4)[:,:,None]/255
base=(im*(1-f)+patch*f).astype(np.uint8)
o='/Users/nishimalik/Downloads/office_work/laadli/public/art/'
cv2.imwrite(o+'tree-still.webp',base,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(o+'tree-jhula.webp',sw,[cv2.IMWRITE_WEBP_QUALITY,90])
cv2.imwrite('base_crop.png',base[0:950,800:1479])
# preview: swing rotated 3deg about the branch over the still layer
M=cv2.getRotationMatrix2D((1160,40),2,1); r=cv2.warpAffine(sw,M,(w,h))
al=r[:,:,3:]/255; comp=(base*(1-al)+r[:,:,:3]*al).astype(np.uint8)
cv2.imwrite('rot_crop.png',comp[0:950,800:1479])
