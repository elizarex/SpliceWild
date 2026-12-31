/* The game, copied into desktop/app with nothing left to fetch from the internet. The game itself is not changed. */
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';
const H=path.dirname(fileURLToPath(import.meta.url)),R=path.join(H,'..'),A=path.join(H,'app'),N=path.join(H,'node_modules');
fs.rmSync(A,{recursive:true,force:true});fs.mkdirSync(path.join(A,'lib/fonts'),{recursive:true});
for(const d of['js','anims','img','music','vendor'])fs.cpSync(path.join(R,d),path.join(A,d),{recursive:true});
for(const f of fs.readdirSync(R))if(f.endsWith('.css'))fs.copyFileSync(path.join(R,f),path.join(A,f));
fs.copyFileSync(path.join(N,'three/build/three.min.js'),path.join(A,'lib/three.min.js'));fs.cpSync(path.join(N,'three/examples/js'),path.join(A,'lib/three'),{recursive:true});
let css='';for(const[pkg,name,ws]of[['lilita-one','Lilita One',[400]],['baloo-2','Baloo 2',[500,600,700,800]],['chakra-petch','Chakra Petch',[600,700]],['barlow','Barlow',[500,600,700]],['orbitron','Orbitron',[700,900]]])for(const w of ws){const f=`${pkg}-latin-${w}-normal.woff2`;fs.copyFileSync(path.join(N,'@fontsource',pkg,'files',f),path.join(A,'lib/fonts',f));css+=`@font-face{font-family:"${name}";font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2")}\n`}
fs.writeFileSync(path.join(A,'lib/fonts.css'),css);
const swap=(t,a,b,n)=>{if(!(a instanceof RegExp?a.test(t):t.includes(a)))throw Error('build.mjs: '+n+' was not found. Did the game change?');return t.replace(a,()=>b)};
let h=fs.readFileSync(path.join(R,'index.html'),'utf8');h=swap(h,/<link[^>]*fonts\.googleapis\.com[^>]*>/,'<link rel="stylesheet" href="lib/fonts.css">','the font link');h=swap(h,/<script src="https:\/\/cdnjs[^"]*three\.min\.js"[^>]*><\/script>/,'<script src="lib/three.min.js"></script>\n<script src="lib/desktop.js"></script>','three.js');h=h.replace(/<link[^>]*(fonts\.gstatic|preconnect)[^>]*>/g,'');fs.writeFileSync(path.join(A,'index.html'),h);
const im=path.join(A,'js/animimport.js');fs.writeFileSync(im,swap(fs.readFileSync(im,'utf8'),'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/','lib/three/','the import helper'));
const g=path.join(A,'js/game.js');fs.writeFileSync(g,swap(fs.readFileSync(g,'utf8'),'in this browser and to your account, so you can pick it up on another device.','on this computer, in Documents, Splicewild.','the words about saving'));
fs.copyFileSync(path.join(H,'shell/desktop.js'),path.join(A,'lib/desktop.js'));
const left=[];(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){if(!/lib.three$|vendor$/.test(p))walk(p)}else if(/\.(js|css|html)$/.test(f.name))for(const m of fs.readFileSync(p,'utf8').matchAll(/https?:\/\/(?!www\.w3\.org)[a-z0-9.-]+\.[a-z]{2,}[^"'\s)]*/gi))left.push(f.name+' '+m[0].slice(0,80))}})(A);
console.log('app is ready'+(left.length?'. Still pointing outside: '+[...new Set(left)].join(', '):', nothing points outside'));
