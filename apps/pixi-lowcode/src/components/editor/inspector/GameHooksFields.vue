<script setup lang="ts">
/**
 * 页面游戏化钩子（Page.gameHooks）属性区：在答对、答错、升级、结算与路径完成等游戏事件后，
 * 按可选变量条件执行一组交互动作；动作列表与条件编辑复用交互编辑器同款控件。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import type { Action, Condition, GameHook, Page } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import ActionListEditor from './ActionListEditor.vue';

/** 动作列表组件提交的更新载荷 */
interface ActionListUpdate {
  actions: Action[];
  label: string;
  coalesce: boolean;
}

const props = defineProps<{ page: Page }>();
const store = useEditorStore();

/** 当前页游戏化钩子列表 */
const hooks = computed<GameHook[]>(() => props.page.gameHooks ?? []);

/** 游戏事件选项 */
const eventOptions = [
  { value: 'correct', label: '答对后' },
  { value: 'wrong', label: '答错后' },
  { value: 'levelUp', label: '升级时' },
  { value: 'sessionEnd', label: '结算时' },
  { value: 'pathComplete', label: '路径完成时' },
];

/** 事件中文说明 */
const eventHint: Record<string, string> = {
  correct: '学生答对任意计分题后触发。',
  wrong: '学生答错任意计分题后触发。',
  levelUp: '学生 XP 升级时触发。',
  sessionEnd: '进入结算或完成全部必答题时触发。',
  pathComplete: '学习路径全部节点完成时触发。',
};

/** 条件比较运算符 */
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

/** 项目变量下拉选项 */
const variableOptions = computed(() => (store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })));

/** 修改当前页（带 ID 守卫） */
function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const target = props.page;
  store.updateCurrentPage(label, (p) => {
    if (p.id === target.id) fn(p);
  }, { coalesce });
}

/** 添加一条游戏化钩子 */
function addHook(): void {
  apply('添加游戏化钩子', (p) => {
    if (!Array.isArray(p.gameHooks)) p.gameHooks = [];
    p.gameHooks.push({ id: createId('gh'), event: 'correct', enabled: true, condition: null, actions: [] });
  }, false);
}

/** 删除指定钩子 */
function removeHook(hookId: string): void {
  apply('删除游戏化钩子', (p) => {
    if (!p.gameHooks) return;
    const index = p.gameHooks.findIndex((item) => item.id === hookId);
    if (index >= 0) p.gameHooks.splice(index, 1);
  }, false);
}

/** 修改指定钩子 */
function patchHook(hookId: string, label: string, fn: (hook: GameHook) => void, coalesce = true): void {
  apply(label, (p) => {
    const hook = p.gameHooks?.find((item) => item.id === hookId);
    if (hook) fn(hook);
  }, coalesce);
}

/** 切换条件：开启时初始化默认条件 */
function toggleCondition(hookId: string, enabled: boolean): void {
  patchHook(hookId, '切换钩子触发条件', (hook) => {
    hook.condition = enabled ? { variable: variableOptions.value[0]?.value ?? '', operator: 'eq', value: '' } : null;
  }, false);
}

/** 修改钩子条件字段 */
function patchCondition(hookId: string, label: string, patch: Partial<Condition>, coalesce = true): void {
  patchHook(hookId, label, (hook) => {
    if (hook.condition) Object.assign(hook.condition, patch);
  }, coalesce);
}

/** 接收动作列表组件提交的新动作数组并写入钩子 */
function updateActions(hookId: string, payload: ActionListUpdate): void {
  patchHook(hookId, payload.label, (hook) => {
    hook.actions = payload.actions;
  }, payload.coalesce);
}

/** 条件摘要文案 */
function conditionSummary(hook: GameHook): string {
  const cond = hook.condition;
  if (!cond || !cond.variable) return '未设置';
  const op = operatorOptions.find((option) => option.value === cond.operator)?.label ?? cond.operator;
  if (cond.operator === 'truthy' || cond.operator === 'falsy') return `${cond.variable} ${op}`;
  return `${cond.variable} ${op} ${cond.value || '（空）'}`;
}
</script>

<template>
  <section class="insp-section game-hooks">
    <div class="insp-section-title">
      <span>游戏化钩子（{{ hooks.length }}）</span>
      <button type="button" class="insp-link-btn" @click="addHook">+ 添加钩子</button>
    </div>
    <div class="insp-section-body">
      <div v-if="hooks.length === 0" class="field-hint">
        还没有游戏化钩子。钩子会在答对、答错、升级、结算或路径完成等游戏事件后执行动作，可用于加分奖励、解锁彩蛋或写入变量。
      </div>
      <div v-for="(hook, index) in hooks" :key="hook.id" class="hook-card" :class="{ 'is-disabled': !hook.enabled }">
        <div class="hook-head">
          <!-- 钩子序号：便于按顺序识别多条钩子 -->
          <span class="hook-index" aria-hidden="true">{{ index + 1 }}</span>
          <div class="hook-event">
            <SelectInput :model-value="hook.event" :options="eventOptions" @update:model-value="(v) => patchHook(hook.id, '修改钩子事件', (h) => { h.event = v as GameHook['event']; }, false)" />
          </div>
          <ToggleInput :model-value="hook.enabled" label="启用或停用钩子" @update:model-value="(v) => patchHook(hook.id, '切换钩子启用', (h) => { h.enabled = v; }, false)" />
          <button type="button" class="hook-remove" title="删除钩子" aria-label="删除钩子" @click="removeHook(hook.id)">
            <UiIcon name="trash" :size="13" />
          </button>
        </div>
        <div class="field-hint">{{ eventHint[hook.event] }}</div>
        <!-- 触发条件 -->
        <div class="hook-cond-head">
          <span>触发条件：{{ conditionSummary(hook) }}</span>
          <ToggleInput :model-value="!!hook.condition" label="切换钩子条件" @update:model-value="(v) => toggleCondition(hook.id, v)" />
        </div>
        <div v-if="hook.condition" class="hook-cond">
          <SelectInput :model-value="hook.condition.variable" :options="variableOptions" placeholder="选择变量（需先在项目设置中添加）" @update:model-value="(v) => patchCondition(hook.id, '修改钩子条件变量', { variable: String(v) }, false)" />
          <div class="hook-cond-row">
            <SelectInput :model-value="hook.condition.operator" :options="operatorOptions" @update:model-value="(v) => patchCondition(hook.id, '修改钩子条件运算符', { operator: v as Condition['operator'] }, false)" />
            <TextInput
              v-if="hook.condition.operator !== 'truthy' && hook.condition.operator !== 'falsy'"
              :model-value="hook.condition.value"
              placeholder="比较值"
              :maxlength="30"
              @update:model-value="(v) => patchCondition(hook.id, '修改钩子比较值', { value: v })"
            />
          </div>
        </div>
        <!-- 动作列表 -->
        <div class="hook-actions-title">动作（按顺序执行）</div>
        <ActionListEditor :actions="hook.actions" :depth="0" add-mode="quick" @update:actions="(payload) => updateActions(hook.id, payload)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hook-card {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.hook-card.is-disabled {
  opacity: 0.62;
}
.hook-head {
  display: flex;
  align-items: center;
}
.hook-event {
  flex: 1;
  min-width: 0;
  margin-right: 8px;
}
.hook-remove {
  width: 24px;
  height: 24px;
  flex: none;
  margin-left: 6px;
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
.hook-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.hook-cond-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--line);
  font-size: 11.5px;
  color: var(--text-2);
}
.hook-cond {
  margin-top: 6px;
}
.hook-cond-row {
  display: flex;
  margin-top: 6px;
}
.hook-cond-row > :first-child {
  width: 108px;
  flex: none;
  margin-right: 6px;
}
.hook-cond-row > :last-child {
  flex: 1;
  min-width: 0;
}
.hook-actions-title {
  margin-top: 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}
/* 视觉增强：钩子卡片与分割线 */
.hook-card {
  padding: 10px;
  border-color: rgba(29, 92, 84, 0.14);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
  box-shadow: 0 1px 3px rgba(14, 27, 28, 0.04);
  transition: border-color 0.14s ease, box-shadow 0.14s ease, opacity 0.14s ease;
}
.hook-card:not(.is-disabled):hover {
  border-color: rgba(29, 92, 84, 0.28);
  box-shadow: 0 3px 9px rgba(14, 27, 28, 0.06);
}
.hook-remove {
  transition: background 0.14s ease, color 0.14s ease;
}
.hook-cond-head {
  margin-top: 10px;
  padding-top: 9px;
}
.hook-actions-title {
  margin-top: 10px;
  padding-left: 8px;
  position: relative;
}
.hook-actions-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 10px;
  margin-top: -5px;
  border-radius: 2px;
  background: var(--mint);
}
.hook-index {
  width: 20px;
  height: 20px;
  flex: none;
  margin-right: 6px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, rgba(244, 183, 64, 0.3), rgba(244, 183, 64, 0.12));
  color: #7a5600;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
}
.hook-card.is-disabled {
  opacity: 1;
  border-style: dashed;
  background: linear-gradient(180deg, #f6f9f8, #eff4f2);
}
.hook-card.is-disabled .hook-head {
  opacity: 0.72;
}
</style>
