#!/usr/bin/env python3
"""ui/index.html -> ui/default.json: the first ensemble, worked out once, so that the plugin sounds before its window was ever open.
Needs playwright and a Chrome. Run it when the page changed what it hands to the engine."""
import asyncio, json, pathlib
from playwright.async_api import async_playwright
root = pathlib.Path(__file__).resolve().parent.parent
IDS = ['force', 'life', 'space', 'character', 'silk', 'wool', 'polyester', 'layers', 'noise', 'ring', 'answer', 'handover', 'becomes', 'decay', 'air', 'distance', 'drive', 'crush', 'skip', 'spring', 'backwards', 'approach', 'rolls', 'pace', 'together', 'depth', 'human', 'volume', 'morph', None, 'swing', 'fills', 'youx', 'youy', 'youz', 'youturn', 'listening', 'play', 'lookahead', 'apart', 'place', 'pattern', 'density'] + [None] * 5 + [f'drum{s + 1}{k}' for s in range(8) for k in ('around', 'distance', 'height', 'loudness', 'mute', 'solo', 'hall', 'attack', 'sustain', 'coarse', 'fine', 'timing', 'tone', 'spacing')]
JS = """()=>{const T=window.__t,b=f=>{if(!f)return'';const u=new Uint8Array(new Float32Array(f).buffer);let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s)};
T.load(T.ENS.find(e=>e[0]==='middle east'));T.S.seats.forEach((s,i)=>s.seed=100+i*7);return{snap:T.snap(),q:T.numbersNow(),pieces:T.pieces().map(b)}}"""
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        g = await b.new_page()
        await g.goto((root / 'ui' / 'index.html').as_uri())
        await g.wait_for_timeout(400)
        r = await g.evaluate(JS)
        await b.close()
    q = [[IDS[int(k)], v] for k, v in r['q'].items() if IDS[int(k)] != 'listening']
    (root / 'ui' / 'default.json').write_text(json.dumps({'snap': r['snap'], 'version': '3', 'page': 'ensemble', 'way': 0, 'q': q, 'pieces': r['pieces']}, ensure_ascii=True))
    print('ui/default.json:', len(q), 'settings,', sum(map(len, r['pieces'])) // 1024, 'KB of pieces')
asyncio.run(main())
