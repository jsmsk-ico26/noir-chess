const fs=require('node:fs'),es=require('esbuild')
const engine='node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232'
const read=p=>fs.readFileSync(p,'utf8'), base=p=>fs.readFileSync(p).toString('base64')
fs.mkdirSync('dist',{recursive:true})
for(let k of ['pc','mobile']) if(!fs.existsSync(k+'.png'))fs.copyFileSync('dist/20261212_noir-'+k+'-home.png',k+'.png')
const code=es.buildSync({bundle:true,write:false,entryPoints:['app.tsx'],target:'es2021',jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
const notices=['three/LICENSE','chess.js/LICENSE','react/LICENSE','react-dom/LICENSE','scheduler/LICENSE','lucide-react/LICENSE','stockfish/Copying.txt'].map(f=>f+'\n'+read('node_modules/'+f)).join('\n\n')
fs.writeFileSync('dist/NOIR-CHESS.html',`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#080e14"><title>NOIR CHESS</title>
<style>${read('style.css').replace('pc.png','data:image/png;base64,'+base('pc.png')).replace('mobile.png','data:image/png;base64,'+base('mobile.png'))}</style><div id="root"></div>
<template id="license">Stockfish.js 17.1 Lite (GPLv3) https://github.com/nmrugg/stockfish.js
${notices.replaceAll('<','&lt;')}</template>
<script>window.fish=[${JSON.stringify(read(engine+'.js')).replaceAll('</','<\\/')},"${base(engine+'.wasm')}"]</script>
<script>${code.replaceAll('</script','<\\/script')}</script></html>`)

