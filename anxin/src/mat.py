# 材質：python anxin/src/mat.py <Poly Haven 材質資料夾>；工具函式沿用 high-ticket-10/_src/mat.py
import sys;sys.dont_write_bytecode=True
import sys,os,cv2,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'../../../high-ticket-10/_src'))
import mat as m
m.ROOT=os.path.dirname(os.path.dirname(H))+'/'
a=cv2.imread(m.S+'white_studio_05.hdr',-1)[...,::-1];a=m.rs(a,1024,512);a=a*.3+m.lum(a)[...,None]*.7;a*=.5/np.median(a.mean(2));m.sv('anxin','light',np.log2(1+np.minimum(a,m.MX)*m.K)/np.log2(1+m.MX*m.K),90,0)
m.sv('anxin','linen_n',m.nrm('rough_linen',1024,1.6),76)
o=m.rs(m.rd('oak_veneer_01_d.jpg'),1024);l=m.lum(o)[...,None];m.sv('anxin','oak',np.clip((o*.35+l*.65*np.array([1.08,1,.88],np.float32))/l.mean()*.66,0,1),80)
# 湯：原本那張 CC0 照片，只取碗裡的部分，碗換成立體的
b=Image.open(os.path.join(H,'../img/bowl.webp')).convert('RGB');n=1100;b=b.crop((int(n*.085),int(n*.135),int(n*.945),int(n*.995))).resize((900,900),1);m.sv('anxin','soup',np.asarray(b,np.float32)/255,82)
