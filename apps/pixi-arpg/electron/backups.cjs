// Electron 自动备份存储：按时间戳写入备份 JSON，并保留最近若干份轮换。

const fs = require('node:fs');
const path = require('node:path');

const BACKUP_DIR = 'backups';
const BACKUP_PREFIX = 'auto-backup-';
const DEFAULT_LIMIT = 5;

// 生成适合文件名的本地时间戳文本。
function formatStamp(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

// 创建自动备份目录管理器，负责保存、列出并按数量上限清理旧备份。
function createBackupStore(dataDir, limit = DEFAULT_LIMIT) {
  const dir = path.join(dataDir, BACKUP_DIR);
  const maxFiles = Math.max(1, Math.floor(Number(limit) || DEFAULT_LIMIT));

  // 确保备份目录存在，供保存与打开目录前调用。
  function ensureDir() {
    fs.mkdirSync(dir, { recursive: true });
  }

  // 解析自动备份文件名中的时间戳与同秒序号，用于稳定按时间倒序排序。
  function parseBackupName(name) {
    const match = /^auto-backup-(\d{8}-\d{6})(?:-(\d+))?\.json$/.exec(name);
    return {
      stamp: match ? match[1] : '',
      seq: match && match[2] ? Number(match[2]) : 0,
    };
  }

  // 列出自动备份文件，按时间戳与同秒序号倒序排列，最新备份始终排在首位。
  function list() {
    try {
      ensureDir();
      return fs
        .readdirSync(dir)
        .filter((name) => name.startsWith(BACKUP_PREFIX) && name.endsWith('.json'))
        .map((name) => {
          const filePath = path.join(dir, name);
          const stat = fs.statSync(filePath);
          return { name, path: filePath, size: stat.size, mtime: stat.mtimeMs };
        })
        .sort((a, b) => {
          const left = parseBackupName(a.name);
          const right = parseBackupName(b.name);
          if (left.stamp !== right.stamp) return right.stamp.localeCompare(left.stamp);
          if (left.seq !== right.seq) return right.seq - left.seq;
          return b.mtime - a.mtime;
        });
    } catch {
      return [];
    }
  }

  // 保存一份自动备份并清理超出上限的旧文件。
  function save(content, now = Date.now()) {
    try {
      ensureDir();
      const text = typeof content === 'string' ? content : String(content ?? '');
      if (!text.trim()) return { ok: false, error: '备份内容为空' };
      const stamp = formatStamp(new Date(now));
      let sequence = 0;
      let name = `${BACKUP_PREFIX}${stamp}.json`;
      while (fs.existsSync(path.join(dir, name))) {
        sequence += 1;
        name = `${BACKUP_PREFIX}${stamp}-${sequence}.json`;
      }
      const target = path.join(dir, name);
      const tmp = `${target}.tmp`;
      try {
        fs.writeFileSync(tmp, text, 'utf8');
        fs.renameSync(tmp, target);
      } catch {
        try {
          fs.unlinkSync(tmp);
        } catch {
          // 临时文件清理失败不影响直接写入。
        }
        fs.writeFileSync(target, text, 'utf8');
      }
      const files = list();
      // 轮换时无条件保留刚写入的备份，再按列表顺序保留其余最新的 maxFiles - 1 份；系统时钟回拨导致文件名时间戳偏旧时也不会删除刚保存的文件。
      const targetPath = path.resolve(target);
      const others = files.filter((file) => path.resolve(file.path) !== targetPath);
      const keepOthers = new Set(others.slice(0, Math.max(0, maxFiles - 1)).map((file) => path.resolve(file.path)));
      for (const file of files) {
        const filePath = path.resolve(file.path);
        if (filePath === targetPath || keepOthers.has(filePath)) continue;
        try {
          fs.unlinkSync(file.path);
        } catch {
          // 单个旧备份清理失败时继续处理其余文件。
        }
      }
      return { ok: true, path: target, count: Math.min(files.length, maxFiles) };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  // 按文件名读取指定自动备份内容，仅允许读取 backups 目录下的合法备份文件。
  function read(name) {
    try {
      const fileName = path.basename(String(name || ''));
      if (!/^auto-backup-\d{8}-\d{6}(?:-\d+)?\.json$/.test(fileName)) {
        return { ok: false, error: '备份文件名不合法' };
      }
      const filePath = path.join(dir, fileName);
      const stat = fs.statSync(filePath);
      if (stat.size > 64 * 1024 * 1024) return { ok: false, error: '备份文件过大，无法直接读取' };
      return { ok: true, content: fs.readFileSync(filePath, 'utf8') };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  return { dir, list, save, read, limit: maxFiles };
}

module.exports = { BACKUP_DIR, BACKUP_PREFIX, DEFAULT_LIMIT, createBackupStore };
