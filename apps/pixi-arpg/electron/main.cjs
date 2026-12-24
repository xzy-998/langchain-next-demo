const { app, BrowserWindow, Menu, shell } = require('electron');

const DEV_URL = process.env.PIXI_ARPG_URL || 'http://127.0.0.1:33080';
const WINDOW_OPTIONS = {
  width: 1440,
  height: 900,
  minWidth: 900,
  minHeight: 600,
  backgroundColor: '#05070f',
  title: '余烬裂隙 · 低代码工坊',
  autoHideMenuBar: true,
  show: false,
  webPreferences: {
    contextIsolation: true,
    nodeIntegration: false,
    backgroundThrottling: false,
    spellcheck: false,
  },
};

// 构建开发服务不可用时的提示页面，避免只显示空白窗口。
function offlinePage() {
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8" /><title>余烬裂隙</title><style>
    html,body{height:100%;margin:0;background:#05070f;color:#f4ecd9;font-family:"Microsoft YaHei","PingFang SC",sans-serif;}
    .wrap{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;}
    h1{font-family:"STKaiti","KaiTi",serif;font-size:34px;letter-spacing:8px;color:#f6c56a;margin:0;}
    p{margin:18px 0 0;font-size:14px;line-height:1.8;color:#9aa4b8;max-width:560px;}
    code{color:#ffe2a1;background:rgba(255,255,255,.06);padding:2px 8px;border-radius:6px;}
  </style></head><body><div class="wrap"><h1>等待开发服务</h1><p>Electron 需要连接 Vite 开发服务 <code>${DEV_URL}</code>。请先在 <code>apps/pixi-arpg</code> 运行 <code>npm run dev</code>，再重新执行 <code>npm run electron</code>。</p></div></body></html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

// 创建游戏主窗口，并允许试玩草稿等页面在新窗口中打开。
function createWindow() {
  const win = new BrowserWindow(WINDOW_OPTIONS);
  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(DEV_URL) || url.startsWith('http://127.0.0.1:33080') || url.startsWith('http://localhost:33080') || url.startsWith('blob:') || url.startsWith('data:')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: { ...WINDOW_OPTIONS, show: true },
      };
    }
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('did-fail-load', (_event, _code, _description, _validatedURL, isMainFrame) => {
    if (!isMainFrame) return;
    win.loadURL(offlinePage());
  });

  void win.loadURL(DEV_URL);
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
  return win;
}

let mainWindow = null;

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  mainWindow = createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) mainWindow = createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
