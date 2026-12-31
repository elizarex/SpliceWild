const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('splicePC',{get:()=>ipcRenderer.invoke('save:get'),set:d=>ipcRenderer.invoke('save:set',d),file:(n,b)=>ipcRenderer.invoke('file:save',n,b)});
