#!/usr/bin/env python3
"""ui/src -> ui/index.html: one file with everything in it, the same for the plugin and for a browser.
Run it after every change in ui/src, and after tools/build_wasm.sh."""
import base64, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / 'ui'
src = root / 'src'
read = lambda n: (src / n).read_text(encoding='utf-8').strip()
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
fonts = ''.join(f"@font-face{{font-family:'Hanken Grotesk';font-weight:{w};src:url(data:font/woff2;base64,{b64(root / 'fonts' / f'HankenGrotesk-{w}.woff2')}) format('woff2')}}\n" for w in (400, 500))
css = '\n'.join(l for l in read('style.css').split('\n') if 'F400' not in l and 'F500' not in l)
import re
css = re.sub(r'@font-face\s*\{[^}]*\}\s*', '', css)
script = lambda *names: '<script>\n' + '\n'.join(read(n) for n in names).replace('/*MORE*/', '\n'.join(read(n) for n in ('desk.js', 'work.js', 'tags.js', 'seq.js', 'browse.js', 'keys.js', 'mods.js'))) + '\n</script>\n'
page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>perkiestra</title>
<style>
{fonts}{css}
</style></head><body>
{read('body.html')}
<script id="worklet" type="text/plain">
{read('worklet.js')}
</script>
{script('levels.js', 'pairs.js', 'fits.js', 'newdrums.js', 'drums.js', 'recipes.js')}{script('rhythms.js')}{script('cma.js', 'ears.js')}<script>
const WASM64='{b64(root / 'engine.wasm')}';
{read('core.js')}
</script>
{script('host.js', 'app.js')}</body></html>
'''
(root / 'index.html').write_text(page, encoding='utf-8')
print(f'ui/index.html: {len(page) // 1024} KB')
