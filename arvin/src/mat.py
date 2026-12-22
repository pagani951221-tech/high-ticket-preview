# 把 Poly Haven（CC0）材質壓成網頁用的小圖：python arvin/src/mat.py <材質資料夾>；工具函式沿用 high-ticket-10/_src/mat.py
import sys;sys.dont_write_bytecode=True
import sys,os
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'../../../high-ticket-10/_src'))
import mat as m,numpy as np
m.ROOT=os.path.dirname(os.path.dirname(H))+'/'
# 燈光壓成近中性的白，牆才不會染成橘色
import cv2
a=cv2.imread(m.S+'photo_studio_loft_hall.hdr',-1)[...,::-1];a=m.rs(a,1024,512);a=a*.18+m.lum(a)[...,None]*np.array([.82,.83,.85],np.float32);a*=.5/np.median(a.mean(2));m.sv('arvin','light',np.log2(1+np.minimum(a,m.MX)*m.K)/np.log2(1+m.MX*m.K),90,0)
o=m.rs(m.rd('oak_veneer_01_d.jpg'),1024);l=m.lum(o)[...,None]
m.sv('arvin','oak',np.clip((o*.2+l*.8*np.array([1.05,1,.93],np.float32))/l.mean()*.70,0,1),80)
m.sv('arvin','oak_n',m.nrm('oak_veneer_01',1024,1.5),80)
m.sv('arvin','weave_n',m.nrm('poly_wool_herringbone',1024,1.3),78)
