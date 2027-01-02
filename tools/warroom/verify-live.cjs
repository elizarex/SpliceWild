'use strict';
// Offline command contract checks. No prompts, no account identifiers in output.
const {verifyRoot,verifyCLI,inspectCLI}=require('./verify.cjs');
verifyRoot(__dirname);verifyCLI();
const cases=[
 ['claude',['--help'],['--effort','--input-format','--output-format','--include-partial-messages','--tools','--strict-mcp-config','--no-session-persistence','--add-dir']],
 ['codex',['exec','--help'],['--json','--sandbox','--ephemeral','--color','--output-last-message','--image']],
 ['claude',['auth','status','--json']],
 ['codex',['login','status']]
];
for(const [cmd,args,flags] of cases){
 const name=cmd+' '+args.join(' ');
 try{
   const output=inspectCLI(cmd,args);
   if(flags){
     const absent=flags.filter(flag=>!output.includes(flag));
     if(absent.length){console.error('Missing options',absent);throw Error()}
   }else if(cmd==='claude'&&JSON.parse(output).loggedIn!==true)throw Error();
   console.log('PASS',name);
 }catch{
   console.error('FAIL',name);
   process.exitCode=1;
 }
}
