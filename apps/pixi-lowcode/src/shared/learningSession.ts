/**
 * 学习会话续存、错题回炉队列、掌握度四级与 80–85% 自适应纯函数模块。
 * 不直接访问 window：存储通过 StorageLike 注入（浏览器 localStorage 或内存降级），
 * 离线可用、多学生通过 studentId 命名空间隔离，不发送任何网络请求。
 */
import type { Id } from './types';

/** 掌握度四级：1 初识 / 2 理解 / 3 掌握 / 4 熟练 */
export type MasteryLevel = 1 | 2 | 3 | 4;

/** 掌握度等级中文标签 */
export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  1: '初识',
  2: '理解',
  3: '掌握',
  4: '熟练',
};

/** 题目记录的最小结构（与 GameSession 的 QuestionRecord 结构兼容） */
export interface MasteryRecordLike {
  completed?: boolean;
  revealed?: boolean;
  firstTryCorrect?: boolean;
  hintsUsed?: number;
  attempts?: number;
}

/** 单题掌握度：揭示 / 未完成=初识；非首答完成=理解；首答但用提示=掌握；首答无提示=熟练 */
export function masteryFromRecord(record: MasteryRecordLike | undefined): MasteryLevel {
  if (!record || !record.completed || record.revealed) return 1;
  if (!record.firstTryCorrect) return 2;
  if ((record.hintsUsed ?? 0) > 0) return 3;
  return 4;
}

/** 掌握度分布统计：返回各等级题目数与平均掌握度（0..4） */
export function masterySummary(records: Record<Id, MasteryRecordLike>): {
  counts: Record<MasteryLevel, number>;
  total: number;
  average: number;
} {
  const counts: Record<MasteryLevel, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let total = 0;
  let sum = 0;
  for (const record of Object.values(records)) {
    const level = masteryFromRecord(record);
    counts[level] += 1;
    total += 1;
    sum += level;
  }
  return { counts, total, average: total > 0 ? Math.round((sum / total) * 100) / 100 : 0 };
}

/** 错题回炉条目 */
export interface ReviewItem {
  nodeId: Id;
  pageId: Id;
  wrongCount: number;
  /** 最近一次答错时间戳（毫秒） */
  lastAt: number;
  title?: string;
  answer?: string;
  explanation?: string;
  cause?: string;
}

/** 错题回炉调度：累计答错达到阈值进入队列，答对移出；上限受 reviewQueueMax 约束 */
export class ReviewScheduler {
  private max: number;
  private threshold: number;
  private items = new Map<Id, ReviewItem>();

  constructor(options: { max?: number; threshold?: number } = {}) {
    this.max = Math.max(1, Math.round(options.max ?? 12));
    this.threshold = Math.max(1, Math.round(options.threshold ?? 1));
  }

  /** 记录一次答错：累计次数达到阈值后入队（队列满时保留错次更多的题） */
  recordWrong(nodeId: Id, pageId: Id, now: number, meta: Partial<Omit<ReviewItem, 'nodeId' | 'pageId' | 'wrongCount' | 'lastAt'>> = {}): void {
    const existing = this.items.get(nodeId);
    const next: ReviewItem = {
      nodeId,
      pageId,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      lastAt: now,
      ...(existing?.title ?? meta.title ? { title: existing?.title ?? meta.title } : {}),
      ...(existing?.answer ?? meta.answer ? { answer: existing?.answer ?? meta.answer } : {}),
      ...(existing?.explanation ?? meta.explanation ? { explanation: existing?.explanation ?? meta.explanation } : {}),
      ...(existing?.cause ?? meta.cause ? { cause: existing?.cause ?? meta.cause } : {}),
    };
    // 未达阈值的答错也保留在内部计数中，达到阈值后才进入可见队列
    this.items.set(nodeId, next);
    this.enforceLimit();
  }

  /** 记录答对：从回炉队列移除该题（再次答错重新计数） */
  recordCorrect(nodeId: Id): void {
    this.items.delete(nodeId);
  }

  /** 当前回炉队列：错误次数多的在前，同次数按最近答错倒序 */
  getQueue(): ReviewItem[] {
    return [...this.items.values()]
      .filter((item) => item.wrongCount >= this.threshold)
      .sort((a, b) => b.wrongCount - a.wrongCount || b.lastAt - a.lastAt)
      .slice(0, this.max)
      .map((item) => ({ ...item }));
  }

  /** 队列长度（仅计入达到阈值的题目） */
  get size(): number {
    return this.getQueue().length;
  }

  /** 取出并移除队首题目（下一道回炉题） */
  next(): ReviewItem | null {
    const first = this.getQueue()[0];
    if (!first) return null;
    this.items.delete(first.nodeId);
    return first;
  }

  /** 清空队列 */
  clear(): void {
    this.items.clear();
  }

  /** 序列化队列内容（持久化使用） */
  serialize(): ReviewItem[] {
    return [...this.items.values()].map((item) => ({ ...item }));
  }

  /** 从持久化数据恢复队列 */
  restore(items: unknown): void {
    this.items.clear();
    if (!Array.isArray(items)) return;
    for (const raw of items) {
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Partial<ReviewItem>;
      if (typeof item.nodeId !== 'string' || typeof item.pageId !== 'string') continue;
      this.items.set(item.nodeId, {
        nodeId: item.nodeId,
        pageId: item.pageId,
        wrongCount: Math.max(1, Math.round(Number(item.wrongCount) || 1)),
        lastAt: Number.isFinite(item.lastAt) ? Number(item.lastAt) : 0,
        ...(typeof item.title === 'string' ? { title: item.title } : {}),
        ...(typeof item.answer === 'string' ? { answer: item.answer } : {}),
        ...(typeof item.explanation === 'string' ? { explanation: item.explanation } : {}),
        ...(typeof item.cause === 'string' ? { cause: item.cause } : {}),
      });
    }
    this.enforceLimit();
  }

  /** 超限时保留错误次数最多的前 max 条 */
  private enforceLimit(): void {
    const visible = [...this.items.values()].filter((item) => item.wrongCount >= this.threshold);
    if (visible.length <= this.max) return;
    const sorted = visible.sort((a, b) => b.wrongCount - a.wrongCount || b.lastAt - a.lastAt);
    const keep = new Set(sorted.slice(0, this.max).map((item) => item.nodeId));
    for (const item of visible) {
      if (!keep.has(item.nodeId)) this.items.delete(item.nodeId);
    }
  }
}

/** 自适应动作：support 加强提示 / normal 保持 / challenge 减少提示并提高挑战 */
export type AdaptiveAction = 'support' | 'normal' | 'challenge';

/** 自适应判定结果 */
export interface AdaptiveAdvice {
  action: AdaptiveAction;
  /** 近期正确率 0..1（无样本时为 0） */
  accuracy: number;
  /** 建议自动展示的提示层级（0 不展示，1 即第 1 级思路提示） */
  hintTier: number;
  message: string;
}

/**
 * 80–85% 自适应：按最近若干次作答正确率判定。
 * 低于 low（含 low 边界 0.80）→ support（自动给第一级思路提示、允许重试）；
 * 高于 high（0.85）→ challenge（不再自动提示、提高挑战）；
 * 其余落入 80–85% 目标区 → normal。
 */
export function adaptiveAdjustment(
  recentCorrect: boolean[],
  low = 0.8,
  high = 0.85,
): AdaptiveAdvice {
  const sample = recentCorrect.slice(-8);
  if (sample.length === 0) {
    return { action: 'normal', accuracy: 0, hintTier: 0, message: '暂无作答样本，保持当前节奏。' };
  }
  const accuracy = sample.filter(Boolean).length / sample.length;
  if (accuracy < low) {
    return { action: 'support', accuracy, hintTier: 1, message: `近期正确率 ${Math.round(accuracy * 100)}%，低于 ${Math.round(low * 100)}%：自动展示思路提示并鼓励重试。` };
  }
  if (accuracy > high) {
    return { action: 'challenge', accuracy, hintTier: 0, message: `近期正确率 ${Math.round(accuracy * 100)}%，高于 ${Math.round(high * 100)}%：关闭自动提示，尝试更具挑战的题目。` };
  }
  return { action: 'normal', accuracy, hintTier: 0, message: `近期正确率 ${Math.round(accuracy * 100)}%，处于目标区间：保持当前难度。` };
}

/** 存储后端接口（window.localStorage 或内存降级） */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 内存存储：localStorage 不可用（隐私模式 / SSR / 配额满）时的降级实现 */
export class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

/** 探测浏览器 localStorage 是否可读写；不可用时返回 null */
export function detectBrowserStorage(): StorageLike | null {
  try {
    const storage = (globalThis as { localStorage?: StorageLike }).localStorage;
    if (!storage) return null;
    const probe = '__plc_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

/** 持久化的会话数据（版本 1） */
export interface PersistedSession {
  version: 1;
  projectId: string;
  studentId: string;
  savedAt: number;
  pageIndex: number;
  /** GameSession.exportState() 的结构（以 unknown 存储，由调用方校验恢复） */
  game: unknown;
  review: ReviewItem[];
  /** 最近作答对错序列（用于自适应计算） */
  recentOutcomes: boolean[];
}

/** 会话续存仓库：按项目 + 学生命名空间保存快照；localStorage 失败时自动降级到内存 */
export class SessionStore {
  private storage: StorageLike;
  private prefix: string;

  constructor(storage: StorageLike | null = null, prefix = 'pixi-lowcode-session:') {
    this.storage = storage ?? detectBrowserStorage() ?? new MemoryStorage();
    this.prefix = prefix;
  }

  /** 生成存储键：项目 + 学生隔离 */
  key(projectId: string, studentId = ''): string {
    return `${this.prefix}${projectId}:${studentId || 'default'}`;
  }

  /** 保存会话快照；存储异常（配额满等）时返回 false 并降级到内存 */
  save(data: Omit<PersistedSession, 'version' | 'savedAt'> & { savedAt?: number }): boolean {
    const payload: PersistedSession = { ...data, version: 1, savedAt: data.savedAt ?? Date.now() };
    const raw = JSON.stringify(payload);
    const key = this.key(data.projectId, data.studentId);
    try {
      this.storage.setItem(key, raw);
      return true;
    } catch {
      this.storage = new MemoryStorage();
      try {
        this.storage.setItem(key, raw);
      } catch {
        return false;
      }
      return false;
    }
  }

  /** 读取会话快照：不存在、解析失败或版本不匹配返回 null */
  load(projectId: string, studentId = ''): PersistedSession | null {
    try {
      const raw = this.storage.getItem(this.key(projectId, studentId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<PersistedSession>;
      if (!parsed || parsed.version !== 1 || parsed.projectId !== projectId) return null;
      return {
        version: 1,
        projectId: parsed.projectId,
        studentId: typeof parsed.studentId === 'string' ? parsed.studentId : '',
        savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : 0,
        pageIndex: typeof parsed.pageIndex === 'number' && parsed.pageIndex >= 0 ? Math.round(parsed.pageIndex) : 0,
        game: parsed.game ?? null,
        review: Array.isArray(parsed.review) ? (parsed.review as ReviewItem[]) : [],
        recentOutcomes: Array.isArray(parsed.recentOutcomes) ? parsed.recentOutcomes.filter((item) => typeof item === 'boolean') : [],
      };
    } catch {
      return null;
    }
  }

  /** 清除指定项目与学生的续存记录 */
  clear(projectId: string, studentId = ''): void {
    try {
      this.storage.removeItem(this.key(projectId, studentId));
    } catch {
      // 存储不可用时忽略
    }
  }
}
