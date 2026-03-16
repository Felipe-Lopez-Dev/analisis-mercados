import { app, BrowserWindow, ipcMain } from "electron";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { getSeriesForAsset } from "./marketData";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const createWindow = () => {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            contextIsolation: true,
            preload: join(__dirname, "preload.js"),
        },
    });
    const isDev = !app.isPackaged;
    if (isDev) {
        win.loadURL("http://localhost:5173");
    }
    else {
        win.loadFile(join(__dirname, "../dist/index.html"));
    }
};
app.whenReady().then(() => {
    ipcMain.handle("market:getSeries", async (_event, assetId, timeframe) => {
        return getSeriesForAsset(assetId, timeframe);
    });
});
createWindow();
app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0)
        createWindow();
});
;
app.on("window-all-closed", () => {
    if (process.platform !== "darwin")
        app.quit();
});
