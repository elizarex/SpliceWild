// From the game root with Edge installed: npm install --prefix tests --no-save playwright-core three@0.128.0
// node tests/portraits.cjs
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600}});
const E=(...a)=>page.evaluate(...a),wait=(f,t=20000)=>page.waitForFunction(f,null,{timeout:t}),key=k=>page.keyboard.press(k),sleep=n=>page.waitForTimeout(n);
const errors=[];page.on('pageerror',e=>{errors.push(e.message);if(errors.length<4)console.log(e.stack)});
page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_'))console.log(m.text().slice(0,200))});
try{
await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
await page.route('**fonts.g*/**',r=>r.abort());
await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
const fs=require('fs');
const ids=await E(()=>Object.keys(ptCast)),manifest={};
for(const id of ids){
 const val=await E(id=>{
 const l=ptLook(id);if(!l)return;
 const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=384;const x=sheet.getContext('2d');
 ptStates.forEach((s,i)=>x.drawImage(ptRender(l,s),384*i,0));
 return [JSON.stringify(l),sheet.toDataURL('image/webp',.87).split(',')[1]];
 },id);
 if(!val){console.log('missing',id);continue}
 manifest[val[0]]=id;fs.writeFileSync('img/portraits/'+id+'-faces.webp',Buffer.from(val[1],'base64'));
}
fs.writeFileSync('js/portraitnames.js','// Generated from the named looks in ptCast.\nconst PT_NAMES='+JSON.stringify(manifest,null,2)+';\n');
console.log('names',Object.keys(manifest).length,errors)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
