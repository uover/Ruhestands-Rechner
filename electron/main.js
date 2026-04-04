const { app, BrowserWindow, protocol, net } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const SCHEME = 'app';

// Must be called before app is ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: {
      secure: true,
      standard: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

function createWindow() {
  // In packaged mode, asarUnpack extracts icon.png to app.asar.unpacked/electron/
  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar.unpacked', 'electron', 'icon.png')
    : path.join(__dirname, 'icon.png');

  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: iconPath,
    title: 'Ruhestands-Rechner',
    show: false,
  });

  win.loadURL(`${SCHEME}://localhost/`);
  win.once('ready-to-show', () => win.show());
}

app.whenReady().then(() => {
  // In packaged mode, asarUnpack extracts dist/public to app.asar.unpacked/dist/public/
  const distPath = app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar.unpacked', 'dist', 'public')
    : path.join(app.getAppPath(), 'dist', 'public');

  // Serve the built React app via custom protocol (no HTTP server needed)
  protocol.handle(SCHEME, (request) => {
    const { pathname } = new URL(request.url);
    // Remove leading slash for path.join
    const relPath = pathname === '/' ? 'index.html' : pathname.slice(1);
    const filePath = path.join(distPath, relPath);
    const fileUrl = pathToFileURL(filePath).href;

    return net.fetch(fileUrl).catch(() => {
      // Fall back to index.html for SPA client-side routing
      return net.fetch(pathToFileURL(path.join(distPath, 'index.html')).href);
    });
  });

  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
