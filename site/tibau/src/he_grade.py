S0='/tmp/claude-0/s/896661208227/scratchpad/'; t=open(S0+'bl3d/build.py').read(); t=t[:t.index('# ---------- materiais ----------')]
exec(compile(t,'b','exec')); import numpy as np
g=np.array([[HE(x,y) for x in range(-1000,1001,8)] for y in range(-1000,1001,8)],'f4'); np.save(S0+'ativos/he.npy',g)
f=np.array([[HE(x,y) for x in range(-120,121,2)] for y in range(-120,121,2)],'f4'); np.save(S0+'ativos/he2.npy',f); print(g.shape,g.min(),g.max())
