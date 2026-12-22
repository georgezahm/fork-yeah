"""Build Shawki.
   python3 tools/build.py           -> index.html and icons/ in the repo root (public, no built-in plan)
   python3 tools/build.py --with-plan private/plan.json -> build/index.html (single file with a built-in plan)
"""
import re, json, base64, io, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
rd = lambda p: open(p, encoding='utf-8').read()

LOGO_INNER = open(os.path.join(ROOT, 'tools', 'logo-inner.svg'), encoding='utf-8').read().strip()

def logo_svg(rx=36, pad=0.0):
    k = 1 - 2 * pad; off = 160 * pad
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="%s" fill="#D2572B"/>'
            '<g transform="translate(%.2f %.2f) scale(%.4f)">%s</g></svg>') % (rx, off, off, k, LOGO_INNER)

def logo_png(size, pad=0.0, rounded=False):
    """Renders the logo with rsvg-convert (librsvg). Square tile unless rounded."""
    import subprocess, tempfile
    with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False) as f:
        f.write(logo_svg(40 if rounded else 0, pad)); p = f.name
    out = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), p], capture_output=True, check=True).stdout
    os.unlink(p)
    return Image.open(io.BytesIO(out)).convert('RGBA')

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()

STOP = {'and', 'with', 'the', 'a', 'of', 'fresh', 'plain'}
def norm_name(n):
    # one key for near-duplicates: 'Dried figs' = 'Fig dried', 'Tahini sauce (tarator)' = 'Tahini sauce'
    n = re.sub(r'\(.*?\)', '', n.lower())
    n = re.sub(r'[^a-z0-9 ]', ' ', n)
    return ' '.join(sorted(w.rstrip('s') for w in n.split() if w not in STOP))

def foods_json():
    out, seen = [], set()
    lines = []
    for fn in ('foods.txt', 'foods2.txt', 'foods3.txt', 'foods4.txt', 'foods5.txt'):
        p = os.path.join(ROOT, 'tools', fn)
        if os.path.exists(p): lines += open(p, encoding='utf-8').read().splitlines()
    for l in lines:
        l = l.strip()
        if not l or l.startswith('#'): continue
        name, icon, por = l.split('|')
        key = norm_name(name)
        if key in seen: continue
        seen.add(key)
        for p in por.split(';'):
            lab, k = p.rsplit('=', 1)
            out.append([name + ' (' + lab + ')', int(k), icon])
    return json.dumps(out, separators=(',', ':'), ensure_ascii=False)

def fonts_css():
    fd = os.path.join(ROOT, 'fonts'); u = lambda f: 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(fd, f), 'rb').read()).decode()
    lat = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
    ara = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'
    ff = lambda fam, w, f, r: "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(%s) format('woff2');unicode-range:%s}" % (fam, w, u(f), r)
    return ff('Nunito', '200 1000', 'nunito-latin.woff2', lat) + ff('Baloo Bhaijaan 2', '400 800', 'baloo-arabic.woff2', ara) + ff('Baloo Bhaijaan 2', '400 800', 'baloo-latin.woff2', lat)

def build(plan_json, pwa):
    svg = logo_svg()
    svgu = 'data:image/svg+xml,' + svg.replace('#', '%23').replace('"', "'").replace('<', '%3C').replace('>', '%3E')
    h = rd(os.path.join(SRC, 'shell.html'))
    h = h.replace('/*ICON_SVG*/', svgu).replace('/*FONTS*/', fonts_css())
    h = h.replace('/*ICON_PNG*/', 'icons/apple-touch-icon.png' if pwa else 'data:image/png;base64,' + base64.b64encode(png_bytes(logo_png(180))).decode())
    for ph, f in [('/*PARSER*/', 'parser.js'), ('/*DATA*/', 'data.js'), ('/*ICONS*/', 'icons.js'), ('/*I18N*/', 'i18n.js'), ('/*APP*/', ['app.js', 'v3.js', 'lina_art.js', 'rig.js', 'look.js', 'fix18.js', 's3pose.js', 'shawki3d.js', 'v3d.js'])]:
        src = rd(os.path.join(SRC, f[0])) if isinstance(f, list) else rd(os.path.join(SRC, f))
        if isinstance(f, list):  # v3.js goes inside app.js's strict block, just before its closing brace
            k = src.rstrip().rfind('}'); src = src[:k] + '\n' + '\n'.join(rd(os.path.join(SRC, x)) for x in f[1:]) + '\n' + src[k:]
        h = h.replace(ph, src.replace('</script', '<\\/script'))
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
        sys.path.insert(0, os.path.join(ROOT, 'tools'))
        import prices_to_json
        print('prices.json:', prices_to_json.convert(), 'items')
