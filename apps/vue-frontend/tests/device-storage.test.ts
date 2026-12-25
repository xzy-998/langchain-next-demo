import assert from 'node:assert/strict';
import type { ChatItem, Thread } from '../src/lib/chat-types.ts';
import { estimateJsonBytes } from '../src/lib/data-cleanup.ts';
import {
  buildStorageSegments,
  buildThreadStoragePreview,
  collectOldChats,
  computeDeviceStorageBreakdown,
  DEVICE_STORAGE_CATEGORIES,
  formatStorageTime,
  isSubagentItem,
  selectWorktreesBeyondKeep,
  splitThreadStorage,
  type DeviceStorageWorktrees,
} from '../src/lib/device-storage.ts';

const DAY = 24 * 60 * 60 * 1000;

function item(partial: Partial<ChatItem> & Pick<ChatItem, 'id' | 'role' | 'kind' | 'text'>): ChatItem {
  return { ...partial };
}

function thread(partial: Partial<Thread> & Pick<Thread, 'id'>): Thread {
  return {
    title: partial.id,
    createdAt: 1,
    updatedAt: 2,
    archived: false,
    mode: 'agent',
    goal: '',
    items: [],
    queued: [],
    compactedSummary: '',
    ...partial,
  };
}

const chatItems = [
  item({ id: 'u1', role: 'user', kind: 'message', text: '整理项目说明' }),
  item({
    id: 'd1',
    role: 'assistant',
    kind: 'dispatch',
    text: '任务分派',
    subtasks: [
      { id: 's1', title: '读取结构', role: '研究', kind: 'research', dependsOn: [], status: 'completed', output: '子智能体产出内容' },
      { id: 's2', title: '汇总结果', role: '主智能体', kind: 'work', dependsOn: ['s1'], status: 'failed', error: '子任务中断' },
    ],
  }),
  item({ id: 'a1', role: 'assistant', kind: 'message', text: '主回复内容' }),
  item({ id: 't1', role: 'tool', kind: 'tool', text: 'completed', title: 'read_file', toolName: 'read_file' }),
];
assert.equal(isSubagentItem(chatItems[1]), true);
assert.equal(isSubagentItem(chatItems[0]), false);
assert.equal(isSubagentItem(item({ id: 'a2', role: 'assistant', kind: 'message', text: '代理输出', agentName: '研究员' })), true);

const temporary = thread({ id: 'temp', temporary: true, items: [item({ id: 'tmp', role: 'user', kind: 'message', text: 'x'.repeat(5000) })] });
const active = thread({ id: 'active', archived: false, items: chatItems });
const archived = thread({
  id: 'archived',
  archived: true,
  items: [item({ id: 'arc-d', role: 'assistant', kind: 'dispatch', text: '旧分派', subtasks: [{ id: 'as1', title: '归档子任务', role: '研究', kind: 'research', dependsOn: [], status: 'completed', output: '归档产出' }] })],
});
const workflow = thread({
  id: 'workflow',
  items: [item({ id: 'wf-user', role: 'user', kind: 'message', text: '执行工作流' })],
  workflow: { id: 'run-1', status: 'completed', attempts: [{ id: 'a', agent: '研究员', status: 'completed', output: '工作流节点' }] } as unknown as Thread['workflow'],
});

const shared = {
  drafts: { active: { text: '未发送草稿', attachments: [] } },
  promptHistory: ['整理项目说明'],
  usageStats: { '2026-12-24': { turns: 1 } },
  memories: [{ id: 'm1', content: '偏好简洁' }],
  customSkills: [{ name: 'review', content: '检查' }],
  projects: [{ id: 'p1', name: '项目' }],
  deletedThreads: [{ id: 'deleted', deletedAt: 10 }],
};
const worktrees: DeviceStorageWorktrees = {
  directory: '/tmp/data/worktrees',
  totalBytes: 3000,
  count: 2,
  activeCount: 0,
  entries: [
    { id: 'w1', branch: 'feature/a', repositoryPath: '/tmp/repo', path: '/tmp/data/worktrees/w1', sizeBytes: 1000, modifiedAt: 100, active: false },
    { id: 'w2', branch: 'feature/b', repositoryPath: '/tmp/repo', path: '/tmp/data/worktrees/w2', sizeBytes: 2000, modifiedAt: 200, active: false },
  ],
};
const backend = {
  approvalAllowlist: { count: 2, workspaces: 1, sizeBytes: 100 },
  serviceLog: { exists: true, sizeBytes: 400 },
  otherBytes: 900,
  dataDirectory: '/tmp/data',
};

const breakdown = computeDeviceStorageBreakdown({ threads: [active, archived, workflow, temporary], shared, backend, worktrees });
assert.equal(breakdown.chatCount, 2, '活动聊天数量包含普通会话与工作流会话，不含归档和临时聊天');
assert.equal(breakdown.archivedCount, 1);
assert.equal(breakdown.subagentCount, 2, '已归档聊天内的子任务不计入活动子智能体数量');
assert.equal(breakdown.worktreeCount, 2);
assert.equal(breakdown.archivedBytes, estimateJsonBytes(archived), '归档会话完整计入归档分类');
assert.equal(breakdown.sharedBytes, estimateJsonBytes(shared));
assert.equal(breakdown.worktreeBytes, 3000);
assert.equal(breakdown.otherBytes, 900);
assert.equal(breakdown.totalBytes, breakdown.chatBytes + breakdown.subagentBytes + breakdown.archivedBytes + breakdown.sharedBytes + breakdown.worktreeBytes + breakdown.otherBytes);

const withoutTemporary = computeDeviceStorageBreakdown({ threads: [active, archived, workflow], shared, backend, worktrees });
assert.deepEqual(breakdown, withoutTemporary, '临时聊天只驻留内存，不计入磁盘存储统计');

const splitActive = splitThreadStorage(active);
assert.ok(splitActive.chatBytes > 0 && splitActive.subagentBytes > 0);
assert.equal(splitActive.subagentCount, 2);
assert.deepEqual(splitThreadStorage(temporary), { chatBytes: 0, subagentBytes: 0, subagentCount: 0 });

// 工作流运行状态与子智能体产物归入子智能体分类，剩余会话内容归入聊天分类。
const splitWorkflow = splitThreadStorage(workflow);
assert.ok(splitWorkflow.subagentBytes >= estimateJsonBytes(workflow.workflow));
assert.ok(splitWorkflow.chatBytes > 0);

// 旧后端未返回 otherBytes 时，以审批白名单与服务日志字节求和作为其他数据占用。
const fallback = computeDeviceStorageBreakdown({
  threads: [],
  shared,
  backend: { approvalAllowlist: { count: 1, workspaces: 1, sizeBytes: 45 }, serviceLog: { exists: true, sizeBytes: 123 } },
  worktrees: null,
});
assert.equal(fallback.otherBytes, 168);
assert.equal(fallback.worktreeBytes, 0);

// 分类分段包含固定六类且字节、占比与总览一致。
const segments = buildStorageSegments(breakdown);
assert.equal(segments.length, DEVICE_STORAGE_CATEGORIES.length);
assert.equal(segments.reduce((sum, segment) => sum + segment.bytes, 0), breakdown.totalBytes);
assert.ok(Math.abs(segments.reduce((sum, segment) => sum + segment.percent, 0) - 100) < 0.0001);
assert.equal(segments[0].key, 'chat');
assert.ok(segments.find((segment) => segment.key === 'worktree')!.bytes === 3000);

// 旧聊天预览：保留最近消息、截断长文本并列出子智能体产出与错误。
const previewThread = thread({
  id: 'preview',
  items: [
    item({ id: 'm0', role: 'user', kind: 'message', text: '最早消息' }),
    item({ id: 'm1', role: 'assistant', kind: 'message', text: '第二条' }),
    item({ id: 'm2', role: 'user', kind: 'message', text: '第三条' }),
    item({ id: 'm3', role: 'assistant', kind: 'message', text: '第四条' }),
    item({ id: 'm4', role: 'user', kind: 'message', text: '第五条' }),
    item({ id: 'tool', role: 'tool', kind: 'tool', text: '工具卡不作为聊天消息' }),
    item({
      id: 'dispatch',
      role: 'assistant',
      kind: 'dispatch',
      text: '任务分派',
      subtasks: [
        { id: 's1', title: '分析代码', role: '研究员', kind: 'research', dependsOn: [], status: 'completed', output: '很长的子智能体输出内容'.repeat(8) },
        { id: 's2', title: '修改文件', role: '工程师', kind: 'work', dependsOn: [], status: 'failed', error: '修改失败原因' },
      ],
    }),
  ],
});
const preview = buildThreadStoragePreview(previewThread, { maxMessages: 3, maxSubagents: 1, maxText: 24 });
assert.equal(preview.messageTotal, 5);
assert.deepEqual(preview.messages.map((entry) => entry.id), ['m2', 'm3', 'm4']);
assert.equal(preview.subagentTotal, 2);
assert.equal(preview.subagents.length, 1);
assert.equal(preview.subagents[0].title, '分析代码');
assert.equal(preview.subagents[0].status, 'completed');
assert.ok(preview.subagents[0].output.endsWith('…'), '长产出文本应截断并标注省略');
assert.equal(buildThreadStoragePreview(thread({ id: 'plain' })).subagentTotal, 0);

// 旧聊天筛选：按更新时间过滤，排除临时聊天，运行中的会话标记不可清理并保持时间正序。
const now = new Date(2026, 11, 24, 12, 0, 0).getTime();
const oldActive = thread({ id: 'old-active', title: '旧会话', updatedAt: now - 40 * DAY, items: chatItems });
const oldArchived = thread({ id: 'old-archived', title: '旧归档', archived: true, updatedAt: now - 60 * DAY, items: chatItems });
const oldLoading = thread({ id: 'old-loading', title: '旧生成中', updatedAt: now - 35 * DAY, items: chatItems });
const oldWorkflow = thread({
  id: 'old-workflow',
  title: '旧工作流',
  updatedAt: now - 50 * DAY,
  items: [],
  workflow: { id: 'run', status: 'running' } as unknown as Thread['workflow'],
});
const recent = thread({ id: 'recent', title: '新会话', updatedAt: now - 5 * DAY, items: chatItems });
const oldTemp = thread({ id: 'old-temp', temporary: true, updatedAt: now - 90 * DAY, items: chatItems });
const candidates = collectOldChats({
  threads: [recent, oldActive, oldArchived, oldLoading, oldWorkflow, oldTemp],
  now,
  olderThanMs: 30 * DAY,
  isRunning: (entry) => entry.id === 'old-loading',
});
assert.deepEqual(candidates.map((entry) => entry.id), ['old-archived', 'old-workflow', 'old-active', 'old-loading']);
assert.equal(candidates.find((entry) => entry.id === 'old-active')!.running, false);
assert.equal(candidates.find((entry) => entry.id === 'old-active')!.subagentCount, 2);
assert.equal(candidates.find((entry) => entry.id === 'old-active')!.subagentOutputCount, 1);
assert.equal(candidates.find((entry) => entry.id === 'old-archived')!.archived, true);
assert.match(candidates.find((entry) => entry.id === 'old-loading')!.blockReason, /正在生成/);
assert.match(candidates.find((entry) => entry.id === 'old-workflow')!.blockReason, /工作流正在运行/);
assert.equal(candidates.find((entry) => entry.id === 'old-active')!.bytes, estimateJsonBytes(oldActive));
assert.equal(candidates.find((entry) => entry.id === 'old-active')!.preview.subagentTotal, 2);

// 按保留数量选择工作树：按更新时间倒序保留，活动副本不进入清理列表。
const keepEntries = [
  { id: 'oldest', branch: 'a', repositoryPath: '/repo', path: '/data/oldest', sizeBytes: 1, modifiedAt: 100, active: false },
  { id: 'newest-active', branch: 'b', repositoryPath: '/repo', path: '/data/newest-active', sizeBytes: 10, modifiedAt: 300, active: true },
  { id: 'middle', branch: 'c', repositoryPath: '/repo', path: '/data/middle', sizeBytes: 5, modifiedAt: 200, active: false },
];
assert.deepEqual(selectWorktreesBeyondKeep(keepEntries, 1), ['middle', 'oldest']);
assert.deepEqual(selectWorktreesBeyondKeep(keepEntries, 2), ['oldest']);
assert.deepEqual(selectWorktreesBeyondKeep(keepEntries, 0), ['middle', 'oldest'], '运行中的较新副本始终不选中');
assert.deepEqual(selectWorktreesBeyondKeep(keepEntries, 5), []);
const activeOldest = keepEntries.map((entry) => ({ ...entry, active: entry.id === 'oldest' }));
assert.deepEqual(selectWorktreesBeyondKeep(activeOldest, 0), ['newest-active', 'middle']);

// 本地时间格式用于列表展示，非法值给出占位文本。
assert.equal(formatStorageTime(new Date(2026, 0, 2, 3, 4).getTime()), '2026-01-02 03:04');
assert.equal(formatStorageTime(Number.NaN), '未知时间');

console.log('device-storage.test.ts passed（设备存储分类汇总、旧聊天预览筛选与工作树保留选择）');
