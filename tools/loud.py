#!/usr/bin/env python3
"""How loud every ensemble is, for the table EVEN in ui/src/app.js. Needs playwright and a Chrome. Put 0 into the table first."""
import asyncio, pathlib
from playwright.async_api import async_playwright
JS="""()=>{const T=window.__t,o=[];for(const E of T.ENS){T.load(E);const r=[];for(const w of['Maqsum','Krakowiak','Tintal','Son clave 3-2',...(T.FITS[E[0]]||[]).slice(0,3)]){T.rhythm(w);const c=Object.create(T.core);c.setup(T.bytes(),48000,()=>{});c.on({q:{...T.numbersNow(),31:0}});c.on({piece:T.pieces().map((l,i)=>[i,l&&new Float32Array(l)])});c.on({bpm:100});const n=1024*280,L=new Float32Array(n),R=new Float32Array(n);c.fill(new Float32Array(4096),new Float32Array(4096));c.on({play:1});for(let i=0;i<n;i+=1024)c.fill(L.subarray(i,i+1024),R.subarray(i,i+1024));let p=0;for(const v of L)p=Math.max(p,Math.abs(v));r.push([loudest(L,R),p])}o.push([E[0],r.reduce((a,b)=>a+b[0],0)/r.length,Math.max(...r.map(q=>q[1]))])}return o}"""
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(); g.set_default_timeout(900000); g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:500]))
        await g.goto((pathlib.Path(__file__).resolve().parent.parent / 'ui' / 'index.html').as_uri()); await g.wait_for_timeout(500)
        for n,l,p in await g.evaluate(JS): print(n.ljust(22),'%.1f'%l,'peak %.2f'%p)
        await b.close()
asyncio.run(main())
