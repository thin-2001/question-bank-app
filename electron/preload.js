const { contextBridge, ipcRenderer } = require('electron');

console.log('Preload script is running!'); // Thêm log này

contextBridge.exposeInMainWorld('electronAPI', {
  getAll: () => {
    console.log('Calling getAll'); // Debug
    return ipcRenderer.invoke('db:getAll');
  },
  save: (question) => {
    console.log('Calling save', question); // Debug
    return ipcRenderer.invoke('db:save', question);
  },
  delete: (id) => {
    console.log('Calling delete', id); // Debug
    return ipcRenderer.invoke('db:delete', id);
  },
  backup: () => {
    console.log('Calling backup'); // Debug
    return ipcRenderer.invoke('db:backup');
  },
  restoreMerge: () => {
    console.log('Calling restoreMerge'); // Debug
    return ipcRenderer.invoke('db:restore-merge');
  },
  clearAll: () => {
    console.log('Calling clearAll'); // Debug
    return ipcRenderer.invoke('db:clearAll');
  },
  saveExamFiles: (data) => {
    return ipcRenderer.invoke('app:saveExamFiles', data);
  }
});

console.log('electronAPI exposed successfully!'); // Thêm log này