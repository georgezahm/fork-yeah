"""Build Fork Yeah.
   python3 tools/build.py           -> index.html and icons/ in the repo root (public, no built-in plan)
   python3 tools/build.py --with-plan private/plan.json -> build/index.html (single file with a built-in plan)
"""
import json, base64, io, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
rd = lambda p: open(p, encoding='utf-8').read()

def logo_png(size, bg='#D2572B', pad=0.0, rounded=False):
    S = 4; N = size * S
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle([0, 0, N - 1, N - 1], radius=int(N * 0.25), fill=bg)
    else: d.rectangle([0, 0, N, N], fill=bg)
    inner = N * (1 - 2 * pad); off = N * pad; k = inner / 160
    def rr(x, y, w, h, r, c): d.rounded_rectangle([off + x * k, off + y * k, off + (x + w) * k, off + (y + h) * k], radius=r * k, fill=c)
    for x, y, w, h, r in [(52, 60, 12, 34, 6), (74, 46, 12, 48, 6), (96, 32, 12, 62, 6), (52, 82, 56, 18, 9), (73, 92, 14, 44, 7)]: rr(x, y, w, h, r, '#FFF6EA')
    pts = [(124, 22), (127, 30), (135, 33), (127, 36), (124, 44), (121, 36), (113, 33), (121, 30)]
    d.polygon([(off + a * k, off + b * k) for a, b in pts], fill='#F2A93B')
    return im.resize((size, size), Image.LANCZOS)

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()

def foods_json():
    out = []
    for l in open(os.path.join(ROOT, 'tools', 'foods.txt'), encoding='utf-8'):
        l = l.strip()
        if not l or l.startswith('#'): continue
        name, icon, por = l.split('|')
        for p in por.split(';'):
            lab, k = p.rsplit('=', 1)
            out.append([name + ' (' + lab + ')', int(k), icon])
    return json.dumps(out, separators=(',', ':'), ensure_ascii=False)

def build(plan_json, pwa):
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="36" fill="#D2572B"/><rect x="52" y="60" width="12" height="34" rx="6" fill="#FFF4E6"/><rect x="74" y="46" width="12" height="48" rx="6" fill="#FFF4E6"/><rect x="96" y="32" width="12" height="62" rx="6" fill="#FFF4E6"/><rect x="52" y="82" width="56" height="18" rx="9" fill="#FFF4E6"/><rect x="73" y="92" width="14" height="44" rx="7" fill="#FFF4E6"/><path d="M124 22 L127 30 L135 33 L127 36 L124 44 L121 36 L113 33 L121 30 Z" fill="#F2A93B"/></svg>'
    svgu = 'data:image/svg+xml,' + svg.replace('#', '%23').replace('"', "'").replace('<', '%3C').replace('>', '%3E')
    h = rd(os.path.join(SRC, 'shell.html'))
    h = h.replace('/*ICON_SVG*/', svgu)
    h = h.replace('/*ICON_PNG*/', 'icons/apple-touch-icon.png' if pwa else 'data:image/png;base64,' + base64.b64encode(png_bytes(logo_png(180))).decode())
    for ph, f in [('/*PARSER*/', 'parser.js'), ('/*DATA*/', 'data.js'), ('/*ICONS*/', 'icons.js'), ('/*I18N*/', 'i18n.js'), ('/*APP*/', 'app.js')]:
        h = h.replace(ph, rd(os.path.join(SRC, f)).replace('</script', '<\\/script'))
    h = h.replace('/*PLAN*/', plan_json).replace('/*FOODS*/', foods_json())
    h = h.replace('/*PWA_HEAD*/', '<link rel="manifest" href="manifest.webmanifest">' if pwa else '')
    h = h.replace('/*PWA_BODY*/', "<script>if('serviceWorker' in navigator && location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}</script>" if pwa else '')
    return h

if __name__ == '__main__':
    if '--with-plan' in sys.argv:
        p = sys.argv[sys.argv.index('--with-plan') + 1]
        plan = json.dumps(json.load(open(p)), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
        os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True)
        open(os.path.join(ROOT, 'build', 'index.html'), 'w', encoding='utf-8').write(build(plan, False))
        print('build/index.html')
    else:
        site = ROOT; os.makedirs(os.path.join(site, 'icons'), exist_ok=True)
        open(os.path.join(site, 'index.html'), 'w', encoding='utf-8').write(build('null', True))
        logo_png(192, rounded=True).save(os.path.join(site, 'icons', 'icon-192.png'))
        logo_png(512, rounded=True).save(os.path.join(site, 'icons', 'icon-512.png'))
        logo_png(512, pad=0.12).save(os.path.join(site, 'icons', 'maskable-512.png'))
        logo_png(180).convert('RGB').save(os.path.join(site, 'icons', 'apple-touch-icon.png'))
        print('index.html')
