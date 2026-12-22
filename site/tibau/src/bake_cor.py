# Só a cor (albedo) dos mesmos atlas, sem ruído: permite filtrar a luz separada da textura. uso: bake_cor.py int [RES]
import sys, os; RES_ = sys.argv[2] if len(sys.argv) > 2 else '4096'
S0 = '/tmp/claude-0/s/896661208227/scratchpad/'; src = open(S0 + 'bl3d/bake_int.py').read().split('# dia: o céu')[0].replace("OUT = S + 'bake/'", "OUT = S + 'bk6/'")
sys.argv = ['x', RES_, '4']; exec(src)
for g, L in AT.items(): BL.cor([o for o in L if usa(o)], RES, S + f'bake/cor/{g}'); print('cor', g, flush=True)
