const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("moyu", {
  toggleBossMode: (options) => ipcRenderer.send("toggle-boss-mode", options),
  backFromFile: () => ipcRenderer.send("toggle-boss-mode"),
  chooseBossFile: () => ipcRenderer.invoke("choose-boss-file"),
  close: () => ipcRenderer.send("close-app"),
  onModeChange: (callback) => {
    ipcRenderer.on("mode-change", (_event, mode) => callback(mode));
  },
  onBossShortcut: (callback) => {
    ipcRenderer.on("boss-shortcut", callback);
  }
});
