const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nexo', {
  platform: process.platform,
  runtimes: () => ipcRenderer.invoke('rt:list'),
  run: (o) => ipcRenderer.invoke('run:start', o),
  stop: (id) => ipcRenderer.invoke('run:stop', id),
  stdin: (id, text) => ipcRenderer.send('run:stdin', { id: id, text: text }),
  onRun: (cb) => ipcRenderer.on('run:event', (_e, m) => cb(m)),
  onMenu: (cb) => ipcRenderer.on('menu', (_e, id) => cb(id)),
  saveFile: (o) => ipcRenderer.invoke('file:save', o),
  openFile: (o) => ipcRenderer.invoke('file:open', o),
  saveFolder: (o) => ipcRenderer.invoke('file:folder', o),
  installPkg: (o) => ipcRenderer.invoke('pkg:install', o),
  openDir: () => ipcRenderer.invoke('dir:open'),
  openWeb: (html) => ipcRenderer.invoke('web:open', html)
});
