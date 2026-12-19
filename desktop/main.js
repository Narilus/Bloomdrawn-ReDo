// The desktop shell (Electron): one window showing the built game, nothing native beyond that.
// The game is served from a fixed origin, app://bloomdrawn, so its IndexedDB saves stay put
// wherever the app is unpacked or run from (docs/notes/desktop-wrapper.md).
import { app, BrowserWindow, Menu, net, protocol, screen, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ORIGIN = 'app://bloomdrawn';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, 'game');

// Only for the desktop smoke test: a throwaway profile folder.
if (process.env.BLOOMDRAWN_USER_DATA) app.setPath('userData', process.env.BLOOMDRAWN_USER_DATA);

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

/** A 16:9 window that fits the screen: up to 1600×900, or 85% of the work area. */
function windowSize() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  const height = Math.min(900, Math.round(area.height * 0.85), Math.round((area.width * 0.9 * 9) / 16));
  return { width: Math.round((height * 16) / 9), height };
}

function createWindow() {
  const win = new BrowserWindow({
    ...windowSize(),
    minWidth: 960,
    minHeight: 540,
    useContentSize: true,
    show: false,
    title: 'Bloomdrawn',
    icon: path.join(here, 'icon.png'), // the owner's pick (npm run art -- pick … --appicon)
    backgroundColor: '#120c10',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  win.once('ready-to-show', () => win.show());
  // The game never leaves its own origin; web links open in the player's browser.
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`${ORIGIN}/`)) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });
  // F11 toggles fullscreen, as in a browser.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });
  void win.loadURL(`${ORIGIN}/index.html`);
  return win;
}

// One copy at a time, so two windows never write the same saves.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win;
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  Menu.setApplicationMenu(null);
  void app.whenReady().then(() => {
    protocol.handle('app', (request) => {
      const url = new URL(request.url);
      const file = path.normalize(path.join(root, decodeURIComponent(url.pathname)));
      if (url.host !== 'bloomdrawn' || !file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(file).toString());
    });
    win = createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
