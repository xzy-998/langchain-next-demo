// Electron 主进程文件存储：可写安装目录使用便携模式，否则回退到用户数据目录。

const fs = require('node:fs');
const path = require('node:path');

const STORE_FILE = 'storage.json';
const DATA_DIR_CONFIG_FILE = 'data-dir.json';

// 尝试创建并写入目录，确认该位置可用于持久化数据。
function canWriteDir(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true });
    const probe = path.join(dir, `.write-test-${process.pid}-${Date.now()}`);
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

// 读取此前在设置页保存的自定义数据目录。
function readDataDirConfig(userDataDir) {
  try {
    const raw = fs.readFileSync(path.join(userDataDir, DATA_DIR_CONFIG_FILE), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.dataDir === 'string' && parsed.dataDir.trim() ? path.resolve(parsed.dataDir) : null;
  } catch {
    return null;
  }
}

// 持久化自定义数据目录，供下次启动继续使用。
function writeDataDirConfig(userDataDir, dataDir) {
  fs.mkdirSync(userDataDir, { recursive: true });
  fs.writeFileSync(
    path.join(userDataDir, DATA_DIR_CONFIG_FILE),
    JSON.stringify({ dataDir: path.resolve(dataDir) }, null, 2),
    'utf8',
  );
}

// 清除自定义数据目录设置，恢复默认目录解析流程。
function clearDataDirConfig(userDataDir) {
  try {
    fs.unlinkSync(path.join(userDataDir, DATA_DIR_CONFIG_FILE));
  } catch {
    // 文件不存在时无需处理。
  }
}

// 解析数据目录：环境变量优先，其次设置页自定义目录、绿色安装目录，最后回退到 userData/data。
function resolveDataDir(options) {
  const { isPackaged, exePath, userDataDir, env = process.env, customDataDir } = options;
  const override = env.PIXI_ARPG_DATA_DIR;
  if (override) {
    const customDir = path.resolve(String(override));
    if (canWriteDir(customDir)) return { dir: customDir, mode: 'custom' };
  }
  // 自定义目录已保存但临时不可写时记录 customDirUnavailable 并回退默认目录，渲染进程据此提示并允许「恢复默认目录」清理失效配置。
  let customDirUnavailable = null;
  if (customDataDir) {
    const savedDir = path.resolve(String(customDataDir));
    if (canWriteDir(savedDir)) return { dir: savedDir, mode: 'custom' };
    customDirUnavailable = savedDir;
  }
  const extra = customDirUnavailable ? { customDirUnavailable } : {};
  if (isPackaged && exePath) {
    const portableDir = path.join(path.dirname(exePath), 'data');
    if (canWriteDir(portableDir)) return { dir: portableDir, mode: 'portable', ...extra };
  }
  const userDir = path.join(userDataDir, 'data');
  if (canWriteDir(userDir)) return { dir: userDir, mode: 'user', ...extra };
  throw new Error(`无法创建可写的数据目录：${userDir}`);
}

// 将未知解析结果规范化为纯字符串键值表，结构不符时返回 null。
function normalizeEntries(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const entries = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (typeof value === 'string') entries[key] = value;
  }
  return entries;
}

// 尝试读取并解析指定存储文件。
function readEntries(target) {
  try {
    return normalizeEntries(JSON.parse(fs.readFileSync(target, 'utf8')));
  } catch {
    return null;
  }
}

// 创建基于 storage.json 的同步键值存储，采用临时文件替换方式降低写入损坏风险；extraInfo 会原样合并到 info() 结果。
function createStorage(dataDir, mode = 'user', extraInfo = {}) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, STORE_FILE);
  const existed = fs.existsSync(file);
  let data = readEntries(file);
  let quarantinedFile = null;
  if (!data) {
    // 主文件损坏或缺失：优先尝试上次未完成的临时文件，再隔离损坏文件避免被后续写入覆盖。
    const recoveredTmp = readEntries(`${file}.tmp`);
    if (recoveredTmp) {
      data = recoveredTmp;
    } else {
      data = {};
      if (existed) {
        try {
          const target = `${file}.corrupt-${Date.now()}.json`;
          fs.renameSync(file, target);
          quarantinedFile = target;
        } catch {
          // 隔离失败时保持原文件不动。
        }
      }
    }
  }

  // 将给定键值表原子写入磁盘，失败时抛出异常交由调用方回滚内存状态。
  function writeSnapshot(next) {
    const text = JSON.stringify(next);
    const tmp = `${file}.tmp`;
    try {
      fs.writeFileSync(tmp, text, 'utf8');
      fs.renameSync(tmp, file);
    } catch {
      try {
        fs.unlinkSync(tmp);
      } catch {
        // 临时文件清理失败不影响后续写入。
      }
      fs.writeFileSync(file, text, 'utf8');
    }
  }

  return {
    filePath: file,
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      if (typeof key !== 'string' || typeof value !== 'string') {
        throw new TypeError('存储键与值必须为字符串');
      }
      if (data[key] === value) return;
      const next = { ...data, [key]: value };
      writeSnapshot(next);
      data = next;
    },
    removeItem(key) {
      if (!Object.prototype.hasOwnProperty.call(data, key)) return;
      const next = { ...data };
      delete next[key];
      writeSnapshot(next);
      data = next;
    },
    exportAll() {
      return { ...data };
    },
    keys() {
      return Object.keys(data);
    },
    replaceAll(entries) {
      const next = normalizeEntries(entries) || {};
      writeSnapshot(next);
      data = next;
    },
    usage() {
      let bytes = 0;
      try {
        bytes = fs.statSync(file).size;
      } catch {
        bytes = Buffer.byteLength(JSON.stringify(data), 'utf8');
      }
      return { bytes, keys: Object.keys(data).length };
    },
    info() {
      return { ...(extraInfo && typeof extraInfo === 'object' ? extraInfo : {}), mode, dataDir, quarantinedFile };
    },
  };
}

module.exports = {
  STORE_FILE,
  DATA_DIR_CONFIG_FILE,
  canWriteDir,
  readDataDirConfig,
  writeDataDirConfig,
  clearDataDirConfig,
  resolveDataDir,
  createStorage,
};
