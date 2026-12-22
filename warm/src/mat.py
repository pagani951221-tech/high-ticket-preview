# 燈光：python warm/src/mat.py <Poly Haven 材質資料夾>；工具函式沿用 high-ticket-10/_src/mat.py
import sys,os,cv2,numpy as np
sys.dont_write_bytecode=True
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'../../../high-ticket-10/_src'))
import mat as m
m.ROOT=os.path.dirname(os.path.dirname(H))+'/'
a=cv2.imread(m.S+'white_studio_05.hdr',-1)[...,::-1];a=m.rs(a,1024,512);a=a*.3+m.lum(a)[...,None]*.7;a*=.5/np.median(a.mean(2));m.sv('warm','light',np.log2(1+np.minimum(a,m.MX)*m.K)/np.log2(1+m.MX*m.K),90,0)
