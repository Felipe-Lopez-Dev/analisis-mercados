import { contextBridge, ipcRenderer } from "electron";
contextBridge.exposeInMainWorld("marketApi", {
    getSeries: (assetId, timeframe) => ipcRenderer.invoke("market:getSeries", assetId, timeframe),
});
