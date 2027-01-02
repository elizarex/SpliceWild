'use strict';
function effort(v){
  if(v===undefined)return null;
  if(!['low','medium','high'].includes(v))throw Error('Invalid Claude effort');
  return v;
}
module.exports={effort};
