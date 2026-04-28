const { app, BrowserWindow, globalShortcut, ipcMain, screen, dialog, shell, Tray, Menu, nativeImage } = require("electron");
const { execFile } = require("child_process");
const path = require("path");

let win;
let tray;
let bossMode = false;
let openedFileAppName = "";
const PET_WIDTH = 300;
const PET_HEIGHT = 470;
const BACK_WIDTH = 96;
const BACK_HEIGHT = 42;

function runAppleScript(script, callback = () => {}) {
  if (process.platform !== "darwin") {
    callback(null, "");
    return;
  }

  execFile("/usr/bin/osascript", ["-e", script], (_error, stdout) => {
    callback(null, stdout.trim());
  });
}

function captureFrontmostFileApp() {
  runAppleScript(
    'tell application "System Events" to get name of first application process whose frontmost is true',
    (_error, appName) => {
      if (appName && appName !== "摸鱼指挥中心") openedFileAppName = appName;
    }
  );
}

function closeOpenedFileWindow() {
  if (!openedFileAppName) return;
  const safeAppName = openedFileAppName.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  runAppleScript(`tell application "${safeAppName}" to close front window`);
  openedFileAppName = "";
}

function restorePetWindow() {
  if (!win) return;
  bossMode = false;
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  win.show();
  win.focus();
  win.setResizable(false);
  win.setAlwaysOnTop(true, "floating");
  win.setSkipTaskbar(true);
  win.setSize(PET_WIDTH, PET_HEIGHT, true);
  win.setPosition(width - PET_WIDTH - 40, height - PET_HEIGHT - 40, true);
  win.webContents.send("mode-change", "pet");
}

function showBackWindow() {
  if (!win) return;
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  win.setFullScreen(false);
  win.setResizable(false);
  win.setAlwaysOnTop(true, "floating");
  win.setSkipTaskbar(true);
  win.setSize(BACK_WIDTH, BACK_HEIGHT, true);
  win.setPosition(width - BACK_WIDTH - 28, 72, true);
  win.show();
  win.webContents.send("mode-change", "file-back");
}

function createTray() {
  const icon = nativeImage.createFromDataURL(
    "data:image/svg+xml;utf8," +
      encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
          <circle cx="11" cy="11" r="8" fill="black"/>
          <circle cx="8" cy="9" r="1.4" fill="white"/>
          <circle cx="14" cy="9" r="1.4" fill="white"/>
          <path d="M7.5 13c1.7 2 5.3 2 7 0" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      `)
  );

  icon.setTemplateImage(true);
  tray = new Tray(icon);
  tray.setToolTip("摸鱼指挥中心");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "显示小窗", click: () => setBossMode(false) },
      { label: "老板来了 / 返回", click: () => win.webContents.send("boss-shortcut") },
      { type: "separator" },
      { label: "退出", click: () => app.quit() }
    ])
  );
  tray.on("click", () => setBossMode(false));
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  win = new BrowserWindow({
    width: PET_WIDTH,
    height: PET_HEIGHT,
    x: width - PET_WIDTH - 40,
    y: height - PET_HEIGHT - 40,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.loadFile(path.join(__dirname, "renderer", "index.html"));
}

function setBossMode(next, options = {}) {
  if (!win) return;
  bossMode = next;

  if (bossMode) {
    if (options.filePath) {
      openedFileAppName = "";
      showBackWindow();
      shell.openPath(options.filePath);
      setTimeout(captureFrontmostFileApp, 1200);
      return;
    }

    win.setResizable(true);
    win.setAlwaysOnTop(false);
    win.setSkipTaskbar(false);
    win.setFullScreen(Boolean(options.fullscreen));
    if (!options.fullscreen) {
      const { width, height } = screen.getPrimaryDisplay().workAreaSize;
      win.setSize(Math.min(980, width - 120), Math.min(680, height - 120), true);
      win.center();
    }
    win.webContents.send("mode-change", "boss");
  } else {
    closeOpenedFileWindow();
    if (win.isFullScreen()) {
      win.once("leave-full-screen", restorePetWindow);
      win.setFullScreen(false);
      setTimeout(restorePetWindow, 700);
    } else {
      restorePetWindow();
    }
    win.webContents.send("mode-change", "pet");
  }
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  globalShortcut.register("CommandOrControl+Shift+B", () => {
    if (bossMode) {
      setBossMode(false);
      return;
    }
    win.webContents.send("boss-shortcut");
  });

  ipcMain.on("toggle-boss-mode", (_event, options) => {
    setBossMode(!bossMode, options);
  });

  ipcMain.on("close-app", () => {
    app.quit();
  });

  ipcMain.handle("choose-boss-file", async () => {
    const result = await dialog.showOpenDialog(win, {
      title: "选择老板来了模式打开的文件",
      properties: ["openFile"]
    });

    if (result.canceled) return null;
    return result.filePaths[0];
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});
