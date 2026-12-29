# Completa un cielo con un lado despejado: pone ahí las nubes del otro, reflejadas respecto al sol.
# La unión cae a más de 50 grados del sol, donde nunca se ven los dos lados a la vez.
# Uso: python3 cielo_lados.py entrada.jpg salida.jpg   (la entrada la hace cielo.py; U0 es dónde está el sol)
import sys, numpy as np
from PIL import Image
U0=.6373
a=np.asarray(Image.open(sys.argv[1]).convert('RGB'),dtype=np.float32)/255; h,w,_=a.shape
s=((np.arange(w)+.5)/w-U0+.5)%1-.5; f=lambda a,b:(lambda q:q*q*(3-2*q))(np.clip((s-a)/(b-a),0,1)); k=np.where(s>0,f(.135,.215)*(1-f(.335,.43)),0)
j=np.round(((U0-s)%1)*w-.5).astype(int)%w; m=a[:,j]
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4); srg=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
o=srg(lin(a)*(1-k[None,:,None])+lin(m)*k[None,:,None]); Image.fromarray(np.uint8(np.clip(o,0,1)*255+.5)).save(sys.argv[2],quality=87,subsampling=0,optimize=True)
