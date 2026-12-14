const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const { createRunner } = require('./runner');

let win = null;
const workDir = () => path.join(app.getPath('documents'), 'Nexo Blocks');
const runner = createRunner({
  execPath: process.execPath,
  get workDir() { return workDir(); },
  get libDir() { return path.join(app.getPath('userData'), 'libs'); },
  emit: (m) => { if (win && !win.isDestroyed()) win.webContents.send('run:event', m); }
});

function send(id) { if (win && !win.isDestroyed()) win.webContents.send('menu', id); }

function buildMenu() {
  const mac = process.platform === 'darwin';
  const tpl = [
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [
      { label: 'New project', accelerator: 'CmdOrCtrl+N', click: () => send('new') },
      { label: 'Open project...', accelerator: 'CmdOrCtrl+O', click: () => send('open') },
      { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
      { label: 'Save as...', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('saveas') },
      { type: 'separator' },
      { label: 'Export code...', accelerator: 'CmdOrCtrl+E', click: () => send('export') },
      { label: 'Export web folder...', accelerator: 'CmdOrCtrl+Shift+E', click: () => send('exportfolder') },
      { type: 'separator' },
      mac ? { role: 'close' } : { role: 'quit' }
    ] },
    { label: 'Edit', submenu: [
      { label: 'Undo blocks', accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: () => send('undo') },
      { label: 'Redo blocks', accelerator: 'CmdOrCtrl+Y', registerAccelerator: false, click: () => send('redo') },
      { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
    ] },
    { label: 'Run', submenu: [
      { label: 'Run / Stop', accelerator: 'CmdOrCtrl+Enter', registerAccelerator: false, click: () => send('run') },
      { label: 'Examples...', click: () => send('examples') }
    ] },
    { label: 'View', submenu: [
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' },
      { role: 'togglefullscreen' }, { role: 'toggleDevTools' }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

function stateFile() { return path.join(app.getPath('userData'), 'window-state.json'); }
function loadState() { try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')) || {}; } catch (e) { return {}; } }
function saveState() {
  if (!win || win.isDestroyed()) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify(Object.assign({}, win.getNormalBounds(), { max: win.isMaximized() }))); } catch (e) { /* ignore */ }
}
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

function createWindow() {
  const st = loadState();
  win = new BrowserWindow({
    width: Math.max(960, num(st.width, 1400)),
    height: Math.max(600, num(st.height, 880)),
    x: typeof st.x === 'number' ? st.x : undefined,
    y: typeof st.y === 'number' ? st.y : undefined,
    minWidth: 960,
    minHeight: 600,
    title: 'Nexo Blocks',
    backgroundColor: '#0f1219',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  if (st.max) win.maximize();
  win.on('close', saveState);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
  win.on('closed', () => { win = null; runner.killAll(); });
}

ipcMain.handle('rt:list', () => runner.list());
ipcMain.handle('run:start', (_e, o) => {
  if (!o || typeof o.code !== 'string' || !['py', 'lua', 'js', 'rb', 'php'].includes(o.lang)) return;
  return runner.start({ id: o.id, lang: o.lang, code: o.code });
});
ipcMain.handle('pkg:install', (_e, o) => {
  if (!o || !['py', 'js'].includes(o.lang) || typeof o.name !== 'string') return { ok: false, log: 'Bad request.' };
  return runner.install(o.lang, o.name);
});
ipcMain.handle('dir:open', async () => { fs.mkdirSync(workDir(), { recursive: true }); await shell.openPath(workDir()); return workDir(); });
ipcMain.handle('run:stop', (_e, id) => runner.stop(id));
ipcMain.on('run:stdin', (_e, m) => { if (m && typeof m.text === 'string') runner.stdin(m.id, m.text); });

ipcMain.handle('file:save', async (_e, o) => {
  if (!o || typeof o.content !== 'string') return null;
  let target = o.path || null;
  if (!target) {
    const r = await dialog.showSaveDialog(win, { defaultPath: o.defaultPath, filters: o.filters });
    if (r.canceled || !r.filePath) return null;
    target = r.filePath;
  }
  try { fs.writeFileSync(target, o.content, 'utf8'); } catch (err) {
    dialog.showErrorBox('Could not save', String(err.message));
    return null;
  }
  return target;
});
ipcMain.handle('file:open', async (_e, o) => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: (o && o.filters) || [] });
  if (r.canceled || !r.filePaths[0]) return null;
  try {
    const st = fs.statSync(r.filePaths[0]);
    if (st.size > 20 * 1024 * 1024) { dialog.showErrorBox('Could not open', 'That file is too large.'); return null; }
    return { path: r.filePaths[0], content: fs.readFileSync(r.filePaths[0], 'utf8') };
  } catch (err) {
    dialog.showErrorBox('Could not open', String(err.message));
    return null;
  }
});

ipcMain.handle('file:folder', async (_e, o) => {
  const ALLOWED = ['index.html', 'style.css', 'script.js'];
  if (!o || !Array.isArray(o.files)) return null;
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'], title: 'Choose a folder for the web files' });
  if (r.canceled || !r.filePaths[0]) return null;
  try {
    o.files.forEach((f) => {
      if (ALLOWED.includes(f.name) && typeof f.content === 'string') fs.writeFileSync(path.join(r.filePaths[0], f.name), f.content, 'utf8');
    });
  } catch (err) { dialog.showErrorBox('Could not save', String(err.message)); return null; }
  return r.filePaths[0];
});
ipcMain.handle('web:open', async (_e, html) => {
  if (typeof html !== 'string') return;
  const f = path.join(require('os').tmpdir(), 'nexo-preview.html');
  fs.writeFileSync(f, html, 'utf8');
  await shell.openPath(f);
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    buildMenu();
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
}
app.on('window-all-closed', () => { runner.killAll(); if (process.platform !== 'darwin') app.quit(); });
