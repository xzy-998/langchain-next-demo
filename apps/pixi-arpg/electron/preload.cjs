// Electron 预加载脚本：向渲染进程暴露受控的同步文件存储、备份与另存为能力。

const { contextBridge, ipcRenderer } = require('electron');

// 调用同步 IPC 通道并在需要时抛出主进程返回的错误。
function invokeSync(channel, ...args) {
  return ipcRenderer.sendSync(channel, ...args);
}

contextBridge.exposeInMainWorld('pixiArpgDesktop', {
  storage: {
    getItem(key) {
      return invokeSync('pixi-storage:get', String(key));
    },
    setItem(key, value) {
      const result = invokeSync('pixi-storage:set', String(key), String(value));
      if (result && result.error) throw new Error(result.error);
    },
    removeItem(key) {
      const result = invokeSync('pixi-storage:remove', String(key));
      if (result && result.error) throw new Error(result.error);
    },
    info() {
      return invokeSync('pixi-storage:info') || { mode: 'user', dataDir: '' };
    },
    keys() {
      const result = invokeSync('pixi-storage:keys');
      return Array.isArray(result) ? result : [];
    },
    usage() {
      return invokeSync('pixi-storage:usage') || { bytes: 0, keys: 0 };
    },
    openDir() {
      return invokeSync('pixi-storage:open-dir') || { ok: false, error: '无法打开数据目录' };
    },
    openDirAsync() {
      return ipcRenderer
        .invoke('pixi-storage:open-dir-async')
        .catch((error) => ({ ok: false, error: error instanceof Error ? error.message : String(error) }));
    },
    switchDir() {
      return invokeSync('pixi-storage:switch-dir') || { ok: false, error: '切换数据目录失败' };
    },
    resetDir() {
      return invokeSync('pixi-storage:reset-dir') || { ok: false, error: '恢复默认目录失败' };
    },
  },
  appInfo() {
    return invokeSync('pixi-app:info') || null;
  },
  clipboard: {
    writeText(text) {
      return invokeSync('pixi-clipboard:write', String(text ?? '')) || { ok: false, error: '剪贴板写入失败' };
    },
  },
  backups: {
    save(content) {
      return invokeSync('pixi-backup:save', String(content)) || { ok: false, error: '自动备份失败' };
    },
    list() {
      const result = invokeSync('pixi-backup:list');
      return Array.isArray(result) ? result : [];
    },
    openDir() {
      return invokeSync('pixi-backup:open-dir') || { ok: false, error: '无法打开备份目录' };
    },
    openDirAsync() {
      return ipcRenderer
        .invoke('pixi-backup:open-dir-async')
        .catch((error) => ({ ok: false, error: error instanceof Error ? error.message : String(error) }));
    },
    read(name) {
      return invokeSync('pixi-backup:read', String(name)) || { ok: false, error: '读取备份失败' };
    },
  },
  saveFile(options) {
    const payload = {
      suggestedName: String(options && options.suggestedName ? options.suggestedName : 'export.txt'),
      content: String(options && options.content !== undefined ? options.content : ''),
      mime: String(options && options.mime ? options.mime : 'text/plain'),
    };
    return invokeSync('pixi-save-file', payload);
  },
});
