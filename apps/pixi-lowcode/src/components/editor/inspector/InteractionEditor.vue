<script setup lang="ts">
/**
 * 交互编辑器：为节点或页面配置事件（点击、悬停、进入页面、按键等）与按顺序执行的动作列表，
 * 支持跳转页面、播放/停止动画、显隐节点、读写变量、音频、链接与全屏等动作及变量条件判断。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import { NODE_TYPE_LABELS } from '@/shared/defaults';
import { flattenNodes } from '@/shared/animation';
import type {
  Action,
  Condition,
  Interaction,
  InteractionEvent,
  Page,
  SceneNode,
  ShowEffect,
} from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import ActionListEditor from './ActionListEditor.vue';

/** 动作列表组件提交的更新载荷：新动作数组、撤销标签与合并策略 */
interface ActionListUpdate {
  actions: Action[];
  label: string;
  coalesce: boolean;
}

const props = defineProps<{ target: SceneNode | Page; kind: 'node' | 'page' }>();
const store = useEditorStore();

/** 当前页全部节点（含分组子节点）供动作目标选择 */
const nodeOptions = computed(() => {
  const page = store.currentPage;
  if (!page) return [];
  return flattenNodes(page.nodes).map((node) => ({
    value: node.id,
    label: `${node.name}（${NODE_TYPE_LABELS[node.type]}）`,
  }));
});

const variableOptions = computed(() => (store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })));

const audioOptions = computed(() => {
  const audio = (store.project?.assets ?? []).filter((asset) => asset.kind === 'audio');
  return [{ value: '', label: audio.length > 0 ? '选择音频素材' : '暂无音频，请先在「素材」上传' }, ...audio.map((asset) => ({ value: asset.id, label: asset.name }))];
});

const eventOptions = computed(() =>
  props.kind === 'page'
    ? [
        { value: 'pageEnter', label: '进入页面时' },
        { value: 'pageLeave', label: '离开页面时' },
        { value: 'backgroundClick', label: '点击页面空白处' },
        { value: 'keyDown', label: '按下按键时' },
        { value: 'variableChange', label: '变量变化时' },
      ]
    : [
        { value: 'click', label: '点击' },
        { value: 'doubleClick', label: '双击' },
        { value: 'hoverEnter', label: '悬停进入' },
        { value: 'hoverLeave', label: '悬停离开' },
        { value: 'pressDown', label: '按下' },
        { value: 'pressUp', label: '松开' },
      ],
);

const eventHint: Record<string, string> = {
  pageEnter: '页面每次进入时执行（包括重新播放该页）。',
  pageLeave: '离开当前页面时执行，适合清理变量或停止音频。',
  backgroundClick: '演示中点击页面空白区域时执行。',
  keyDown: '演示过程中按下指定按键时执行；留空表示任意按键。',
  variableChange: '页面变量值真正发生变化时执行一次（同一动作链批量写入只触发一次）；可指定监听变量，留空监听全部可写变量。',
  click: '演示或预览中点击该节点时执行。',
  doubleClick: '快速双击该节点时执行。',
  hoverEnter: '鼠标移入节点时执行（触摸屏无悬停）。',
  hoverLeave: '鼠标移出节点时执行。',
  pressDown: '鼠标/手指按下节点时执行。',
  pressUp: '鼠标/手指松开节点时执行。',
};

const operatorOptions = [
  { value: 'eq', label: '等于' },
  { value: 'neq', label: '不等于' },
  { value: 'gt', label: '大于' },
  { value: 'lt', label: '小于' },
  { value: 'gte', label: '大于等于' },
  { value: 'lte', label: '小于等于' },
  { value: 'truthy', label: '为真' },
  { value: 'falsy', label: '为假' },
];

/** 列表读写：节点走 updateNode，页面走 updateCurrentPage */
function apply(label: string, fn: (list: Interaction[]) => void, coalesce = true): void {
  if (props.kind === 'node') {
    store.updateNode(props.target.id, label, (n) => fn(n.interactions), { coalesce });
  } else {
    store.updateCurrentPage(label, (p) => fn(p.interactions), { coalesce });
  }
}

const interactions = computed<Interaction[]>(() => (props.target.interactions ?? []) as Interaction[]);

/** 生成指定类型的默认动作，尽量沿用现有动作的通用设置 */
function makeAction(type: Action['type'], id: string, basedOn?: Action): Action {
  const firstNode = nodeOptions.value[0]?.value ?? '';
  const base = basedOn as unknown as Record<string, unknown> | undefined;
  switch (type) {
    case 'gotoPage':
      return { id, type, mode: (base?.mode as 'next' | 'prev' | 'first' | 'last' | 'page') ?? 'next', pageId: (base?.pageId as string) ?? '' };
    case 'playAnimation':
      return { id, type, nodeId: (base?.nodeId as string) || firstNode, clipId: '' };
    case 'stopAnimation':
      return { id, type, nodeId: (base?.nodeId as string) || firstNode, clipId: '', reset: true };
    case 'show':
    case 'hide':
    case 'toggle':
      return { id, type, nodeId: (base?.nodeId as string) || firstNode, effect: (base?.effect as ShowEffect) ?? 'fade' };
    case 'setVariable':
      return { id, type, name: (base?.name as string) || variableOptions.value[0]?.value || '', op: 'set', value: (base?.value as string) ?? '' };
    case 'playAudio':
      return { id, type, assetId: audioOptions.value.find((item) => item.value)?.value ?? '', loop: false };
    case 'stopAudio':
      return { id, type };
    case 'openUrl':
      return { id, type, url: '', newWindow: true };
    case 'fullscreen':
      return { id, type, exit: false };
    case 'restart':
      return { id, type };
    case 'resetPage':
      return { id, type };
    case 'wait':
      return { id, type, duration: 500 };
    case 'branch':
      return { id, type, condition: { variable: '', operator: 'truthy', value: '' }, then: [], else: [] };
    case 'reportOutcome':
      return { id, type, nodeId: firstNode, slotId: '', label: '', result: 'correct', source: 'game', scoreWeight: 1 };
    case 'resetScenario':
      return { id, type };
    case 'setState':
      return { id, type, nodeId: firstNode, state: 'done' };
    case 'showSummary':
      return { id, type };
    default:
      return { id, type: 'gotoPage', mode: 'next' };
  }
}

function addInteraction(): void {
  const interaction: Interaction = {
    id: createId('i'),
    event: props.kind === 'page' ? 'pageEnter' : 'click',
    actions: [makeAction('gotoPage', createId('ac'))],
    condition: null,
    enabled: true,
  };
  apply('添加交互', (list) => {
    list.push(interaction);
  }, false);
}

function removeInteraction(id: string): void {
  apply('删除交互', (list) => {
    const index = list.findIndex((item) => item.id === id);
    if (index >= 0) list.splice(index, 1);
  }, false);
}

function patchInteraction(id: string, label: string, fn: (interaction: Interaction) => void, coalesce = true): void {
  apply(label, (list) => {
    const item = list.find((entry) => entry.id === id);
    if (item) fn(item);
  }, coalesce);
}

function setEvent(id: string, event: InteractionEvent): void {
  patchInteraction(id, '修改交互事件', (item) => {
    item.event = event;
    if (event === 'keyDown') {
      if (item.key === undefined) item.key = '';
    } else {
      delete item.key;
    }
    // 变量监听仅在 variableChange 事件下保留 watch 字段
    if (event === 'variableChange') {
      if (item.watch === undefined) item.watch = '';
    } else {
      delete item.watch;
    }
  }, false);
}

/** 条件开关：开启时初始化默认条件 */
function toggleCondition(id: string, enabled: boolean): void {
  patchInteraction(id, '切换触发条件', (item) => {
    if (enabled) {
      item.condition = { variable: variableOptions.value[0]?.value ?? '', operator: 'eq', value: '' };
    } else {
      item.condition = null;
    }
  }, false);
}

function patchCondition(id: string, label: string, patch: Partial<Condition>, coalesce = true): void {
  patchInteraction(id, label, (item) => {
    if (item.condition) Object.assign(item.condition, patch);
  }, coalesce);
}

/** 接收动作列表组件提交的新动作数组，沿用交互 patch 机制写入并记录撤销历史 */
function updateActions(interactionId: string, payload: ActionListUpdate): void {
  patchInteraction(interactionId, payload.label, (item) => {
    item.actions = payload.actions;
  }, payload.coalesce);
}

/** 动作摘要，显示在折叠状态下也可浏览；表达式条件优先展示 */
function conditionSummary(item: Interaction): string {
  const cond = item.condition;
  if (!cond) return '';
  const expr = (cond.expression ?? '').trim();
  if (expr) return `表达式 ${expr}`;
  if (!cond.variable) return '';
  const op = operatorOptions.find((option) => option.value === cond.operator)?.label ?? cond.operator;
  if (cond.operator === 'truthy' || cond.operator === 'falsy') return `${cond.variable} ${op}`;
  return `${cond.variable} ${op} ${cond.value || '（空）'}`;
}

/** 表达式条件即时校验：空串不报错，返回中文错误说明或 null */
function conditionExprError(cond: Condition): string | null {
  const text = (cond.expression ?? '').trim();
  if (!text) return null;
  if (text.length > 240) return '表达式不能超过 240 字';
  if (/[;{}]|=>/.test(text)) return '表达式不支持语句、分号或箭头函数';
  if ((text.match(/\(/g) ?? []).length !== (text.match(/\)/g) ?? []).length) return '括号未成对闭合';
  if ((text.match(/"/g) ?? []).length % 2 !== 0) return '引号未成对闭合';
  return null;
}

/** 切换「否则动作」：开启时初始化空动作列表，关闭时移除 */
function toggleElseActions(id: string, enabled: boolean): void {
  patchInteraction(id, '切换否则动作', (item) => {
    if (enabled) item.elseActions = [];
    else delete item.elseActions;
  }, false);
}

/** 接收「否则动作」列表提交的更新 */
function updateElseActions(interactionId: string, payload: ActionListUpdate): void {
  patchInteraction(interactionId, payload.label, (item) => {
    item.elseActions = payload.actions;
  }, payload.coalesce);
}

const accentColor = computed(() => (props.kind === 'page' ? '#1d5c54' : '#b97b0a'));
</script>

<template>
  <div class="interaction-editor">
    <div class="ie-top">
      <div class="ie-top-text">
        <strong>{{ props.kind === 'page' ? '页面交互' : '节点交互' }}</strong>
        <span>{{ props.kind === 'page' ? '进入页面、按键或点击空白处时触发动作' : '点击、悬停或按下节点时触发动作' }}</span>
      </div>
      <button type="button" class="btn btn-sm btn-dark" @click="addInteraction">
        <UiIcon name="plus" :size="14" />
        <span>添加交互</span>
      </button>
    </div>

    <div v-if="interactions.length === 0" class="ie-empty">
      <UiIcon name="zap" :size="20" />
      <span>还没有交互。添加后可以让按钮跳转页面、让内容随点击显隐，或用变量控制不同分支。</span>
    </div>

    <div v-for="item in interactions" :key="item.id" class="ie-card" :class="{ 'is-disabled': !item.enabled }">
      <div class="ie-card-head">
        <span class="ie-dot" :style="{ background: accentColor }"></span>
        <div class="ie-event-select">
          <SelectInput :model-value="item.event" :options="eventOptions" @update:model-value="(v) => setEvent(item.id, v as InteractionEvent)" />
        </div>
        <ToggleInput :model-value="item.enabled" label="启用或停用交互" @update:model-value="(v) => patchInteraction(item.id, '切换交互启用', (it) => { it.enabled = v; }, false)" />
        <button type="button" class="ie-icon-btn is-danger" title="删除交互" aria-label="删除交互" @click="removeInteraction(item.id)">
          <UiIcon name="trash" :size="14" />
        </button>
      </div>

      <div class="ie-hint">{{ eventHint[item.event] }}</div>

      <div v-if="item.event === 'keyDown'" class="field ie-row-space">
        <div class="field-label"><span>指定按键</span></div>
        <TextInput :model-value="item.key ?? ''" placeholder="如 a、Enter、Space，留空表示任意键" :maxlength="20" @update:model-value="(v) => patchInteraction(item.id, '修改触发按键', (it) => { it.key = v; })" />
      </div>
      <div v-if="item.event === 'variableChange'" class="field ie-row-space">
        <div class="field-label"><span>监听变量</span></div>
        <SelectInput :model-value="item.watch ?? ''" :options="[{ value: '', label: '全部可写变量' }, ...variableOptions]" @update:model-value="(v) => patchInteraction(item.id, '修改变量监听目标', (it) => { it.watch = String(v); }, false)" />
        <div class="field-hint">只读变量（game. / explore. / scenario. / state. / visited.）变化不触发监听；同一次动作链的连续写入合并为一次触发。</div>
      </div>

      <!-- 条件 -->
      <div class="ie-cond-head">
        <span>触发条件</span>
        <ToggleInput :model-value="!!item.condition" label="切换触发条件" @update:model-value="(v) => toggleCondition(item.id, v)" />
      </div>
      <div v-if="item.condition" class="ie-cond">
        <TextInput
          :model-value="item.condition.expression ?? ''"
          placeholder="表达式条件（可选，填了优先于变量比较），如 score >= 2 && likes > 0"
          :maxlength="240"
          @update:model-value="(v) => patchCondition(item.id, '修改条件表达式', { expression: v.slice(0, 240) })"
        />
        <div v-if="conditionExprError(item.condition)" class="ie-cond-error">{{ conditionExprError(item.condition) }}</div>
        <div class="ie-cond-divider">或按变量比较</div>
        <SelectInput :model-value="item.condition.variable" :options="variableOptions" placeholder="选择变量（需先在项目设置中添加）" @update:model-value="(v) => patchCondition(item.id, '修改变量条件', { variable: String(v) }, false)" />
        <div class="ie-cond-row">
          <SelectInput :model-value="item.condition.operator" :options="operatorOptions" @update:model-value="(v) => patchCondition(item.id, '修改条件运算符', { operator: v as Condition['operator'] }, false)" />
          <TextInput
            v-if="item.condition.operator !== 'truthy' && item.condition.operator !== 'falsy'"
            :model-value="item.condition.value"
            placeholder="比较值"
            :maxlength="30"
            @update:model-value="(v) => patchCondition(item.id, '修改比较值', { value: v })"
          />
        </div>
        <div class="ie-cond-summary">当 {{ conditionSummary(item) }} 时执行下方动作</div>
      </div>

      <!-- 动作列表 -->
      <div class="ie-actions-title">动作（按顺序执行）</div>
      <ActionListEditor
        :actions="item.actions"
        :depth="0"
        add-mode="quick"
        @update:actions="(payload) => updateActions(item.id, payload)"
      />

      <!-- 否则动作：触发条件不成立时执行 -->
      <div class="ie-cond-head">
        <span>否则动作（条件不成立时执行）</span>
        <ToggleInput :model-value="!!item.elseActions" label="切换否则动作" @update:model-value="(v) => toggleElseActions(item.id, v)" />
      </div>
      <ActionListEditor
        v-if="item.elseActions"
        :actions="item.elseActions"
        :depth="1"
        add-mode="picker"
        @update:actions="(payload) => updateElseActions(item.id, payload)"
      />
    </div>
  </div>
</template>

<style scoped>
.interaction-editor {
  padding: 0 0 14px;
}
.ie-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 10px;
  border-bottom: 1px solid var(--line-soft);
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 3;
}
.ie-top-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-right: 8px;
}
.ie-top-text strong {
  font-size: 13.5px;
  color: var(--text);
}
.ie-top-text span {
  margin-top: 1px;
  font-size: 11px;
  color: var(--muted);
}
.ie-empty {
  margin: 14px;
  padding: 18px 14px;
  border: 1px dashed #c3d3cc;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}
.ie-empty .ui-icon {
  color: var(--gold);
  margin-bottom: 6px;
}
.ie-card {
  margin: 10px 10px 0;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: #fff;
}
.ie-card.is-disabled {
  opacity: 0.6;
}
.ie-card-head {
  display: flex;
  align-items: center;
}
.ie-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
  margin-right: 6px;
}
.ie-event-select {
  flex: 1;
  min-width: 0;
  margin-right: 8px;
}
.ie-icon-btn {
  width: 26px;
  height: 26px;
  flex: none;
  margin-left: 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.ie-icon-btn.is-danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.ie-hint {
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--muted);
}
.ie-row-space {
  margin-top: 8px;
}
.ie-cond-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed var(--line);
  font-size: 12px;
  color: var(--text-2);
}
.ie-cond {
  margin-top: 7px;
  padding: 8px;
  border-radius: 8px;
  background: var(--paper);
}
.ie-cond-row {
  display: flex;
  margin-top: 6px;
}
.ie-cond-row > :first-child {
  width: 108px;
  flex: none;
  margin-right: 6px;
}
.ie-cond-row > :last-child {
  flex: 1;
  min-width: 0;
}
.ie-cond-summary {
  margin-top: 6px;
  font-size: 11px;
  color: var(--pine-3);
  font-weight: 500;
}
.ie-cond-error {
  margin-top: 4px;
  font-size: 11px;
  color: var(--danger);
}
.ie-cond-divider {
  margin: 6px 0 5px;
  padding-top: 5px;
  border-top: 1px dashed var(--line);
  font-size: 10.5px;
  color: var(--muted);
}
.ie-actions-title {
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed var(--line);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--muted);
}
</style>
