<script setup lang="ts">
/**
 * 课堂编排（Page.gate / checkpoints / pacing / scenario / voteRound / outcomeSlots / section / revealSequence）
 * 与互动节拍属性（页面原型 role、预计用时 estMinutes）编辑区。
 * 所有修改通过 store.updateCurrentPage 写入并进入撤销历史；未启用的配置项保持缺省或删除字段，旧项目零变化。
 */
import { computed, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { flattenNodes } from '@/shared/animation';
import { createId } from '@/shared/ids';
import type {
  CheckpointConfig,
  GateConfig,
  OutcomeSlot,
  Page,
  PageArchetype,
  ScenarioConfig,
  SectionConfig,
  VoteRoundConfig,
} from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import BranchMap from './BranchMap.vue';

const props = defineProps<{ page: Page }>();
const store = useEditorStore();

/** 分支图体检折叠区是否展开（默认收起，避免占用属性面板空间） */
const branchMapOpen = ref(false);

/** 修改当前页（带页面 ID 守卫，避免切换页面后写到别的页） */
function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const target = props.page;
  store.updateCurrentPage(label, (p) => {
    if (p.id === target.id) fn(p);
  }, { coalesce });
}

/** 当前页全部节点（含分组子节点） */
const nodeOptions = computed(() => flattenNodes(props.page.nodes).map((node) => ({ value: node.id, label: `${node.name}（${node.id}）` })));

/** 可绑定检查点的判题节点（四类判题节点） */
const questionNodeOptions = computed(() => flattenNodes(props.page.nodes).filter((node) => node.type === 'quizChoice' || node.type === 'fillBlank' || node.type === 'sortable' || node.type === 'matching').map((node) => ({ value: node.id, label: `${node.name}（${node.id}）` })));

/** 全部页面选项（回看页 / 重走目标页 / 选项跳页） */
const pageOptions = computed(() => (store.project?.pages ?? []).map((pg, index) => ({ value: pg.id, label: `${index + 1}. ${pg.name}` })));

/** 页面原型选项：留空表示按节点自动推断 */
const roleOptions = [
  { value: '', label: '自动推断' },
  { value: 'hook', label: '导入钩子（hook）' },
  { value: 'predict', label: '预测承诺（predict）' },
  { value: 'explore', label: '探索发现（explore）' },
  { value: 'manipulate', label: '动手调参（manipulate）' },
  { value: 'explain', label: '讲解说明（explain）' },
  { value: 'branch', label: '分支情景（branch）' },
  { value: 'challenge', label: '挑战练习（challenge）' },
  { value: 'review', label: '复盘小结（review）' },
];

const gateModeOptions = [
  { value: 'none', label: '不启用' },
  { value: 'above', label: '完成至少 1 个互动' },
  { value: 'allAbove', label: '完成全部互动' },
  { value: 'explicit', label: '指定互动节点全部完成' },
  { value: 'score', label: '正确率达标' },
];

const pauseModeOptions = [
  { value: 'hard', label: '强制暂停' },
  { value: 'soft', label: '可翻页（记未答）' },
  { value: 'optional', label: '仅浮层提示' },
];

const revealModeOptions = [
  { value: 'showThenInteract', label: '先揭示后交互' },
  { value: 'showOnly', label: '仅展示' },
  { value: 'interactOnly', label: '按序解锁交互' },
];

const effectOptions = [
  { value: 'fade', label: '淡入淡出' },
  { value: 'rise', label: '上浮' },
  { value: 'drop', label: '下落' },
  { value: 'zoom', label: '缩放' },
  { value: 'pop', label: '弹性弹出' },
  { value: 'none', label: '直接切换' },
];

const scenarioRoleOptions = [
  { value: '', label: '非情景页' },
  { value: 'scene', label: '情节点（scene）' },
  { value: 'decision', label: '决策点（decision）' },
  { value: 'ending', label: '结局（ending）' },
];

const endingTierOptions = [
  { value: '', label: '未分级' },
  { value: 'best', label: '最佳结局（best）' },
  { value: 'ok', label: '普通结局（ok）' },
  { value: 'worst', label: '遗憾结局（worst）' },
];

/** 设置页面原型；选「自动推断」时删除字段保持旧项目干净 */
function setRole(value: string): void {
  apply('修改页面原型', (p) => {
    if (value) p.role = value as PageArchetype;
    else delete p.role;
  }, false);
}

/** 设置预计用时（0 表示删除字段） */
function setEstMinutes(value: number): void {
  apply('修改预计用时', (p) => {
    const minutes = Math.max(0, Math.min(240, Math.round(value * 10) / 10));
    if (minutes > 0) p.estMinutes = minutes;
    else delete p.estMinutes;
  });
}

// ---- 继续门禁 gate ----

/** 修改门禁模式；离开 none 时补齐默认 gate 配置，回到 none 时删除字段 */
function setGateMode(mode: string): void {
  apply('修改门禁模式', (p) => {
    if (mode === 'none') {
      delete p.gate;
      return;
    }
    const gate: GateConfig = p.gate ? { ...p.gate, mode: mode as GateConfig['mode'] } : { mode: mode as GateConfig['mode'] };
    if (gate.mode === 'explicit' && !gate.nodeIds) gate.nodeIds = [];
    if (gate.mode === 'score' && gate.minScore === undefined) gate.minScore = 80;
    p.gate = gate;
  }, false);
}

/** 修改门禁字段 */
function patchGate(label: string, patch: Partial<GateConfig>, coalesce = true): void {
  apply(label, (p) => {
    if (p.gate) Object.assign(p.gate, patch);
  }, coalesce);
}

/** 切换 explicit 模式的必过节点 */
function toggleGateNode(nodeId: string, checked: boolean): void {
  apply('修改门禁必过节点', (p) => {
    if (!p.gate) return;
    const list = new Set(p.gate.nodeIds ?? []);
    if (checked) list.add(nodeId);
    else list.delete(nodeId);
    p.gate.nodeIds = [...list];
  }, false);
}

// ---- 自动暂停检查点 checkpoints ----

/** 追加一个检查点：默认 5 秒后强制暂停，绑定本页第一道判题节点（若有） */
function addCheckpoint(): void {
  apply('添加检查点', (p) => {
    const list = p.checkpoints ?? [];
    if (list.length >= 8) return;
    const cp: CheckpointConfig = {
      id: createId('cp'),
      atMs: 5000,
      pauseMode: 'hard',
      preCueMs: 2000,
      retries: 0,
      ...(questionNodeOptions.value[0] ? { nodeId: questionNodeOptions.value[0].value } : {}),
    };
    p.checkpoints = [...list, cp];
  }, false);
}

/** 删除指定检查点 */
function removeCheckpoint(id: string): void {
  apply('删除检查点', (p) => {
    if (!p.checkpoints) return;
    p.checkpoints = p.checkpoints.filter((item) => item.id !== id);
    if (p.checkpoints.length === 0) delete p.checkpoints;
  }, false);
}

/** 修改指定检查点字段 */
function patchCheckpoint(id: string, label: string, patch: Partial<CheckpointConfig>, coalesce = true): void {
  apply(label, (p) => {
    const item = p.checkpoints?.find((entry) => entry.id === id);
    if (item) Object.assign(item, patch);
  }, coalesce);
}

/** 检查点触发时间：开启时写入 atMs 并移除 afterClip，关闭时反之（用节点 ID 作为结束触发目标） */
function setCheckpointTriggerAt(id: string, enabled: boolean): void {
  apply('切换检查点触发方式', (p) => {
    const item = p.checkpoints?.find((entry) => entry.id === id);
    if (!item) return;
    if (enabled) {
      item.atMs = 5000;
      delete item.afterClip;
    } else {
      delete item.atMs;
      item.afterClip = item.afterClip ?? p.nodes[0]?.id ?? '';
    }
  }, false);
}

// ---- 节奏编排 pacing ----

/** 修改节奏编排字段；清空全部字段时删除 pacing */
function patchPacing(label: string, patch: Partial<NonNullable<Page['pacing']>>, coalesce = true): void {
  apply(label, (p) => {
    const next = { ...(p.pacing ?? {}), ...patch };
    for (const key of Object.keys(next) as (keyof typeof next)[]) {
      const value = next[key];
      if (value === undefined || value === '' || (key === 'estMinutes' && (value as number) <= 0)) delete next[key];
    }
    if (Object.keys(next).length === 0) delete p.pacing;
    else p.pacing = next;
  }, coalesce);
}

// ---- 分支情景 scenario ----

/** 设置情景角色：清空时删除 scenario */
function setScenarioRole(role: string): void {
  apply('修改情景角色', (p) => {
    if (!role) {
      delete p.scenario;
      return;
    }
    const next: ScenarioConfig = { role: role as ScenarioConfig['role'] };
    if (p.scenario) Object.assign(next, p.scenario, { role: next.role });
    p.scenario = next;
  }, false);
}

/** 修改情景配置字段：空字符串删除可选字段 */
function patchScenario(label: string, patch: Partial<ScenarioConfig>, coalesce = true): void {
  apply(label, (p) => {
    if (!p.scenario) return;
    const next = { ...p.scenario, ...patch };
    const target = next as unknown as Record<string, unknown>;
    for (const key of Object.keys(patch)) {
      if (target[key] === '' || target[key] === undefined) delete target[key];
    }
    p.scenario = next;
  }, coalesce);
}

// ---- 两轮投票 voteRound ----

/** 开启或关闭两轮投票配置 */
function toggleVoteRound(enabled: boolean): void {
  apply('切换两轮投票', (p) => {
    if (enabled) {
      const config: VoteRoundConfig = { varPrefix: 'vote', round: 1, discussionSec: 0 };
      p.voteRound = config;
    } else {
      delete p.voteRound;
    }
  }, false);
}

/** 修改两轮投票字段 */
function patchVoteRound(label: string, patch: Partial<VoteRoundConfig>, coalesce = true): void {
  apply(label, (p) => {
    if (p.voteRound) Object.assign(p.voteRound, patch);
  }, coalesce);
}

// ---- 玩法结果槽位 outcomeSlots ----

/** 添加一个结果槽位 */
function addOutcomeSlot(): void {
  apply('添加结果槽位', (p) => {
    const list = p.outcomeSlots ?? [];
    if (list.length >= 12) return;
    const slot: OutcomeSlot = { id: `slot-${list.length + 1}`, title: `结果 ${list.length + 1}`, required: false, targetCount: 1, scoreWeight: 1 };
    p.outcomeSlots = [...list, slot];
  }, false);
}

/** 删除指定结果槽位 */
function removeOutcomeSlot(id: string): void {
  apply('删除结果槽位', (p) => {
    if (!p.outcomeSlots) return;
    p.outcomeSlots = p.outcomeSlots.filter((slot) => slot.id !== id);
    if (p.outcomeSlots.length === 0) delete p.outcomeSlots;
  }, false);
}

/** 修改指定结果槽位字段 */
function patchOutcomeSlot(id: string, label: string, patch: Partial<OutcomeSlot>, coalesce = true): void {
  apply(label, (p) => {
    const slot = p.outcomeSlots?.find((item) => item.id === id);
    if (slot) Object.assign(slot, patch);
  }, coalesce);
}

// ---- 段末小结 section ----

/** 开启或关闭段末小结配置 */
function toggleSection(enabled: boolean): void {
  apply('切换段末小结', (p) => {
    if (enabled) {
      const section: SectionConfig = { id: p.section?.id ?? 'section-1', title: p.section?.title ?? '本段小结', points: p.section?.points ?? [], summary: p.section?.summary ?? false };
      p.section = section;
    } else {
      delete p.section;
    }
  }, false);
}

/** 修改段末小结字段；要点按行拆分（最多 6 条，每条 ≤60 字） */
function patchSection(label: string, patch: Partial<SectionConfig>, coalesce = true): void {
  apply(label, (p) => {
    if (p.section) Object.assign(p.section, patch);
  }, coalesce);
}

/** 小结要点文本 → 数组（按行拆分并裁剪） */
function setSectionPoints(text: string): void {
  const points = text.split(/\r?\n/).map((line) => line.trim().slice(0, 60)).filter(Boolean).slice(0, 6);
  patchSection('修改小结要点', { points });
}

// ---- 渐进揭示 revealSequence ----

/** 开启或关闭渐进揭示 */
function toggleReveal(enabled: boolean): void {
  apply('切换渐进揭示', (p) => {
    if (enabled) {
      p.revealSequence = { enabled: true, nodeIds: p.revealSequence?.nodeIds ?? [], mode: p.revealSequence?.mode ?? 'showThenInteract', effect: p.revealSequence?.effect ?? 'fade', showCounter: p.revealSequence?.showCounter ?? true };
    } else {
      delete p.revealSequence;
    }
  }, false);
}

/** 修改渐进揭示字段 */
function patchReveal(label: string, patch: Partial<NonNullable<Page['revealSequence']>>, coalesce = true): void {
  apply(label, (p) => {
    if (p.revealSequence) Object.assign(p.revealSequence, patch);
  }, coalesce);
}

/** 向揭示序列追加一个节点（最多 20 项、去重） */
function addRevealNode(nodeId: string): void {
  if (!nodeId) return;
  apply('添加揭示节点', (p) => {
    if (!p.revealSequence) return;
    if (p.revealSequence.nodeIds.includes(nodeId) || p.revealSequence.nodeIds.length >= 20) return;
    p.revealSequence.nodeIds = [...p.revealSequence.nodeIds, nodeId];
  }, false);
}

/** 删除揭示序列中的第 index 项 */
function removeRevealNode(index: number): void {
  apply('移除揭示节点', (p) => {
    if (!p.revealSequence) return;
    p.revealSequence.nodeIds = p.revealSequence.nodeIds.filter((_, i) => i !== index);
  }, false);
}

/** 调整揭示序列顺序 */
function moveRevealNode(index: number, direction: -1 | 1): void {
  apply('调整揭示顺序', (p) => {
    if (!p.revealSequence) return;
    const list = [...p.revealSequence.nodeIds];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    p.revealSequence.nodeIds = list;
  }, false);
}

/** 节点 ID → 显示名称（用于揭示序列列表） */
function nodeLabel(nodeId: string): string {
  return nodeOptions.value.find((item) => item.value === nodeId)?.label ?? nodeId;
}

/** 检查点绑定节点选择：允许为空（hard 缺题自动降级为 soft） */
const checkpointNodeOptions = computed(() => [{ value: '', label: '不绑定题目' }, ...questionNodeOptions.value]);

/** 当前揭示新增下拉的选中节点 */
const revealAddId = computed({
  get: () => '',
  set: (value: string) => addRevealNode(value),
});
</script>

<template>
  <section class="insp-section choreo-fields">
    <div class="insp-section-title">互动节拍</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>页面原型</span></div>
          <SelectInput :model-value="page.role ?? ''" :options="roleOptions" @update:model-value="(v) => setRole(String(v))" />
        </div>
        <div class="field">
          <div class="field-label"><span>预计用时（分钟）</span></div>
          <NumberInput :model-value="page.estMinutes ?? 0" :min="0" :max="240" :step="0.5" :precision="1" suffix="分" @update:model-value="setEstMinutes" />
        </div>
      </div>
      <div class="field-hint">页面原型用于「互动节拍体检」统计；留空时按本页节点自动推断，不写回旧项目。</div>
    </div>
  </section>

  <!-- 继续门禁 -->
  <section class="insp-section">
    <div class="insp-section-title">
      <span>继续门禁</span>
      <em v-if="page.gate && page.gate.mode !== 'none'" class="choreo-chip is-on">{{ page.gate.mode }}</em>
    </div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>门禁模式</span></div>
        <SelectInput :model-value="page.gate?.mode ?? 'none'" :options="gateModeOptions" @update:model-value="(v) => setGateMode(String(v))" />
      </div>
      <template v-if="page.gate && page.gate.mode !== 'none'">
        <div v-if="page.gate.mode === 'explicit'" class="field insp-row-space">
          <div class="field-label"><span>必过互动节点（仅本页可见节点生效）</span></div>
          <div class="choreo-check-list">
            <label v-for="option in nodeOptions" :key="option.value" class="choreo-check-item">
              <input type="checkbox" :checked="(page.gate.nodeIds ?? []).includes(option.value)" @change="(e) => toggleGateNode(option.value, (e.target as HTMLInputElement).checked)" />
              <span>{{ option.label }}</span>
            </label>
            <div v-if="nodeOptions.length === 0" class="field-hint">本页暂无可选节点。</div>
          </div>
        </div>
        <div v-if="page.gate.mode === 'score'" class="field insp-row-space">
          <div class="field-label"><span>最低正确率（%）</span></div>
          <NumberInput :model-value="page.gate.minScore ?? 80" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => patchGate('修改门禁正确率', { minScore: Math.max(0, Math.min(100, Math.round(v))) })" />
          <div class="field-hint">按首次作答正确率计算；项目未启用游戏化时自动回退为「完成全部互动」。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>未通过时的补充说明（可选）</span></div>
          <TextInput :model-value="page.gate.hint ?? ''" placeholder="如 先完成本页探究再继续" :maxlength="40" @update:model-value="(v) => patchGate('修改门禁说明', { hint: v.trim() ? v.slice(0, 40) : undefined })" />
        </div>
        <div class="field-hint">只拦默认前进（翻页按钮 / 下一页键 / 自动翻页 / 跳转下一页或末页）；上一页、目录、指定页与演讲者视图不受影响；播放地址加 ?gate=off 可临时绕过。</div>
      </template>
    </div>
  </section>

  <!-- 自动暂停检查点 -->
  <section class="insp-section">
    <div class="insp-section-title">
      <span>自动暂停检查点（{{ page.checkpoints?.length ?? 0 }} / 8）</span>
      <button type="button" class="insp-link-btn" :disabled="(page.checkpoints?.length ?? 0) >= 8" @click="addCheckpoint">+ 添加检查点</button>
    </div>
    <div class="insp-section-body">
      <div v-if="!page.checkpoints || page.checkpoints.length === 0" class="field-hint">尚未配置检查点。检查点会在页面播放到指定时间或片段结束时显示预脉冲提示，并按暂停模式弹出本页预置判题节点。</div>
      <div v-for="(cp, cpIndex) in page.checkpoints ?? []" :key="cp.id" class="choreo-card">
        <div class="choreo-card-head">
          <span class="choreo-card-index">检查点 {{ cpIndex + 1 }}</span>
          <span class="choreo-card-id">{{ cp.id }}</span>
          <button type="button" class="choreo-remove" title="删除检查点" aria-label="删除检查点" @click="removeCheckpoint(cp.id)">
            <UiIcon name="close" :size="12" />
          </button>
        </div>
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>触发方式</span></div>
            <SegInput
              :model-value="cp.atMs !== undefined ? 'time' : 'clip'"
              :options="[
                { value: 'time', label: '按时间' },
                { value: 'clip', label: '按节点结束' },
              ]"
              @update:model-value="(v) => setCheckpointTriggerAt(cp.id, v === 'time')"
            />
          </div>
          <div class="field">
            <div class="field-label"><span>{{ cp.atMs !== undefined ? '触发时间' : '结束节点' }}</span></div>
            <NumberInput v-if="cp.atMs !== undefined" :model-value="cp.atMs" :min="0" :max="600000" :step="500" suffix="ms" @update:model-value="(v) => patchCheckpoint(cp.id, '修改检查点时间', { atMs: Math.max(0, Math.round(v)) })" />
            <SelectInput v-else :model-value="cp.afterClip ?? ''" :options="nodeOptions" placeholder="选择节点" @update:model-value="(v) => patchCheckpoint(cp.id, '修改检查点片段', { afterClip: String(v) }, false)" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>暂停模式</span></div>
          <SegInput :model-value="cp.pauseMode" :options="pauseModeOptions" @update:model-value="(v) => patchCheckpoint(cp.id, '修改暂停模式', { pauseMode: v as CheckpointConfig['pauseMode'] }, false)" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>绑定题目节点</span></div>
          <SelectInput :model-value="cp.nodeId ?? ''" :options="checkpointNodeOptions" @update:model-value="(v) => patchCheckpoint(cp.id, '选择检查点题目', { nodeId: String(v) || undefined }, false)" />
          <div class="field-hint">仅支持单选/多选选择题与填空题；未绑定或类型不支持时强制暂停自动降级为可翻页。</div>
        </div>
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>预脉冲提示</span></div>
            <NumberInput :model-value="cp.preCueMs ?? 2000" :min="0" :max="10000" :step="250" suffix="ms" @update:model-value="(v) => patchCheckpoint(cp.id, '修改预脉冲时长', { preCueMs: Math.max(0, Math.min(10000, Math.round(v))) })" />
          </div>
          <div class="field">
            <div class="field-label"><span>答错重试次数</span></div>
            <NumberInput :model-value="cp.retries ?? 0" :min="0" :max="3" :step="1" suffix="次" @update:model-value="(v) => patchCheckpoint(cp.id, '修改重试次数', { retries: Math.max(0, Math.min(3, Math.round(v))) })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>失败后跳转复习页（可选）</span></div>
          <SelectInput :model-value="cp.reviewPageId ?? ''" :options="[{ value: '', label: '不跳转' }, ...pageOptions]" @update:model-value="(v) => patchCheckpoint(cp.id, '修改检查点复习页', { reviewPageId: String(v) || undefined }, false)" />
        </div>
      </div>
    </div>
  </section>

  <!-- 节奏编排 -->
  <section class="insp-section">
    <div class="insp-section-title">节奏编排</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>环节</span></div>
          <TextInput :model-value="page.pacing?.phase ?? ''" placeholder="如 导入 / 新授 / 练习" :maxlength="12" @update:model-value="(v) => patchPacing('修改环节标签', { phase: v.slice(0, 12) })" />
        </div>
        <div class="field">
          <div class="field-label"><span>环节用时（分钟）</span></div>
          <NumberInput :model-value="page.pacing?.estMinutes ?? 0" :min="0" :max="240" :step="0.5" :precision="1" suffix="分" @update:model-value="(v) => patchPacing('修改环节用时', { estMinutes: Math.max(0, Math.min(240, Math.round(v * 10) / 10)) })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>本页主交互节点（可选）</span></div>
        <SelectInput :model-value="page.pacing?.primaryNodeId ?? ''" :options="[{ value: '', label: '未指定' }, ...nodeOptions]" @update:model-value="(v) => patchPacing('修改主交互节点', { primaryNodeId: String(v) || undefined }, false)" />
      </div>
    </div>
  </section>

  <!-- 渐进揭示 -->
  <section class="insp-section">
    <div class="insp-section-title">
      <span>渐进揭示</span>
      <ToggleInput :model-value="!!page.revealSequence" label="启用渐进揭示" @update:model-value="toggleReveal" />
    </div>
    <div v-if="page.revealSequence" class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>模式</span></div>
          <SelectInput :model-value="page.revealSequence.mode" :options="revealModeOptions" @update:model-value="(v) => patchReveal('修改揭示模式', { mode: v as NonNullable<Page['revealSequence']>['mode'] }, false)" />
        </div>
        <div class="field">
          <div class="field-label"><span>揭示特效</span></div>
          <SelectInput :model-value="page.revealSequence.effect ?? 'fade'" :options="effectOptions" @update:model-value="(v) => patchReveal('修改揭示特效', { effect: v as NonNullable<Page['revealSequence']>['effect'] }, false)" />
        </div>
      </div>
      <div class="toggle-row insp-row-space">
        <span>显示「已揭示 x / n」计数器</span>
        <ToggleInput :model-value="page.revealSequence.showCounter !== false" label="切换揭示计数器" @update:model-value="(v) => patchReveal('切换揭示计数器', { showCounter: v }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>揭示顺序（{{ page.revealSequence.nodeIds.length }} / 20）</span></div>
        <SelectInput :model-value="revealAddId" :options="[{ value: '', label: '选择要添加到序列的节点' }, ...nodeOptions]" @update:model-value="(v) => addRevealNode(String(v))" />
        <div class="reveal-list">
          <div v-for="(nodeId, index) in page.revealSequence.nodeIds" :key="`${nodeId}-${index}`" class="reveal-item">
            <span class="reveal-index">{{ index + 1 }}</span>
            <span class="reveal-name">{{ nodeLabel(nodeId) }}</span>
            <button type="button" :disabled="index === 0" title="上移" aria-label="上移揭示节点" @click="moveRevealNode(index, -1)"><UiIcon name="arrowUp" :size="11" /></button>
            <button type="button" :disabled="index === page.revealSequence.nodeIds.length - 1" title="下移" aria-label="下移揭示节点" @click="moveRevealNode(index, 1)"><UiIcon name="arrowDown" :size="11" /></button>
            <button type="button" class="is-danger" title="移除" aria-label="移除揭示节点" @click="removeRevealNode(index)"><UiIcon name="close" :size="11" /></button>
          </div>
          <div v-if="page.revealSequence.nodeIds.length === 0" class="field-hint">序列为空：请依次添加需要逐个揭示的节点（建议不超过 12 项）。</div>
        </div>
      </div>
      <div class="field-hint">播放时按空格 / → / Enter 或点击空白处推进下一个节点；文本输入框聚焦时不抢按键。</div>
    </div>
  </section>

  <!-- 分支情景 -->
  <section class="insp-section">
    <div class="insp-section-title">分支情景</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>情景角色</span></div>
        <SelectInput :model-value="page.scenario?.role ?? ''" :options="scenarioRoleOptions" @update:model-value="(v) => setScenarioRole(String(v))" />
      </div>
      <template v-if="page.scenario">
        <template v-if="page.scenario.role === 'ending'">
          <div class="field-grid insp-row-space">
            <div class="field">
              <div class="field-label"><span>结局标识</span></div>
              <TextInput :model-value="page.scenario.endingId ?? ''" placeholder="如 ending-best" :maxlength="32" @update:model-value="(v) => patchScenario('修改结局标识', { endingId: v.trim().slice(0, 32) })" />
            </div>
            <div class="field">
              <div class="field-label"><span>结局分级</span></div>
              <SelectInput :model-value="page.scenario.endingTier ?? ''" :options="endingTierOptions" @update:model-value="(v) => patchScenario('修改结局分级', { endingTier: (String(v) || undefined) as ScenarioConfig['endingTier'] }, false)" />
            </div>
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>结局标题</span></div>
            <TextInput :model-value="page.scenario.endingTitle ?? ''" placeholder="如 最佳结局：安全脱险" :maxlength="30" @update:model-value="(v) => patchScenario('修改结局标题', { endingTitle: v.slice(0, 30) })" />
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>「重走一遍」跳回首个决策页</span></div>
            <SelectInput :model-value="page.scenario.replayToPageId ?? ''" :options="[{ value: '', label: '不跳转' }, ...pageOptions]" @update:model-value="(v) => patchScenario('修改重走目标页', { replayToPageId: String(v) || undefined }, false)" />
          </div>
        </template>
        <div class="field-hint">进入情景页会记录路径与结局收集（scenario.path、scenario.unlocked 等只读变量）；重走只清路径与已收集结局的访问记录，结局收集总数保留。</div>
      </template>
      <div class="branch-map-toggle">
        <button type="button" class="insp-link-btn" :aria-expanded="branchMapOpen" @click="branchMapOpen = !branchMapOpen">{{ branchMapOpen ? '收起分支图体检' : '展开分支图体检' }}</button>
      </div>
      <!-- 分支图体检：SVG 跳转关系图 + 告警点击跳页 -->
      <BranchMap v-if="branchMapOpen" />
    </div>
  </section>

  <!-- 两轮投票 -->
  <section class="insp-section">
    <div class="insp-section-title">
      <span>两轮投票</span>
      <ToggleInput :model-value="!!page.voteRound" label="启用两轮投票" @update:model-value="toggleVoteRound" />
    </div>
    <div v-if="page.voteRound" class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>变量前缀</span></div>
          <TextInput :model-value="page.voteRound.varPrefix" placeholder="如 vote" :maxlength="20" @update:model-value="(v) => patchVoteRound('修改变量前缀', { varPrefix: v.replace(/[^\w\u4e00-\u9fa5]/g, '').slice(0, 20) })" />
        </div>
        <div class="field">
          <div class="field-label"><span>轮次</span></div>
          <SegInput
            :model-value="String(page.voteRound.round ?? 1)"
            :options="[
              { value: '1', label: '第一轮' },
              { value: '2', label: '第二轮' },
            ]"
            @update:model-value="(v) => patchVoteRound('修改投票轮次', { round: Number(v) === 2 ? 2 : 1 }, false)"
          />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>两轮间讨论倒计时（秒，0 = 不显示）</span></div>
        <NumberInput :model-value="page.voteRound.discussionSec ?? 0" :min="0" :max="600" :step="10" suffix="秒" @update:model-value="(v) => patchVoteRound('修改讨论倒计时', { discussionSec: Math.max(0, Math.min(600, Math.round(v))) })" />
      </div>
      <div class="field-hint">配合本页投票选择题使用：第一轮投完后进入讨论倒计时，第二轮读取第一轮票数做双系列对比；票数写入 poll_&lt;前缀&gt;_round&lt;轮次&gt;_&lt;选项ID&gt;，并写 vote_round1 / vote_round2 / pollRate / voteChanged。</div>
    </div>
  </section>

  <!-- 玩法结果槽位 -->
  <section class="insp-section">
    <div class="insp-section-title">
      <span>玩法结果槽位（{{ page.outcomeSlots?.length ?? 0 }} / 12）</span>
      <button type="button" class="insp-link-btn" :disabled="(page.outcomeSlots?.length ?? 0) >= 12" @click="addOutcomeSlot">+ 添加槽位</button>
    </div>
    <div class="insp-section-body">
      <div v-if="!page.outcomeSlots || page.outcomeSlots.length === 0" class="field-hint">槽位声明本页手搓玩法（打地鼠命中、翻牌、探索发现等）的结果名与错题回顾信息；配合动作「上报玩法结果」使用。</div>
      <div v-for="(slot, slotIndex) in page.outcomeSlots ?? []" :key="slot.id" class="choreo-card">
        <div class="choreo-card-head">
          <span class="choreo-card-index">槽位 {{ slotIndex + 1 }}</span>
          <button type="button" class="choreo-remove" title="删除槽位" aria-label="删除槽位" @click="removeOutcomeSlot(slot.id)">
            <UiIcon name="close" :size="12" />
          </button>
        </div>
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>槽位 ID</span></div>
            <TextInput :model-value="slot.id" placeholder="如 whack-all" :maxlength="32" @update:model-value="(v) => patchOutcomeSlot(slot.id, '修改槽位 ID', { id: v.trim().replace(/\s+/g, '-').slice(0, 32) })" />
          </div>
          <div class="field">
            <div class="field-label"><span>标题</span></div>
            <TextInput :model-value="slot.title" placeholder="如 找到全部地鼠" :maxlength="30" @update:model-value="(v) => patchOutcomeSlot(slot.id, '修改槽位标题', { title: v.slice(0, 30) })" />
          </div>
        </div>
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>达标次数</span></div>
            <NumberInput :model-value="slot.targetCount ?? 1" :min="1" :max="50" :step="1" suffix="次" @update:model-value="(v) => patchOutcomeSlot(slot.id, '修改达标次数', { targetCount: Math.max(1, Math.min(50, Math.round(v))) })" />
          </div>
          <div class="field">
            <div class="field-label"><span>分值权重</span></div>
            <NumberInput :model-value="slot.scoreWeight ?? 1" :min="0.25" :max="3" :step="0.25" :precision="2" suffix="倍" @update:model-value="(v) => patchOutcomeSlot(slot.id, '修改槽位权重', { scoreWeight: Math.max(0.25, Math.min(3, v)) })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>参考答案（错题回顾用）</span></div>
          <TextInput :model-value="slot.answer ?? ''" placeholder="可选" :maxlength="80" @update:model-value="(v) => patchOutcomeSlot(slot.id, '修改槽位答案', { answer: v.slice(0, 80) })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>解析（错题回顾用）</span></div>
          <TextInput :model-value="slot.explanation ?? ''" multiline placeholder="可选" :maxlength="160" @update:model-value="(v) => patchOutcomeSlot(slot.id, '修改槽位解析', { explanation: v.slice(0, 160) })" />
        </div>
        <div class="toggle-row">
          <span>必做槽位（计入完成度与门禁）</span>
          <ToggleInput :model-value="slot.required === true" label="切换必做槽位" @update:model-value="(v) => patchOutcomeSlot(slot.id, '切换必做槽位', { required: v }, false)" />
        </div>
        <div class="field-hint">缺省 required:false：只计入玩法分与连击，不进入正确率分母。</div>
      </div>
    </div>
  </section>

  <!-- 段末小结 -->
  <section class="insp-section">
    <div class="insp-section-title">
      <span>段末小结</span>
      <ToggleInput :model-value="!!page.section" label="启用段末小结" @update:model-value="toggleSection" />
    </div>
    <div v-if="page.section" class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>分组 ID</span></div>
          <TextInput :model-value="page.section.id" placeholder="如 section-1" :maxlength="32" @update:model-value="(v) => patchSection('修改小结分组 ID', { id: v.trim().replace(/\s+/g, '-').slice(0, 32) })" />
        </div>
        <div class="field">
          <div class="field-label"><span>标题</span></div>
          <TextInput :model-value="page.section.title" placeholder="如 第一段小结" :maxlength="30" @update:model-value="(v) => patchSection('修改小结标题', { title: v.slice(0, 30) })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>本段要点（每行一条，最多 6 条，每条 ≤60 字）</span></div>
        <TextInput :model-value="(page.section.points ?? []).join('\n')" multiline placeholder="要点 1&#10;要点 2" :maxlength="400" @update:model-value="setSectionPoints" />
      </div>
      <div class="toggle-row insp-row-space">
        <span>离开本页前自动弹出段末小结</span>
        <ToggleInput :model-value="page.section.summary === true" label="切换自动弹出小结" @update:model-value="(v) => patchSection('切换自动弹出小结', { summary: v }, false)" />
      </div>
      <div class="field-hint">同一分组 ID 的页面归为一段；小结会统计该段正确率、错题与要点，可由动作「打开段末小结」手动触发。</div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.choreo-chip {
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  font-size: 10px;
  font-style: normal;
  display: inline-flex;
  align-items: center;
}
.branch-map-toggle {
  margin-top: 6px;
  text-align: right;
}
.choreo-card {
  margin-top: 8px;
  padding: 9px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
}
.choreo-card-head {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}
.choreo-card-index {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}
.choreo-card-id {
  margin-left: 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--muted);
}
.choreo-remove {
  width: 22px;
  height: 22px;
  margin-left: auto;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.choreo-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.choreo-check-list {
  max-height: 132px;
  overflow-y: auto;
  padding: 6px 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
}
.choreo-check-item {
  display: flex;
  align-items: center;
  min-height: 24px;
  font-size: 11.5px;
  color: var(--text-2);
  cursor: pointer;
}
.choreo-check-item input {
  margin: 0 6px 0 0;
  accent-color: var(--pine);
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-2);
}
.reveal-list {
  margin-top: 6px;
}
.reveal-item {
  display: flex;
  align-items: center;
  min-height: 28px;
  margin-bottom: 4px;
  padding: 3px 4px 3px 6px;
  border: 1px solid var(--line-soft);
  border-radius: 7px;
  background: var(--paper);
}
.reveal-index {
  width: 18px;
  height: 18px;
  flex: none;
  margin-right: 6px;
  border-radius: 50%;
  background: var(--pine);
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.reveal-name {
  flex: 1;
  min-width: 0;
  font-size: 11.5px;
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.reveal-item button {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.reveal-item button:hover:not(:disabled) {
  background: var(--paper-3);
  color: var(--text);
}
.reveal-item button.is-danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.reveal-item button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
