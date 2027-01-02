'use strict';
function cache(api){
  const urls=new Map();
  let generation=0;
  return {
    async load(id,read){
      const version=generation;
      if(!urls.has(id)){
        const blob=await read();
        if(version!==generation)return null;
        if(!urls.has(id))urls.set(id,api.createObjectURL(blob));
      }
      return urls.get(id);
    },
    clear(){
      generation++;
      for(const url of urls.values())api.revokeObjectURL(url);
      urls.clear();
    }
  };
}
if(typeof module!=='undefined')module.exports={cache};
