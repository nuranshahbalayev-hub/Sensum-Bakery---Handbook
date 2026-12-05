"""Compare two runs of tools/snap.js: python3 tools/snap-cmp.py <before> <after> [state-prefix] [--noxy]

Groups the differences by (property, before, after) and prints the most frequent with one example (file, element path),
so a refactor that keeps the look prints nothing, and an intended change shows up as a few lines. --noxy ignores the
position and size of elements (useful when content above them changed on purpose). Exit code 1 if anything differs."""
import collections
import json
import os
import sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
if len(args) < 2:
    sys.exit(__doc__)
a, b = args[0], args[1]
pref = args[2] if len(args) > 2 else ''
skipxy = '--noxy' in sys.argv
by = collections.Counter()
ex = {}
for f in sorted(os.listdir(a)):
    if not f.startswith(pref) or not f.endswith('.json') or f.endswith('.sel.json'):
        continue
    A = json.load(open(os.path.join(a, f), encoding='utf-8'))
    pb = os.path.join(b, f)
    B = json.load(open(pb, encoding='utf-8')) if os.path.exists(pb) else {}
    for k in set(A) | set(B):
        x, y = A.get(k), B.get(k)
        if x is None or y is None:
            key = ('missing' if y is None else 'new', k.split('>')[-1].split(':')[0])
            by[key] += 1
            ex.setdefault(key, (f, k[-90:]))
            continue
        for p in set(x) | set(y):
            if skipxy and p in ('x', 'y', 'w', 'h'):
                continue
            if x.get(p) != y.get(p):
                key = (p, str(x.get(p))[:70], str(y.get(p))[:70])
                by[key] += 1
                ex.setdefault(key, (f, k[-90:]))
for k, c in by.most_common(80):
    print(c, k, ex[k])
print(f'{sum(by.values())} difference(s)')
sys.exit(1 if by else 0)
