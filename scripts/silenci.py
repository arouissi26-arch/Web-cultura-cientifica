# Mesura del silenci: nivell de so de cada beat mentre el presentador parla.
# Ús: python3 scripts/silenci.py <registre.json>   (el genera scripts/silenci.cjs)
import json, sys
d = json.load(open(sys.argv[1])); pit = 0
print(f"{'beat':13} {'mentre parla':>13}   {'màxim del beat':>14}")
for x in d:
    a = x['parla']; ok = a < -60; pit += not ok
    f = lambda v: 'silenci' if v < -119 else f'{v:.1f} dB'
    print(f"{'✗' if not ok else ' '}{x['id']:12} {f(a):>13}   {f(x['max']):>14}" + (f"   el so s'acaba als {x['fi']:.1f} s; es parla als {x['mut']} s" if x.get('fi') else ''))
print(f"\n{len(d) - pit} de {len(d)} beats per sota de -60 dB mentre es parla.")
