const { app, BrowserWindow, Menu, shell, ipcMain, dialog, screen, clipboard, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const {
  resolveDataDir,
  createStorage,
  readDataDirConfig,
  writeDataDirConfig,
  clearDataDirConfig,
} = require('./storage.cjs');
const { createBackupStore } = require('./backups.cjs');
const { mergeStorageSnapshots, copyBackupFiles } = require('./migrate.cjs');

const pkg = require('../package.json');

const DEV_URL = process.env.PIXI_ARPG_URL || 'http://127.0.0.1:33080';
const DIST_INDEX = path.join(__dirname, '..', 'dist', 'index.html');
const PRELOAD = path.join(__dirname, 'preload.cjs');
const ICON_PATH = path.join(__dirname, '..', 'build', 'icon.ico');
// 打包正式版忽略开发参数，避免被外部环境变量重定向到远程开发地址。
const devRequested = !app.isPackaged && (process.argv.includes('--dev') || Boolean(process.env.PIXI_ARPG_URL));
const appDisplayName = '余烬裂隙 · 小游戏工坊';
const WINDOW_STATE_KEY = 'ember-window-state-v1';
const WINDOW_OPTIONS = {
  width: 1440,
  height: 900,
  minWidth: 900,
  minHeight: 600,
  backgroundColor: '#05070f',
  title: appDisplayName,
  autoHideMenuBar: true,
  show: false,
  ...(fs.existsSync(ICON_PATH) ? { icon: ICON_PATH } : {}),
  webPreferences: {
    preload: PRELOAD,
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    spellcheck: false,
  },
};

let mainWindow = null;
let currentStorage = null;
let backupStore = null;
let savedWindowState = null;
let windowStateTimer = null;

// 构建开发服务不可用或尚未构建 dist 时的提示页面。
function offlinePage(detail) {
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8" /><title>余烬裂隙</title><style>
    html,body{height:100%;margin:0;background:#05070f;color:#f4ecd9;font-family:"Microsoft YaHei","PingFang SC",sans-serif;}
    .wrap{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;}
    h1{font-family:"STKaiti","KaiTi",serif;font-size:34px;letter-spacing:8px;color:#f6c56a;margin:0;}
    p{margin:18px 0 0;font-size:14px;line-height:1.8;color:#9aa4b8;max-width:620px;}
    code{color:#ffe2a1;background:rgba(255,255,255,.06);padding:2px 8px;border-radius:6px;}
  </style></head><body><div class="wrap"><h1>${detail.title}</h1><p>${detail.body}</p></div></body></html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

// 判断目标地址是否属于应用内部页面，严格比较协议、主机端口与入口目录。
function isInternalUrl(url) {
  try {
    const target = new URL(url);
    if (target.protocol === 'file:') {
      const distDir = `${pathToFileURL(path.dirname(DIST_INDEX)).href}/`;
      const normalized = target.href.split('?')[0].split('#')[0];
      return normalized.startsWith(distDir) && !normalized.includes('..');
    }
    if (target.protocol === 'http:' || target.protocol === 'https:') {
      if (app.isPackaged) return false;
      const allowed = new Set([new URL(DEV_URL).origin, 'http://127.0.0.1:33080', 'http://localhost:33080']);
      return allowed.has(target.origin);
    }
    return false;
  } catch {
    return false;
  }
}

// 判断是否可以使用外部浏览器打开该链接。
function isExternalHttpUrl(url) {
  return url.startsWith('https://') || url.startsWith('http://') || url.startsWith('mailto:');
}

// 为窗口安装导航守卫：阻止拖入文件或外部链接替换应用页面；同一窗口只挂载一次。
// 同时为每个窗口（含 window.open 子窗口）注册新窗口处理器：内部页面沿用桥接 preload，外部链接转系统浏览器。
function attachNavigationGuards(win) {
  if (win.__emberNavGuardsAttached) return;
  win.__emberNavGuardsAttached = true;
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isInternalUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: { ...WINDOW_OPTIONS, show: true },
      };
    }
    if (isExternalHttpUrl(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (isInternalUrl(url)) return;
    event.preventDefault();
    if (isExternalHttpUrl(url)) void shell.openExternal(url);
  });
  win.webContents.on('will-attach-webview', (event) => {
    event.preventDefault();
  });
  // 固定窗口标题为应用名，阻止页面 document.title 改写原生标题栏，与 README 声明的窗口标题保持一致。
  win.on('page-title-updated', (event) => {
    event.preventDefault();
    win.setTitle(appDisplayName);
  });
}

// 校验窗口位置是否仍落在一块可用屏幕内，避免外接显示器移除后窗口落到屏幕外。
function isVisibleOnSomeDisplay(bounds) {
  try {
    return screen.getAllDisplays().some((display) => {
      const area = display.workArea;
      return (
        bounds.x < area.x + area.width &&
        bounds.x + bounds.width > area.x &&
        bounds.y < area.y + area.height &&
        bounds.y + bounds.height > area.y
      );
    });
  } catch {
    return false;
  }
}

// 从当前存储读取上次关闭时的窗口尺寸、位置与最大化状态。
function readWindowState() {
  if (!currentStorage) return null;
  try {
    const raw = currentStorage.getItem(WINDOW_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const width = Math.min(4096, Math.max(900, Math.round(Number(parsed.width) || 1440)));
    const height = Math.min(2400, Math.max(600, Math.round(Number(parsed.height) || 900)));
    const state = { width, height, maximized: Boolean(parsed.maximized) };
    const x = Number(parsed.x);
    const y = Number(parsed.y);
    if (Number.isFinite(x) && Number.isFinite(y) && isVisibleOnSomeDisplay({ x, y, width, height })) {
      state.x = Math.round(x);
      state.y = Math.round(y);
    }
    return state;
  } catch {
    return null;
  }
}

// 将主窗口当前正常状态下的边界与最大化状态写回存储。
function persistWindowState(win) {
  if (!win || win.isDestroyed() || !currentStorage) return;
  try {
    const bounds = win.getNormalBounds();
    currentStorage.setItem(
      WINDOW_STATE_KEY,
      JSON.stringify({
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        maximized: win.isMaximized(),
      }),
    );
  } catch {
    // 窗口状态写入失败不影响应用运行。
  }
}

// 合并当前存储与目标目录内容并切换主进程存储实例，同时迁移自动备份文件。
function migrateStorageTo(dir, mode, extraInfo = {}) {
  const target = createStorage(dir, mode, extraInfo);
  const existing = target.exportAll();
  const current = currentStorage ? currentStorage.exportAll() : {};
  const merged = mergeStorageSnapshots(existing, current);
  target.replaceAll(merged);
  const previousDir = currentStorage ? currentStorage.info().dataDir : '';
  const migratedBackups = copyBackupFiles(previousDir, target.info().dataDir);
  currentStorage = target;
  backupStore = createBackupStore(target.info().dataDir);
  return { info: currentStorage.info(), migrated: Object.keys(current).length, migratedBackups };
}

// 注册渲染进程调用的同步存储、目录切换、自动备份与文件保存通道。
function registerIpc() {
  // 校验 IPC 调用来源是否来自应用内部页面，拒绝未知页面或外部内容调用桥接接口。
  const isTrustedEvent = (event) => {
    try {
      const frameUrl = event.senderFrame && event.senderFrame.url ? event.senderFrame.url : '';
      if (frameUrl && isInternalUrl(frameUrl)) return true;
      const senderUrl = event.sender && typeof event.sender.getURL === 'function' ? event.sender.getURL() : '';
      return isInternalUrl(senderUrl);
    } catch {
      return false;
    }
  };
  // 统一注册受信任来源校验的同步 IPC 处理器。
  const handle = (channel, listener) => {
    ipcMain.on(channel, (event, ...args) => {
      if (!isTrustedEvent(event)) {
        event.returnValue = null;
        return;
      }
      listener(event, ...args);
    });
  };
  handle('pixi-storage:get', (event, key) => {
    try {
      event.returnValue = currentStorage.getItem(String(key));
    } catch {
      event.returnValue = null;
    }
  });
  handle('pixi-storage:set', (event, key, value) => {
    try {
      currentStorage.setItem(String(key), String(value));
      event.returnValue = { ok: true };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-storage:remove', (event, key) => {
    try {
      currentStorage.removeItem(String(key));
      event.returnValue = { ok: true };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-storage:info', (event) => {
    event.returnValue = currentStorage.info();
  });
  handle('pixi-storage:keys', (event) => {
    try {
      event.returnValue = currentStorage.keys();
    } catch {
      event.returnValue = [];
    }
  });
  handle('pixi-storage:usage', (event) => {
    try {
      event.returnValue = currentStorage.usage();
    } catch {
      event.returnValue = { bytes: 0, keys: 0 };
    }
  });
  handle('pixi-storage:open-dir', (event) => {
    try {
      const dir = currentStorage.info().dataDir;
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.R_OK);
      void shell.openPath(dir).catch(() => {});
      event.returnValue = { ok: true };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  // 异步版打开数据目录：等待 shell.openPath 返回结果，失败时把系统错误原文回传渲染进程。
  ipcMain.handle('pixi-storage:open-dir-async', async (event) => {
    if (!isTrustedEvent(event)) return { ok: false, error: '不受信任的调用来源' };
    try {
      const dir = currentStorage.info().dataDir;
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.R_OK);
      const error = await shell.openPath(dir);
      return error ? { ok: false, error } : { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-storage:switch-dir', (event) => {
    try {
      const picked = dialog.showOpenDialogSync(mainWindow || undefined, {
        title: '选择新的数据目录',
        buttonLabel: '切换并迁移到此目录',
        properties: ['openDirectory', 'createDirectory'],
      });
      if (!picked || picked.length === 0) {
        event.returnValue = { ok: false, canceled: true };
        return;
      }
      const dir = picked[0];
      const userDataDir = app.getPath('userData');
      const previousDir = readDataDirConfig(userDataDir);
      // 环境变量 PIXI_ARPG_DATA_DIR 优先于设置页自定义目录：此时切换目录重启后不会生效，直接报错且不写配置不迁移。
      const resolved = resolveDataDir({
        isPackaged: app.isPackaged,
        exePath: app.getPath('exe'),
        userDataDir,
        env: process.env,
      });
      const overrideRaw = process.env.PIXI_ARPG_DATA_DIR;
      const overrideDir = overrideRaw && String(overrideRaw).trim() ? path.resolve(String(overrideRaw)) : null;
      if (overrideDir && resolved.dir === overrideDir) {
        event.returnValue = {
          ok: false,
          error: '已通过环境变量 PIXI_ARPG_DATA_DIR 指定数据目录，请移除该环境变量并重启后再切换数据目录',
        };
        return;
      }
      writeDataDirConfig(userDataDir, dir);
      let result;
      try {
        result = migrateStorageTo(dir, 'custom');
      } catch (error) {
        // 迁移失败时恢复原目录配置，避免重启后指向未完成迁移的目录。
        if (previousDir) writeDataDirConfig(userDataDir, previousDir);
        else clearDataDirConfig(userDataDir);
        throw error;
      }
      event.returnValue = { ok: true, ...result };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-storage:reset-dir', (event) => {
    try {
      const userDataDir = app.getPath('userData');
      const previousDir = readDataDirConfig(userDataDir);
      clearDataDirConfig(userDataDir);
      let result;
      try {
        // 解析默认目录与迁移存储放在同一错误处理内：任一步失败都恢复原自定义目录配置，避免设置丢失。
        const resolved = resolveDataDir({
          isPackaged: app.isPackaged,
          exePath: app.getPath('exe'),
          userDataDir,
          env: process.env,
        });
        // 环境变量 PIXI_ARPG_DATA_DIR 优先于设置页自定义目录：此时恢复默认目录无法改变实际数据目录，报错并保留原配置。
        const overrideRaw = process.env.PIXI_ARPG_DATA_DIR;
        const overrideDir = overrideRaw && String(overrideRaw).trim() ? path.resolve(String(overrideRaw)) : null;
        if (overrideDir && resolved.dir === overrideDir) {
          if (previousDir) writeDataDirConfig(userDataDir, previousDir);
          else clearDataDirConfig(userDataDir);
          event.returnValue = {
            ok: false,
            error: '已通过环境变量 PIXI_ARPG_DATA_DIR 指定数据目录，请移除该环境变量并重启后再恢复默认目录',
          };
          return;
        }
        result = migrateStorageTo(resolved.dir, resolved.mode);
      } catch (error) {
        try {
          if (previousDir) writeDataDirConfig(userDataDir, previousDir);
          else clearDataDirConfig(userDataDir);
        } catch {
          // 恢复配置失败不掩盖原始错误，由外层返回给渲染进程。
        }
        throw error;
      }
      event.returnValue = { ok: true, ...result };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-clipboard:write', (event, text) => {
    try {
      clipboard.writeText(String(text ?? ''));
      event.returnValue = { ok: true };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-app:info', (event) => {
    event.returnValue = {
      name: appDisplayName,
      version: app.getVersion(),
      author: typeof pkg.author === 'string' ? pkg.author : pkg.author && pkg.author.name ? pkg.author.name : '',
      electron: process.versions.electron || '',
      chrome: process.versions.chrome || '',
      node: process.versions.node || '',
      platform: process.platform,
      isPackaged: app.isPackaged,
    };
  });
  handle('pixi-backup:save', (event, content) => {
    try {
      if (!backupStore) backupStore = createBackupStore(currentStorage.info().dataDir);
      event.returnValue = backupStore.save(String(content ?? ''));
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-backup:list', (event) => {
    try {
      if (!backupStore) backupStore = createBackupStore(currentStorage.info().dataDir);
      event.returnValue = backupStore.list();
    } catch {
      event.returnValue = [];
    }
  });
  handle('pixi-backup:open-dir', (event) => {
    try {
      if (!backupStore) backupStore = createBackupStore(currentStorage.info().dataDir);
      fs.mkdirSync(backupStore.dir, { recursive: true });
      fs.accessSync(backupStore.dir, fs.constants.R_OK);
      void shell.openPath(backupStore.dir).catch(() => {});
      event.returnValue = { ok: true };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  // 异步版打开备份目录：等待 shell.openPath 返回结果，失败时把系统错误原文回传渲染进程。
  ipcMain.handle('pixi-backup:open-dir-async', async (event) => {
    if (!isTrustedEvent(event)) return { ok: false, error: '不受信任的调用来源' };
    try {
      if (!backupStore) backupStore = createBackupStore(currentStorage.info().dataDir);
      fs.mkdirSync(backupStore.dir, { recursive: true });
      fs.accessSync(backupStore.dir, fs.constants.R_OK);
      const error = await shell.openPath(backupStore.dir);
      return error ? { ok: false, error } : { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-backup:read', (event, name) => {
    try {
      if (!backupStore) backupStore = createBackupStore(currentStorage.info().dataDir);
      event.returnValue = backupStore.read(String(name ?? ''));
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  handle('pixi-save-file', (event, payload) => {
    try {
      const suggested = path.basename(String(payload && payload.suggestedName ? payload.suggestedName : 'export.txt')) || 'export.txt';
      const content = String(payload && payload.content !== undefined ? payload.content : '');
      const extension = path.extname(suggested).toLowerCase();
      const filters =
        extension === '.html'
          ? [{ name: 'HTML 文件', extensions: ['html'] }]
          : extension === '.json'
            ? [{ name: 'JSON 文件', extensions: ['json'] }]
            : extension === '.svg'
              ? [{ name: 'SVG 图片', extensions: ['svg'] }]
              : [{ name: '所有文件', extensions: ['*'] }];
      const target = dialog.showSaveDialogSync(mainWindow || undefined, {
        title: '保存文件',
        defaultPath: path.join(app.getPath('documents'), suggested),
        filters,
      });
      if (!target) {
        event.returnValue = { ok: false, canceled: true };
        return;
      }
      fs.writeFileSync(target, content, 'utf8');
      event.returnValue = { ok: true, path: target };
    } catch (error) {
      event.returnValue = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
}

// 创建游戏主窗口：生产环境直接加载 dist/index.html，开发模式连接 Vite 服务。
function createWindow(useDevServer, restoreWindowState = false) {
  const windowOptions = { ...WINDOW_OPTIONS };
  if (restoreWindowState && savedWindowState) {
    windowOptions.width = savedWindowState.width;
    windowOptions.height = savedWindowState.height;
    if (typeof savedWindowState.x === 'number' && typeof savedWindowState.y === 'number') {
      windowOptions.x = savedWindowState.x;
      windowOptions.y = savedWindowState.y;
    }
  }
  const win = new BrowserWindow(windowOptions);
  const isMainWindow = restoreWindowState;
  if (isMainWindow) {
    savedWindowState = readWindowState() || savedWindowState;
    if (savedWindowState && savedWindowState.maximized) win.maximize();
  }
  win.once('ready-to-show', () => {
    win.show();
    if (isMainWindow) win.focus();
  });

  if (isMainWindow) {
    const schedulePersist = () => {
      if (windowStateTimer) clearTimeout(windowStateTimer);
      windowStateTimer = setTimeout(() => {
        windowStateTimer = null;
        persistWindowState(win);
      }, 350);
    };
    win.on('resize', schedulePersist);
    win.on('move', schedulePersist);
    win.on('maximize', schedulePersist);
    win.on('unmaximize', schedulePersist);
    win.on('close', () => {
      if (windowStateTimer) {
        clearTimeout(windowStateTimer);
        windowStateTimer = null;
      }
      persistWindowState(win);
    });
  }

  // 统一由 attachNavigationGuards 注册导航守卫与新窗口处理器（幂等，browser-window-created 事件同样覆盖子窗口）。
  attachNavigationGuards(win);

  win.webContents.on('did-fail-load', (_event, _code, _description, _validatedURL, isMainFrame) => {
    if (!isMainFrame) return;
    if (!_validatedURL || _validatedURL.startsWith('data:')) return;
    win.loadURL(
      offlinePage(
        devRequested
          ? {
              title: '等待开发服务',
              body: `开发模式需要连接 Vite 服务 <code>${DEV_URL}</code>。请先在 <code>apps/pixi-arpg</code> 运行 <code>npm run dev</code>，再执行 <code>npm run electron:dev</code>。`,
            }
          : {
              title: '尚未生成页面文件',
              body: '未找到构建产物 <code>dist/index.html</code>。请先在 <code>apps/pixi-arpg</code> 运行 <code>npm run build</code>，再使用 <code>npm run electron</code> 或打包命令。',
            },
      ),
    );
  });

  if (useDevServer) {
    void win.loadURL(DEV_URL);
  } else if (fs.existsSync(DIST_INDEX)) {
    void win.loadFile(DIST_INDEX);
  } else {
    void win.loadURL(
      offlinePage({
        title: '尚未生成页面文件',
        body: '未找到构建产物 <code>dist/index.html</code>。请先在 <code>apps/pixi-arpg</code> 运行 <code>npm run build</code>，再使用 <code>npm run electron</code> 或打包命令。',
      }),
    );
  }
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
  return win;
}

// 完成主进程初始化：解析数据目录、注册 IPC 并打开主窗口。
function startApp() {
  Menu.setApplicationMenu(null);
  try {
    const userDataDir = app.getPath('userData');
    const resolved = resolveDataDir({
      isPackaged: app.isPackaged,
      exePath: app.getPath('exe'),
      userDataDir,
      env: process.env,
      customDataDir: readDataDirConfig(userDataDir),
    });
    currentStorage = createStorage(resolved.dir, resolved.mode, resolved.customDirUnavailable ? { customDirUnavailable: resolved.customDirUnavailable } : {});
    backupStore = createBackupStore(resolved.dir);
  } catch (error) {
    dialog.showErrorBox('数据目录初始化失败', error instanceof Error ? error.message : String(error));
    app.quit();
    return;
  }
  savedWindowState = readWindowState();
  const storageInfo = currentStorage.info();
  if (storageInfo.customDirUnavailable) {
    try {
      dialog.showMessageBoxSync({
        type: 'warning',
        title: '自定义数据目录不可用',
        message: '此前设置的自定义数据目录当前不可写，已临时回退到默认数据目录。',
        detail: `不可用的目录：${storageInfo.customDirUnavailable}\n当前目录：${storageInfo.dataDir}\n可在工坊「设置与数据管理」中点击「恢复默认目录」清理失效设置，或重新选择可写目录。`,
      });
    } catch {
      // 提示框显示失败不影响应用启动。
    }
  }
  if (storageInfo.quarantinedFile) {
    try {
      dialog.showMessageBoxSync({
        type: 'warning',
        title: '数据文件已隔离',
        message: '检测到损坏的 storage.json，已将其备份隔离并重新初始化数据。',
        detail: `隔离文件：${storageInfo.quarantinedFile}\n可在游戏工坊设置中查看自动备份目录，并恢复最近的备份数据。`,
      });
    } catch {
      // 提示框显示失败不影响应用启动。
    }
  }
  registerIpc();
  const useDevServer = devRequested || !fs.existsSync(DIST_INDEX);
  app.on('browser-window-created', (_event, win) => {
    attachNavigationGuards(win);
  });
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
  session.defaultSession.setPermissionCheckHandler(() => false);
  mainWindow = createWindow(useDevServer, true);
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      savedWindowState = readWindowState() || savedWindowState;
      mainWindow = createWindow(useDevServer, true);
    }
  });
}

app.setAppUserModelId('com.emberrift.pixi-arpg');

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady().then(startApp);
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
