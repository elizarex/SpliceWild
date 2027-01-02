'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
function verifyRoot(dir){
  const root=fs.realpathSync(path.resolve(dir,'../..'));
  const pin=process.env.SPLICE_ROOT;
  if(!pin||fs.realpathSync(pin)!==root)throw Error('Wrong checkout. Set SPLICE_ROOT to your approved game folder.');
  return root;
}
function inspectCLI(cmd,args){
  const options={encoding:'utf8',timeout:20000,stdio:['ignore','pipe','pipe']};
  if(!['claude','codex'].includes(cmd)||args.some(x=>!/^[a-z-]+$/.test(x)))throw Error('Unexpected preflight argument');
  return process.platform==='win32'
    ?execFileSync(process.env.ComSpec,['/d','/c',cmd,...args],options)
    :execFileSync(cmd,args,options);
}
function verifyCLI(){
  for(const cmd of ['claude','codex']){
    try{
      const v=inspectCLI(cmd,['--version']);
      if(!/\d+\.\d+/.test(v))throw Error('version missing');
      console.log(cmd,v.trim());
    }catch{throw Error('CLI unavailable: '+cmd)}
  }
}
if(require.main===module){
  verifyCLI();
  const root=verifyRoot(__dirname);
  console.log('Checkout',root,execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim());
}
module.exports={verifyRoot,verifyCLI,inspectCLI};
