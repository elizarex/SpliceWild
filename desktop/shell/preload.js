const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('splicePC',{get:n=>ipcRenderer.invoke('save:get',n),set:(d,n)=>ipcRenderer.invoke('save:set',d,n),file:(n,b)=>ipcRenderer.invoke('file:save',n,b)});
