# Monta arte/lutadores.webp: um busto por lutador do duelo, na ordem de src/dados/lutadores.js (6 colunas x 6 linhas).
import json, os, re, sys
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = 160
L = re.findall(r"^  (\w+): \{ nome: '[^']+', h: '(\w+)'(?:, cl: '(\w+)')?(?:, kit: '(\w+)')?", open(R + '/src/dados/lutadores.js').read(), re.M)
A = Image.new('RGBA', (T * 6, T * 6))
for i, (k, h, cl, arte) in enumerate(L):
    f = next(n for n in (arte and 'c_' + arte, 'c_' + (cl or ''), h) if n and os.path.exists(f'{R}/medidas/{n}.json')); d = json.load(open(f'{R}/medidas/{f}.json'))['q']; q = d['lado']
    im = Image.open(f'{R}/arte/a_{f}.webp').convert('RGBA').crop((q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h']))
    if q['dir'] < 0: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    b = im.getbbox(); im = im.crop(b); e = q.get('es') or {}; cab = next((x for x in e.get('b', []) if x[0] == 'c'), None); cx = ((q['w'] - cab[2] if q['dir'] < 0 else cab[2]) - b[0]) if cab else im.width / 2; topo = max(0, (cab[5] if cab else 0) - b[1] - 22)
    s = im.height * .52; c = im.crop((int(cx - s * .5), int(topo), int(cx + s * .5), int(topo + s))).resize((T, T), Image.LANCZOS); A.paste(c, (i % 6 * T, i // 6 * T)); print(k, f, end='; ')
A.save(R + '/arte/lutadores.webp', quality=86, method=6); print(len(L), os.path.getsize(R + '/arte/lutadores.webp'))
