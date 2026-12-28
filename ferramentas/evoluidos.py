# Monta arte/evoluidos.webp: um busto por forma evoluída do Auren (4 colunas x 2 linhas), na ordem de EVS em src/ui.js.
import json, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = 160
L = 'campeao paladino arqueiro mago clerigo assassino berserker monge'.split(); A = Image.new('RGBA', (T * 4, T * 2))
for i, k in enumerate(L):
    q = json.load(open(f'{R}/medidas/c_{k}2.json'))['q']['frente']; im = Image.open(f'{R}/arte/a_c_{k}2.webp').convert('RGBA').crop((q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h']))
    cab = next(x for x in q['es']['b'] if x[0] == 'c'); s = q['h'] * .42; topo = max(0, cab[5] - 26); A.paste(im.crop((int(cab[2] - s / 2), int(topo), int(cab[2] + s / 2), int(topo + s))).resize((T, T), Image.LANCZOS), (i % 4 * T, i // 4 * T))
A.save(R + '/arte/evoluidos.webp', quality=88, method=6); print(os.path.getsize(R + '/arte/evoluidos.webp'))
