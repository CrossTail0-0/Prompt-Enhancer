// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Send text to enhance
  enhanceText: (text) => ipcRenderer.send('enhance-text', text),
  
  // Window control
  showWindow: () => ipcRenderer.send('show-window'),
  hideWindow: () => ipcRenderer.send('hide-window'),
  
  // Events
  onUpdateDisplay: (callback) => 
    ipcRenderer.on('update-display', (event, data) => callback(data)),
  
  onEnhancementComplete: (callback) => 
    ipcRenderer.on('enhancement-complete', (event, data) => callback(data)),
  
  onShowNotification: (callback) =>
    ipcRenderer.on('show-notification', (event, data) => callback(data))
});

console.log('✅ Preload script loaded');