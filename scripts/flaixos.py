# Flaixos per segon d'un vídeo (seguretat: epilèpsia fotosensible, límit 3). Ús: python3 scripts/flaixos.py <vídeo a 30 fps>…  (els grava scripts/videos.cjs o scripts/intro.cjs)
# compta parelles de canvis oposats de luminància relativa >= 0.1 (amb la part fosca < 0.8) per cel·la; flaixos/s en finestres d'1 s, àrea >= 25 %
import sys, subprocess, numpy as np
for f in sys.argv[1:]:
    W,H=32,18
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    v=np.frombuffer(raw,np.uint8).reshape(-1,H*W).astype(float)/255; fps=30
    L=np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
    T=len(L); ev=np.zeros((T,H*W),bool)
    for c in range(H*W):
        ref=L[0,c]; d=0
        lo=hi=L[0,c]
        for t in range(1,T):
            x=L[t,c]; lo=min(lo,x); hi=max(hi,x)
            if d<=0 and x-lo>=.1 and lo<.8: ev[t,c]=True; d=1; hi=x; lo=x
            elif d>=0 and hi-x>=.1 and x<.8: ev[t,c]=True; d=-1; lo=x; hi=x
            if d>0: lo=x if x>hi else lo; 
    w=np.array([ev[t:t+fps].sum(0) for t in range(max(1,T-fps+1))])/2 # flaixos per finestra i cel·la
    b=np.sort(w,1)[:,-int(H*W*.25)]; print('  finestres amb >2:', sorted({round(t/30,1) for t in np.where(b>2)[0]})[:40])
    print(f.split('/')[-1], 'frames',T,'màx flaixos/s en una cel·la',w.max(),'· amb >=25% de la pantalla', np.sort(w,1)[:,-int(H*W*.25)].max(), '· salt màx de la mitjana', round(float(np.abs(np.diff(L.mean(1))).max()),3))
