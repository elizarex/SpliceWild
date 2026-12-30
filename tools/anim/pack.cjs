// Offline builds cannot fetch neighbouring files over file://.
const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'../../anims');
const lines=fs.readdirSync(dir).filter(n=>n.endsWith('.anim.json')).sort().map(n=>{
 const doc=JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'));
 if(doc.v!==1||!doc.name||!doc.tracks)throw Error(n);
 /* a clip that says how it is used (the studio writes that into the file) is put to that use; an old one replaces the move it is named after */
 return (doc.use?'auPut':'axInstall')+'(JSON.parse('+JSON.stringify(JSON.stringify(doc))+')'+(doc.use?",'game'":'')+');';
});
fs.writeFileSync(path.join(dir,'manifest.js'),['// Generated with node tools/anim/pack.cjs',...lines,''].join('\n'));
