<script setup lang="ts">
/**
 * 动作列表编辑器：渲染一组按顺序执行的交互动作，并支持条件分支（branch）内嵌递归动作列表。
 * 所有编辑通过不可变替换生成新数组，再通过 update:actions 事件连同撤销标签向上提交，
 * 由交互编辑器统一写入节点或页面的交互动作，保证响应式更新与撤销历史正确。
 */
import { computed, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import { NODE_TYPE_LABELS } from '@/shared/defaults';
import { flattenNodes } from '@/shared/animation';
import type { Action, Condition, ShowEffect } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

defineOptions({ name: 'ActionListEditor' });

/** 动作列表更新载荷：新动作数组、撤销标签以及是否合并连续输入 */
interface ActionListUpdate {
  actions: Action[];
  label: string;
  coalesce: boolean;
}

const props = withDefaults(
  defineProps<{
    actions: Action[];
    depth: number;
    /** 添加按钮模式：quick 沿用顶层「+ 添加动作」；picker 在分支内提供动作类型下拉 */
    addMode?: 'quick' | 'picker';
  }>(),
  { addMode: 'quick' },
);

const emit = defineEmits<{
  (e: 'update:actions', payload: ActionListUpdate): void;
}>();

/** 每层动作列表最多允许的动作数量，与校验规则保持一致 */
const MAX_ACTIONS_PER_LEVEL = 30;
/** 动作列表最大嵌套深度：顶层为第 0 层，到达第 4 层后不再允许继续添加条件分支 */
const MAX_BRANCH_DEPTH = 4;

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

/** 项目变量列表供条件判断与设置变量选择 */
const variableOptions = computed(() => (store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })));

/** 音频素材列表供播放音频动作选择 */
const audioOptions = computed(() => {
  const audio = (store.project?.assets ?? []).filter((asset) => asset.kind === 'audio');
  return [{ value: '', label: audio.length > 0 ? '选择音频素材' : '暂无音频，请先在「素材」上传' }, ...audio.map((asset) => ({ value: asset.id, label: asset.name }))];
});

/** 项目页面列表供跳转页面动作选择 */
const pageOptions = computed(() => (store.project?.pages ?? []).map((page, index) => ({ value: page.id, label: `${index + 1}. ${page.name}` })));

/** 全部动作类型选项；新增的等待延时与条件分支置于末尾 */
const actionTypeOptions = [
  { value: 'gotoPage', label: '跳转页面' },
  { value: 'show', label: '显示节点' },
  { value: 'hide', label: '隐藏节点' },
  { value: 'toggle', label: '切换节点显隐' },
  { value: 'playAnimation', label: '播放动画' },
  { value: 'stopAnimation', label: '停止动画' },
  { value: 'setVariable', label: '设置变量' },
  { value: 'playAudio', label: '播放音频' },
  { value: 'stopAudio', label: '停止全部音频' },
  { value: 'openUrl', label: '打开链接' },
  { value: 'fullscreen', label: '全屏控制' },
  { value: 'restart', label: '重新开始演示' },
  { value: 'resetPage', label: '重置当前页' },
  { value: 'wait', label: '等待延时' },
  { value: 'branch', label: '条件分支' },
  { value: 'reportOutcome', label: '上报玩法结果' },
  { value: 'resetScenario', label: '重置分支情景' },
  { value: 'setState', label: '设置对象状态' },
  { value: 'showSummary', label: '打开段末小结' },
];

const pageModeOptions = [
  { value: 'next', label: '下一页' },
  { value: 'prev', label: '上一页' },
  { value: 'first', label: '第一页' },
  { value: 'last', label: '最后一页' },
  { value: 'page', label: '指定页面' },
];

const effectOptions: { value: ShowEffect; label: string }[] = [
  { value: 'fade', label: '淡入淡出' },
  { value: 'rise', label: '上浮' },
  { value: 'drop', label: '下落' },
  { value: 'slideLeft', label: '左侧滑入' },
  { value: 'slideRight', label: '右侧滑入' },
  { value: 'zoom', label: '缩放' },
  { value: 'pop', label: '弹性弹出' },
  { value: 'none', label: '直接切换' },
];

const varOpOptions = [
  { value: 'set', label: '设为' },
  { value: 'add', label: '叠加数值' },
  { value: 'toggle', label: '布尔取反' },
  { value: 'eval', label: '表达式求值' },
];

/** 玩法结果上报的来源选项 */
const outcomeSourceOptions = [
  { value: 'game', label: '小游戏' },
  { value: 'exploration', label: '探索发现' },
  { value: 'question', label: '题目' },
];

/** 玩法结果上报的结果选项 */
const outcomeResultOptions = [
  { value: 'correct', label: '正确 / 完成' },
  { value: 'wrong', label: '错误' },
  { value: 'reveal', label: '揭示答案' },
];

/** 当前页已声明的玩法结果槽位（供 reportOutcome 选择） */
const outcomeSlotOptions = computed(() => {
  const slots = store.currentPage?.outcomeSlots ?? [];
  return [{ value: '', label: slots.length > 0 ? '不指定槽位（按节点/标签去重）' : '本页尚未声明结果槽位' }, ...slots.map((slot) => ({ value: slot.id, label: `${slot.title}（${slot.id}）` }))];
});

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

/** 当前动作列表是否已达到每层 30 个动作的上限 */
const atLimit = computed(() => props.actions.length >= MAX_ACTIONS_PER_LEVEL);

/** 当前层级是否已到达最大分支嵌套深度 */
const branchDisabled = computed(() => props.depth >= MAX_BRANCH_DEPTH);

/** 当前层级可选的动作类型；达到最大嵌套深度后移除条件分支 */
const selectableTypeOptions = computed(() =>
  branchDisabled.value ? actionTypeOptions.filter((option) => option.value !== 'branch') : actionTypeOptions,
);

/** 分支内添加动作时选中的动作类型，默认快捷添加跳转页面 */
const addType = ref<Action['type']>('gotoPage');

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

/** 不可变提交新的动作数组，并附带撤销标签与合并策略 */
function emitUpdate(actions: Action[], label: string, coalesce: boolean): void {
  emit('update:actions', { actions, label, coalesce });
}

/** 按动作 ID 不可变替换单个动作，未命中时不触发提交 */
function patchAction(actionId: string, label: string, updater: (action: Action) => Action, coalesce = true): void {
  let changed = false;
  const next = props.actions.map((action) => {
    if (action.id !== actionId) return action;
    changed = true;
    return updater(action);
  });
  if (changed) emitUpdate(next, label, coalesce);
}

/** 由模板快捷添加动作：顶层添加跳转页面，分支内按下拉选择的类型添加 */
function addAction(type: Action['type']): void {
  if (atLimit.value) return;
  if (type === 'branch' && branchDisabled.value) return;
  emitUpdate([...props.actions, makeAction(type, createId('ac'))], '添加动作', false);
}

/** 顶层「+ 添加动作」按钮：沿用原有行为，默认添加跳转页面动作 */
function addQuickAction(): void {
  addAction('gotoPage');
}

/** 分支内添加按钮：使用下拉选择的动作类型创建动作 */
function addSelectedAction(): void {
  addAction(addType.value);
}

/** 更新分支内待添加动作的类型下拉值 */
function setAddType(value: string | number): void {
  addType.value = value as Action['type'];
}

/** 删除指定动作并重新生成列表 */
function removeAction(actionId: string): void {
  emitUpdate(props.actions.filter((action) => action.id !== actionId), '删除动作', false);
}

/** 上移或下移指定动作，调整同层执行顺序 */
function moveAction(index: number, direction: -1 | 1): void {
  const target = index + direction;
  if (target < 0 || target >= props.actions.length) return;
  const next = [...props.actions];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  emitUpdate(next, '调整动作顺序', false);
}

/** 切换动作类型：保留 ID 并用新类型默认字段替换旧动作 */
function changeActionType(actionId: string, type: Action['type']): void {
  patchAction(actionId, '修改动作类型', (action) => makeAction(type, actionId, action), false);
}

/** 修改条件分支的 condition 字段 */
function patchBranchCondition(actionId: string, label: string, patch: Partial<Condition>, coalesce = true): void {
  patchAction(actionId, label, (action) => {
    if (action.type !== 'branch') return action;
    return { ...action, condition: { ...action.condition, ...patch } };
  }, coalesce);
}

/** 接收嵌套动作列表提交的更新，不可变替换分支的 then 或 else 子动作列表 */
function applyBranchList(actionId: string, key: 'then' | 'else', payload: ActionListUpdate): void {
  patchAction(actionId, '修改分支动作', (action) => {
    if (action.type !== 'branch') return action;
    return key === 'then'
      ? { ...action, then: payload.actions }
      : { ...action, else: payload.actions };
  }, payload.coalesce);
}

/** 某节点可供选择的动画片段列表 */
function clipOptionsFor(nodeId: string): { value: string; label: string }[] {
  const node = store.currentPage ? flattenNodes(store.currentPage.nodes).find((item) => item.id === nodeId) : null;
  const options = [{ value: '', label: '全部手动/触发片段' }];
  if (!node) return options;
  for (const clip of node.animations) options.push({ value: clip.id, label: `${clip.name}（${Math.round(clip.duration)}ms）` });
  return options;
}

/** 生成条件摘要文本，用于分支条件与交互触发条件的可读展示 */
function conditionSummary(cond: Condition): string {
  const op = operatorOptions.find((option) => option.value === cond.operator)?.label ?? cond.operator;
  if (cond.operator === 'truthy' || cond.operator === 'falsy') return `${cond.variable} ${op}`;
  return `${cond.variable} ${op} ${cond.value || '（空）'}`;
}

/** 分支条件说明：优先解释表达式条件，其次按变量比较展示判断语义 */
function branchConditionHint(cond: Condition): string {
  const expr = (cond.expression ?? '').trim();
  if (expr) return `当表达式「${expr}」为真时执行「满足条件时执行」，否则执行「否则执行」`;
  if (!cond.variable) return '未选择变量：请选择变量后再配置分支条件';
  return `当 ${conditionSummary(cond)} 时执行「满足条件时执行」，否则执行「否则执行」`;
}

/** 表达式条件的即时语法校验结果：空串视为未启用，返回 null 不显示错误 */
function expressionError(expr: string | undefined): string | null {
  const text = (expr ?? '').trim();
  if (!text) return null;
  if (text.length > 240) return '表达式不能超过 240 字';
  if (/[;{}]|=>/.test(text)) return '表达式不支持语句、分号或箭头函数';
  const open = (text.match(/\(/g) ?? []).length;
  const close = (text.match(/\)/g) ?? []).length;
  if (open !== close) return '括号未成对闭合';
  const quote = (text.match(/"/g) ?? []).length;
  if (quote % 2 !== 0) return '引号未成对闭合';
  return null;
}
</script>

<template>
  <div class="action-list-editor">
    <!-- 动作卡片列表：每张卡片包含类型切换、顺序调整、删除与类型专属编辑区 -->
    <div v-for="(action, actionIndex) in props.actions" :key="action.id" class="ie-action">
      <div class="ie-action-head">
        <span class="ie-action-index">{{ actionIndex + 1 }}</span>
        <div class="ie-action-type">
          <SelectInput :model-value="action.type" :options="selectableTypeOptions" @update:model-value="(v) => changeActionType(action.id, v as Action['type'])" />
        </div>
        <span class="ie-action-ops">
          <button type="button" :disabled="actionIndex === 0" title="上移" aria-label="上移动作" @click="moveAction(actionIndex, -1)">
            <UiIcon name="arrowUp" :size="12" />
          </button>
          <button type="button" :disabled="actionIndex === props.actions.length - 1" title="下移" aria-label="下移动作" @click="moveAction(actionIndex, 1)">
            <UiIcon name="arrowDown" :size="12" />
          </button>
          <button type="button" class="is-danger" title="删除动作" aria-label="删除动作" @click="removeAction(action.id)">
            <UiIcon name="close" :size="12" />
          </button>
        </span>
      </div>

      <!-- 跳转页面 -->
      <template v-if="action.type === 'gotoPage'">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>跳转方式</span></div>
            <SelectInput :model-value="action.mode" :options="pageModeOptions" @update:model-value="(v) => patchAction(action.id, '修改跳转方式', (a) => (a.type === 'gotoPage' ? { ...a, mode: v as 'next' | 'prev' | 'first' | 'last' | 'page' } : a), false)" />
          </div>
          <div v-if="action.mode === 'page'" class="field">
            <div class="field-label"><span>目标页面</span></div>
            <SelectInput :model-value="action.pageId ?? ''" :options="pageOptions" placeholder="选择页面" @update:model-value="(v) => patchAction(action.id, '选择目标页面', (a) => (a.type === 'gotoPage' ? { ...a, pageId: String(v) } : a), false)" />
          </div>
        </div>
      </template>

      <!-- 显示 / 隐藏 / 切换 -->
      <template v-else-if="action.type === 'show' || action.type === 'hide' || action.type === 'toggle'">
        <div class="field">
          <div class="field-label"><span>目标节点</span></div>
          <SelectInput :model-value="action.nodeId" :options="nodeOptions" placeholder="选择节点" @update:model-value="(v) => patchAction(action.id, '选择目标节点', (a) => (a.type === 'show' || a.type === 'hide' || a.type === 'toggle' ? { ...a, nodeId: String(v) } : a), false)" />
        </div>
        <div class="field ie-row-space">
          <div class="field-label"><span>过渡效果</span></div>
          <SelectInput :model-value="action.effect" :options="effectOptions" @update:model-value="(v) => patchAction(action.id, '修改过渡效果', (a) => (a.type === 'show' || a.type === 'hide' || a.type === 'toggle' ? { ...a, effect: v as ShowEffect } : a), false)" />
        </div>
      </template>

      <!-- 播放动画 -->
      <template v-else-if="action.type === 'playAnimation'">
        <div class="field">
          <div class="field-label"><span>目标节点</span></div>
          <SelectInput :model-value="action.nodeId" :options="nodeOptions" placeholder="选择节点" @update:model-value="(v) => patchAction(action.id, '选择动画节点', (a) => (a.type === 'playAnimation' ? { ...a, nodeId: String(v), clipId: '' } : a), false)" />
        </div>
        <div class="field ie-row-space">
          <div class="field-label"><span>动画片段</span></div>
          <SelectInput :model-value="action.clipId ?? ''" :options="clipOptionsFor(action.nodeId)" @update:model-value="(v) => patchAction(action.id, '选择动画片段', (a) => (a.type === 'playAnimation' ? { ...a, clipId: String(v) } : a), false)" />
          <div class="field-hint">选择具体片段只播放该片段；「全部手动/触发片段」会播放该节点所有手动触发片段中已启用的（若无手动片段则播放全部启用片段）。</div>
        </div>
      </template>

      <!-- 停止动画 -->
      <template v-else-if="action.type === 'stopAnimation'">
        <div class="field">
          <div class="field-label"><span>目标节点</span></div>
          <SelectInput :model-value="action.nodeId" :options="nodeOptions" placeholder="选择节点" @update:model-value="(v) => patchAction(action.id, '选择动画节点', (a) => (a.type === 'stopAnimation' ? { ...a, nodeId: String(v), clipId: '' } : a), false)" />
        </div>
        <div class="field ie-row-space">
          <div class="field-label"><span>动画片段</span></div>
          <SelectInput :model-value="action.clipId ?? ''" :options="[{ value: '', label: '该节点全部手动片段' }, ...clipOptionsFor(action.nodeId).slice(1)]" @update:model-value="(v) => patchAction(action.id, '选择停止片段', (a) => (a.type === 'stopAnimation' ? { ...a, clipId: String(v) } : a), false)" />
        </div>
        <div class="ie-toggle-row">
          <span>停止后复位到初始状态</span>
          <ToggleInput :model-value="action.reset" label="停止后复位" @update:model-value="(v) => patchAction(action.id, '切换停止复位', (a) => (a.type === 'stopAnimation' ? { ...a, reset: v } : a), false)" />
        </div>
      </template>

      <!-- 设置变量 -->
      <template v-else-if="action.type === 'setVariable'">
        <div class="field">
          <div class="field-label"><span>变量</span></div>
          <SelectInput :model-value="action.name" :options="variableOptions" placeholder="选择变量（需先在项目设置中添加）" @update:model-value="(v) => patchAction(action.id, '选择变量', (a) => (a.type === 'setVariable' ? { ...a, name: String(v) } : a), false)" />
        </div>
        <div class="field-grid ie-row-space">
          <div class="field">
            <div class="field-label"><span>操作</span></div>
            <SelectInput :model-value="action.op" :options="varOpOptions" @update:model-value="(v) => patchAction(action.id, '修改变量操作', (a) => (a.type === 'setVariable' ? { ...a, op: v as 'set' | 'add' | 'toggle' | 'eval' } : a), false)" />
          </div>
          <div v-if="action.op !== 'toggle'" class="field">
            <div class="field-label"><span>{{ action.op === 'add' ? '增减量' : action.op === 'eval' ? '表达式' : '值' }}</span></div>
            <TextInput :model-value="action.value" :placeholder="action.op === 'eval' ? '如 score + 1 或 a >= 2' : '如 1 或 true'" :maxlength="240" @update:model-value="(v) => patchAction(action.id, '修改变量值', (a) => (a.type === 'setVariable' ? { ...a, value: v } : a))" />
          </div>
        </div>
        <div v-if="action.op === 'eval'" class="ie-hint">按安全表达式求值后写回变量（支持 + - * / 比较与逻辑运算、变量名、字符串与括号）；求值失败时保持原值。</div>
      </template>

      <!-- 播放音频 -->
      <template v-else-if="action.type === 'playAudio'">
        <div class="field">
          <div class="field-label"><span>音频素材</span></div>
          <SelectInput :model-value="action.assetId" :options="audioOptions" placeholder="选择音频" @update:model-value="(v) => patchAction(action.id, '选择音频素材', (a) => (a.type === 'playAudio' ? { ...a, assetId: String(v) } : a), false)" />
        </div>
        <div class="ie-toggle-row">
          <span>循环播放</span>
          <ToggleInput :model-value="action.loop" label="切换循环播放" @update:model-value="(v) => patchAction(action.id, '切换循环播放', (a) => (a.type === 'playAudio' ? { ...a, loop: v } : a), false)" />
        </div>
      </template>

      <!-- 停止音频 -->
      <template v-else-if="action.type === 'stopAudio'">
        <div class="ie-hint">停止当前正在播放的全部音频（含旁白）。</div>
      </template>

      <!-- 打开链接 -->
      <template v-else-if="action.type === 'openUrl'">
        <div class="field">
          <div class="field-label"><span>链接地址</span></div>
          <TextInput :model-value="action.url" placeholder="https://example.com" :maxlength="500" @update:model-value="(v) => patchAction(action.id, '修改链接地址', (a) => (a.type === 'openUrl' ? { ...a, url: v } : a))" />
          <div class="field-hint">仅允许 http、https、mailto、tel 或相对路径。</div>
        </div>
        <div class="ie-toggle-row">
          <span>在新窗口打开</span>
          <ToggleInput :model-value="action.newWindow" label="切换新窗口打开" @update:model-value="(v) => patchAction(action.id, '切换新窗口', (a) => (a.type === 'openUrl' ? { ...a, newWindow: v } : a), false)" />
        </div>
      </template>

      <!-- 全屏 -->
      <template v-else-if="action.type === 'fullscreen'">
        <div class="ie-toggle-row">
          <span>退出全屏（关闭时进入全屏）</span>
          <ToggleInput :model-value="action.exit" label="切换退出全屏" @update:model-value="(v) => patchAction(action.id, '切换全屏动作', (a) => (a.type === 'fullscreen' ? { ...a, exit: v } : a), false)" />
        </div>
      </template>

      <template v-else-if="action.type === 'restart'">
        <div class="ie-hint">回到第一页并重置全部项目变量。</div>
      </template>
      <template v-else-if="action.type === 'resetPage'">
        <div class="ie-hint">重新载入当前页面：清空已显示的节点、重置标签页/选择题/计时器等内部状态。</div>
      </template>

      <!-- 等待延时 -->
      <template v-else-if="action.type === 'wait'">
        <div class="field">
          <div class="field-label"><span>等待时长</span></div>
          <NumberInput
            :model-value="action.duration"
            :min="0"
            :max="60000"
            :step="100"
            suffix="ms"
            @update:model-value="(v) => patchAction(action.id, '修改等待时长', (a) => (a.type === 'wait' ? { ...a, duration: Math.max(0, Math.min(60000, Math.round(v))) } : a), false)"
          />
          <div class="field-hint">执行到该动作时暂停指定时间（0 ~ 60000 毫秒），再继续执行后续动作。</div>
        </div>
      </template>

      <!-- 条件分支：条件编辑 + 满足条件 / 否则 两块可递归编辑的子动作列表 -->
      <template v-else-if="action.type === 'branch'">
        <div class="ie-cond">
          <div class="ie-cond-title">分支条件（可选表达式，填了优先于下方变量比较）</div>
          <TextInput
            :model-value="action.condition.expression ?? ''"
            placeholder="如 score >= 2 && likes > 0"
            :maxlength="240"
            @update:model-value="(v) => patchBranchCondition(action.id, '修改分支表达式', { expression: v.slice(0, 240) })"
          />
          <div v-if="expressionError(action.condition.expression)" class="ie-cond-error">{{ expressionError(action.condition.expression) }}</div>
          <div class="ie-cond-divider">或按变量比较</div>
          <SelectInput
            :model-value="action.condition.variable"
            :options="variableOptions"
            placeholder="选择变量（需先在项目设置中添加）"
            @update:model-value="(v) => patchBranchCondition(action.id, '选择分支变量', { variable: String(v) }, false)"
          />
          <div class="ie-cond-row">
            <SelectInput
              :model-value="action.condition.operator"
              :options="operatorOptions"
              @update:model-value="(v) => patchBranchCondition(action.id, '修改分支运算符', { operator: v as Condition['operator'] }, false)"
            />
            <TextInput
              v-if="action.condition.operator !== 'truthy' && action.condition.operator !== 'falsy'"
              :model-value="action.condition.value"
              placeholder="比较值"
              :maxlength="30"
              @update:model-value="(v) => patchBranchCondition(action.id, '修改分支比较值', { value: v })"
            />
          </div>
          <div class="ie-cond-summary">{{ branchConditionHint(action.condition) }}</div>
        </div>

        <div class="ale-branch">
          <div class="ale-branch-block">
            <div class="ale-branch-title">满足条件时执行</div>
            <ActionListEditor
              :actions="action.then"
              :depth="props.depth + 1"
              add-mode="picker"
              @update:actions="(payload) => applyBranchList(action.id, 'then', payload)"
            />
          </div>
          <div class="ale-branch-block">
            <div class="ale-branch-title">否则执行</div>
            <ActionListEditor
              :actions="action.else"
              :depth="props.depth + 1"
              add-mode="picker"
              @update:actions="(payload) => applyBranchList(action.id, 'else', payload)"
            />
          </div>
        </div>
      </template>
      <!-- 上报玩法结果：把手搓小游戏 / 探索 / 题目结果接入计分、连击与错题回顾 -->
      <template v-else-if="action.type === 'reportOutcome'">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>结果</span></div>
            <SelectInput :model-value="action.result" :options="outcomeResultOptions" @update:model-value="(v) => patchAction(action.id, '修改上报结果', (a) => (a.type === 'reportOutcome' ? { ...a, result: v as 'correct' | 'wrong' | 'reveal' } : a), false)" />
          </div>
          <div class="field">
            <div class="field-label"><span>来源</span></div>
            <SelectInput :model-value="action.source ?? 'game'" :options="outcomeSourceOptions" @update:model-value="(v) => patchAction(action.id, '修改上报来源', (a) => (a.type === 'reportOutcome' ? { ...a, source: v as 'game' | 'exploration' | 'question' } : a), false)" />
          </div>
        </div>
        <div class="field ie-row-space">
          <div class="field-label"><span>结果槽位</span></div>
          <SelectInput :model-value="action.slotId ?? ''" :options="outcomeSlotOptions" @update:model-value="(v) => patchAction(action.id, '选择结果槽位', (a) => (a.type === 'reportOutcome' ? { ...a, slotId: String(v) || undefined } : a), false)" />
        </div>
        <div class="field ie-row-space">
          <div class="field-label"><span>关联节点（可选）</span></div>
          <SelectInput :model-value="action.nodeId ?? ''" :options="[{ value: '', label: '按动作链去重' }, ...nodeOptions]" @update:model-value="(v) => patchAction(action.id, '选择结果节点', (a) => (a.type === 'reportOutcome' ? { ...a, nodeId: String(v) || undefined } : a), false)" />
        </div>
        <div class="field-grid ie-row-space">
          <div class="field">
            <div class="field-label"><span>结果标签</span></div>
            <TextInput :model-value="action.label ?? ''" placeholder="如 找到全部地鼠" :maxlength="24" @update:model-value="(v) => patchAction(action.id, '修改结果标签', (a) => (a.type === 'reportOutcome' ? { ...a, label: v } : a))" />
          </div>
          <div class="field">
            <div class="field-label"><span>分值权重</span></div>
            <NumberInput :model-value="action.scoreWeight ?? 1" :min="0.25" :max="3" :step="0.25" :precision="2" suffix="倍" @update:model-value="(v) => patchAction(action.id, '修改上报权重', (a) => (a.type === 'reportOutcome' ? { ...a, scoreWeight: Math.max(0.25, Math.min(3, v)) } : a))" />
          </div>
        </div>
        <div class="ie-hint">按槽位 / 标签去重，未达槽位目标次数前逐次计入玩法分与连击；槽位可设 required:false 不计入正确率分母。</div>
      </template>

      <!-- 重置分支情景 -->
      <template v-else-if="action.type === 'resetScenario'">
        <div class="field">
          <div class="field-label"><span>同时复位的业务变量（逗号分隔，可留空）</span></div>
          <TextInput :model-value="(action.resetVars ?? []).join(', ')" placeholder="如 score, path_choice" :maxlength="200" @update:model-value="(v) => patchAction(action.id, '修改复位变量', (a) => (a.type === 'resetScenario' ? { ...a, resetVars: v.split(/[,，\s]+/).map((s) => s.trim()).filter(Boolean) } : a))" />
        </div>
        <div class="ie-hint">清空分支路径与已收集结局并回到结局页配置的重走目标；业务变量通过变量列表复位。</div>
      </template>

      <!-- 设置对象状态 -->
      <template v-else-if="action.type === 'setState'">
        <div class="field">
          <div class="field-label"><span>目标节点</span></div>
          <SelectInput :model-value="action.nodeId" :options="nodeOptions" placeholder="选择节点" @update:model-value="(v) => patchAction(action.id, '选择状态节点', (a) => (a.type === 'setState' ? { ...a, nodeId: String(v) } : a), false)" />
        </div>
        <div class="field ie-row-space">
          <div class="field-label"><span>状态值</span></div>
          <TextInput :model-value="action.state" placeholder="如 solved / open / done" :maxlength="24" @update:model-value="(v) => patchAction(action.id, '修改对象状态', (a) => (a.type === 'setState' ? { ...a, state: v.trim().slice(0, 24) } : a))" />
          <div class="ie-hint">写入只读变量 state.{{ action.nodeId || '节点ID' }}，供条件与表达式读取同页反馈规则。</div>
        </div>
      </template>

      <!-- 打开段末小结 -->
      <template v-else-if="action.type === 'showSummary'">
        <div class="field">
          <div class="field-label"><span>小结分组 ID（留空取当前页所属分组）</span></div>
          <TextInput :model-value="action.sectionId ?? ''" placeholder="如 section-1" :maxlength="40" @update:model-value="(v) => patchAction(action.id, '修改小结分组', (a) => (a.type === 'showSummary' ? { ...a, sectionId: v.trim() || undefined } : a))" />
        </div>
      </template>
    </div>

    <!-- 分支内部：动作类型下拉 + 添加按钮；空列表给出占位提示 -->
    <div v-if="props.addMode === 'picker'" class="ale-add-picker">
      <div v-if="props.actions.length === 0" class="ale-empty">暂无动作</div>
      <div class="ale-add-row">
        <div class="ale-add-select">
          <SelectInput :model-value="addType" :options="selectableTypeOptions" :disabled="atLimit" @update:model-value="setAddType" />
        </div>
        <button type="button" class="btn btn-sm btn-dark ale-add-btn" :disabled="atLimit" @click="addSelectedAction">
          <UiIcon name="plus" :size="13" />
          <span>添加动作</span>
        </button>
      </div>
      <div v-if="branchDisabled" class="ale-note">已达最大分支嵌套层数（4 层），此处不能再添加条件分支。</div>
      <div v-if="atLimit" class="ale-note">每层最多 30 个动作，已达上限。</div>
    </div>

    <!-- 顶层：沿用原有「+ 添加动作」按钮 -->
    <template v-else>
      <button type="button" class="ie-add-action" :disabled="atLimit" @click="addQuickAction">+ 添加动作</button>
      <div v-if="atLimit" class="ale-note">每层最多 30 个动作，已达上限。</div>
    </template>
  </div>
</template>

<style scoped>
.action-list-editor {
  min-width: 0;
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
.ie-cond {
  margin-top: 2px;
  padding: 8px;
  border-radius: 8px;
  background: var(--paper);
}
.ie-cond-title {
  margin-bottom: 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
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
  margin: 7px 0 6px;
  font-size: 10.5px;
  color: var(--muted);
  border-top: 1px dashed var(--line);
  padding-top: 6px;
}
.ie-action {
  margin-top: 7px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fbfcfb;
}
.ie-action-head {
  display: flex;
  align-items: center;
  margin-bottom: 7px;
}
.ie-action-index {
  width: 20px;
  height: 20px;
  flex: none;
  margin-right: 6px;
  border-radius: 50%;
  background: var(--pine);
  color: #f4b740;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ie-action-type {
  flex: 1;
  min-width: 0;
}
.ie-action-ops {
  display: inline-flex;
  flex: none;
  margin-left: 4px;
}
.ie-action-ops button {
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
.ie-action-ops button:hover:not(:disabled) {
  background: var(--paper-3);
  color: var(--text);
}
.ie-action-ops button.is-danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.ie-action-ops button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.ie-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-2);
}
.ie-add-action {
  width: 100%;
  height: 30px;
  margin-top: 8px;
  border: 1px dashed #b7c9c2;
  border-radius: 7px;
  background: transparent;
  color: var(--pine-3);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
}
.ie-add-action:hover:not(:disabled) {
  background: var(--paper-2);
  border-color: var(--pine-3);
}
.ie-add-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ale-branch {
  margin-top: 7px;
  padding-left: 8px;
  border-left: 2px solid var(--line);
}
.ale-branch-block + .ale-branch-block {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--line);
}
.ale-branch-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}
.ale-add-picker {
  margin-top: 7px;
}
.ale-add-row {
  display: flex;
  align-items: center;
}
.ale-add-select {
  flex: 1;
  min-width: 0;
  margin-right: 6px;
}
.ale-add-btn {
  flex: none;
}
.ale-add-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ale-empty {
  margin-bottom: 6px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--muted);
}
.ale-note {
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--muted);
}
</style>
