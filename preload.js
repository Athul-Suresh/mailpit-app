const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("mailpitAPI", {
  start: () => ipcRenderer.invoke("mailpit:start"),
  stop: () => ipcRenderer.invoke("mailpit:stop"),
  getStatus: () => ipcRenderer.invoke("mailpit:status"),
  onStatusChange: (callback) => {
    ipcRenderer.on("mailpit:status-change", (_event, data) => callback(data));
  },
});
