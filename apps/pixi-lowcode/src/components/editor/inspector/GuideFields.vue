<script setup lang="ts">
/**
 * 本页引导（Page.guide）属性区：启用开关、引导角色选择、气泡方位与偏移，
 * 以及最多 8 个引导步骤（触发方式、文本 ≤54 字、表情、自动推进、可跳过、仅一次、锚定节点）。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { flattenNodes } from '@/shared/animation';
import { guideAutoMs } from '@/shared/gameRules';
import { createId } from '@/shared/ids';
import type { GuideConfig, GuideStep, GuideTrigger, Page } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ page: Page }>();
const store = useEditorStore();

/** 每页引导步骤上限 */
const MAX_STEPS = 8;

/** 当前页引导配置（可能未创建） */
const guide = computed<GuideConfig | undefined>(() => props.page.guide);

/** 引导步骤列表 */
const steps = computed<GuideStep[]>(() => guide.value?.steps ?? []);

/** 本页节点下拉（用于点击触发与锚定） */
const nodeOptions = computed(() => flattenNodes(props.page.nodes).map((node) => ({ value: node.id, label: node.name || node.id })));

/** 当前可选角色：项目默认角色与角色列表；未配置时回退占位选项 */
const characterOptions = computed(() => {
  const settings = store.project?.settings?.game?.guide;
  const list = settings ? [settings.defaultCharacter, ...settings.characters] : [];
  const options = list.map((character) => ({ value: character.id, label: `${character.name}（${character.avatar}）` }));
  if (options.length === 0) options.push({ value: 'default', label: '默认角色（小帧）' });
  const currentId = guide.value?.characterId ?? '';
  if (currentId && !options.some((option) => option.value === currentId)) {
    options.push({ value: currentId, label: `未定义角色（${currentId}）` });
  }
  return options;
});

/** 触发方式下拉选项 */
const triggerKindOptions = [
  { value: 'pageEnter', label: '进入页面时' },
  { value: 'click', label: '点击节点时' },
  { value: 'afterMs', label: '进入后延时' },
  { value: 'afterAnswer', label: '答题后' },
  { value: 'manual', label: '手动触发' },
];

/** 表情下拉选项 */
const emotionOptions = [
  { value: 'neutral', label: '平静' },
  { value: 'happy', label: '开心' },
  { value: 'thinking', label: '思考' },
  { value: 'cheer', label: '欢呼' },
];

/** 气泡方位选项 */
const sideOptions = [
  { value: 'auto', label: '自动' },
  { value: 'left', label: '左侧' },
  { value: 'right', label: '右侧' },
  { value: 'top', label: '上方' },
  { value: 'bottom', label: '下方' },
];

/** 修改当前页（带 ID 守卫） */
function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const target = props.page;
  store.updateCurrentPage(label, (p) => {
    if (p.id === target.id) fn(p);
  }, { coalesce });
}

/** 创建默认引导配置 */
function defaultGuide(): GuideConfig {
  return { enabled: true, characterId: characterOptions.value[0]?.value ?? 'default', steps: [], bubbleSide: 'auto', yOffset: 0 };
}

/** 启用或关闭本页引导 */
function toggleGuide(enabled: boolean): void {
  apply('切换本页引导', (p) => {
    if (!p.guide) p.guide = { ...defaultGuide(), enabled };
    else p.guide.enabled = enabled;
  }, false);
}

/** 修改引导配置字段 */
function patchGuide(label: string, patch: Partial<GuideConfig>, coalesce = true): void {
  apply(label, (p) => {
    if (!p.guide) p.guide = defaultGuide();
    Object.assign(p.guide, patch);
  }, coalesce);
}

/** 生成指定触发类型的默认触发器 */
function makeTrigger(kind: GuideTrigger['kind']): GuideTrigger {
  switch (kind) {
    case 'click':
      return { kind: 'click', nodeId: nodeOptions.value[0]?.value };
    case 'afterMs':
      return { kind: 'afterMs', ms: 1500 };
    case 'afterAnswer':
      return { kind: 'afterAnswer', correct: true };
    case 'manual':
      return { kind: 'manual' };
    case 'pageEnter':
    default:
      return { kind: 'pageEnter' };
  }
}

/** 对指定步骤执行修改 */
function patchStep(stepId: string, label: string, fn: (step: GuideStep) => void, coalesce = true): void {
  apply(label, (p) => {
    const step = p.guide?.steps.find((item) => item.id === stepId);
    if (step) fn(step);
  }, coalesce);
}

/** 添加一条引导步骤（进入页面时触发，默认文案） */
function addStep(): void {
  if (steps.value.length >= MAX_STEPS) return;
  apply('添加引导步骤', (p) => {
    if (!p.guide) p.guide = defaultGuide();
    if (p.guide.steps.length >= MAX_STEPS) return;
    p.guide.steps.push({
      id: createId('gs'),
      trigger: { kind: 'pageEnter' },
      text: '',
      emotion: 'neutral',
      autoAdvanceMs: 0,
      skippable: true,
      once: false,
    });
  }, false);
}

/** 删除指定引导步骤 */
function removeStep(stepId: string): void {
  apply('删除引导步骤', (p) => {
    if (!p.guide) return;
    const index = p.guide.steps.findIndex((item) => item.id === stepId);
    if (index >= 0) p.guide.steps.splice(index, 1);
  }, false);
}

/** 切换触发方式并重置该触发方式的参数 */
function setTriggerKind(stepId: string, kind: GuideTrigger['kind']): void {
  patchStep(stepId, '修改引导触发方式', (step) => {
    step.trigger = makeTrigger(kind);
  }, false);
}

/** 修改点击触发：是否限定节点与可选按键 */
function patchClickTrigger(stepId: string, patch: { nodeId?: string; key?: string }): void {
  patchStep(stepId, '修改引导点击触发', (step) => {
    if (step.trigger.kind !== 'click') return;
    if (patch.nodeId !== undefined) {
      if (patch.nodeId) step.trigger.nodeId = patch.nodeId;
      else delete step.trigger.nodeId;
    }
    if (patch.key !== undefined) {
      if (patch.key.trim()) step.trigger.key = patch.key.trim().slice(0, 20);
      else delete step.trigger.key;
    }
  });
}

/** 修改文本并限制在 54 字以内 */
function setStepText(stepId: string, value: string): void {
  patchStep(stepId, '修改引导文本', (step) => {
    step.text = value.slice(0, 54);
  });
}

/** 步骤触发方式摘要：在步骤卡片标题中以胶囊展示触发类型与关键参数，折叠概览时不必逐个展开 */
function triggerSummary(step: GuideStep): string {
  const trigger = step.trigger;
  if (trigger.kind === 'pageEnter') return '进入页面时';
  if (trigger.kind === 'afterMs') return `延时 ${trigger.ms}ms`;
  if (trigger.kind === 'afterAnswer') return trigger.correct ? '答对后' : '答错后';
  if (trigger.kind === 'manual') return '手动触发';
  const node = nodeOptions.value.find((item) => item.value === trigger.nodeId);
  return node ? `点击 · ${node.label}` : '点击节点';
}

/** 步骤自动推进的说明：0 表示手动；大于 0 时按字数计算实际停留时间 */
function autoHint(step: GuideStep): string {
  if (!(step.autoAdvanceMs > 0)) return '0 表示等待学生点击「下一步」';
  const ms = guideAutoMs(step.text, step.autoAdvanceMs);
  return `实际停留约 ${(ms / 1000).toFixed(1)} 秒（1000 + 220 × 字数）`;
}
</script>

<template>
  <section class="insp-section guide-fields">
    <div class="insp-section-title">
      <span>本页引导</span>
      <ToggleInput :model-value="!!guide?.enabled" label="启用本页引导" @update:model-value="toggleGuide" />
    </div>
    <div class="insp-section-body">
      <template v-if="guide?.enabled">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>引导角色</span></div>
            <SelectInput :model-value="guide.characterId" :options="characterOptions" @update:model-value="(v) => patchGuide('选择引导角色', { characterId: String(v) }, false)" />
          </div>
          <div class="field">
            <div class="field-label"><span>气泡方位</span></div>
            <SegInput :model-value="guide.bubbleSide" :options="sideOptions" @update:model-value="(v) => patchGuide('修改气泡方位', { bubbleSide: v as GuideConfig['bubbleSide'] }, false)" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>纵向偏移</span></div>
          <NumberInput :model-value="guide.yOffset" :min="-200" :max="200" :step="10" suffix="px" @update:model-value="(v) => patchGuide('修改引导纵向偏移', { yOffset: Math.max(-200, Math.min(200, Math.round(v))) })" />
          <div class="field-hint">角色与气泡可在「项目设置 › 引导角色」中统一设置名称、头像与气泡配色。</div>
        </div>

        <!-- 步骤列表 -->
        <div class="guide-steps-head">
          <span>引导步骤（{{ steps.length }} / {{ MAX_STEPS }}）</span>
          <button type="button" class="insp-link-btn" :disabled="steps.length >= MAX_STEPS" @click="addStep">+ 添加步骤</button>
        </div>
        <div v-if="steps.length === 0" class="field-hint">还没有引导步骤。添加后角色会在指定时机弹出气泡，用一两句话提示当前任务。</div>
        <div v-for="(step, index) in steps" :key="step.id" class="guide-step">
          <div class="guide-step-head">
            <strong>步骤 {{ index + 1 }}</strong>
            <span class="guide-step-trigger">{{ triggerSummary(step) }}</span>
            <button type="button" class="guide-step-remove" title="删除该步骤" aria-label="删除该步骤" @click="removeStep(step.id)">
              <UiIcon name="close" :size="13" />
            </button>
          </div>
          <div class="field">
            <div class="field-label"><span>触发方式</span></div>
            <SelectInput :model-value="step.trigger.kind" :options="triggerKindOptions" @update:model-value="(v) => setTriggerKind(step.id, v as GuideTrigger['kind'])" />
          </div>
          <!-- 点击触发参数 -->
          <div v-if="step.trigger.kind === 'click'" class="guide-trigger-row">
            <div class="field">
              <div class="field-label"><span>限定节点</span></div>
              <SelectInput
                :model-value="step.trigger.nodeId ?? ''"
                :options="[{ value: '', label: '任意节点' }, ...nodeOptions]"
                @update:model-value="(v) => patchClickTrigger(step.id, { nodeId: String(v) })"
              />
            </div>
            <div class="field">
              <div class="field-label"><span>按键（可选）</span></div>
              <TextInput :model-value="step.trigger.key ?? ''" placeholder="如 Enter" :maxlength="20" @update:model-value="(v) => patchClickTrigger(step.id, { key: v })" />
            </div>
          </div>
          <!-- 延时触发参数 -->
          <div v-else-if="step.trigger.kind === 'afterMs'" class="field guide-trigger-row">
            <div class="field-label"><span>进入页面后</span></div>
            <NumberInput :model-value="step.trigger.ms" :min="0" :max="10000" :step="100" suffix="ms" @update:model-value="(v) => patchStep(step.id, '修改引导延时', (s) => { if (s.trigger.kind === 'afterMs') s.trigger.ms = Math.max(0, Math.min(10000, Math.round(v))); })" />
          </div>
          <!-- 答题后触发参数 -->
          <div v-else-if="step.trigger.kind === 'afterAnswer'" class="field guide-trigger-row">
            <div class="field-label"><span>触发时机</span></div>
            <SegInput
              :model-value="step.trigger.correct ? 'right' : 'wrong'"
              :options="[
                { value: 'right', label: '答对后' },
                { value: 'wrong', label: '答错后' },
              ]"
              @update:model-value="(v) => patchStep(step.id, '修改答题触发时机', (s) => { if (s.trigger.kind === 'afterAnswer') s.trigger.correct = v === 'right'; }, false)"
            />
          </div>
          <div v-else-if="step.trigger.kind === 'manual'" class="field-hint guide-trigger-row">手动触发：由页面交互动作或运行时的引导入口唤起。</div>

          <div class="field">
            <div class="field-label"><span>引导文案</span><em>{{ step.text.length }}/54</em></div>
            <TextInput :model-value="step.text" multiline :rows="2" placeholder="如：先观察这一页的变化，再点击右侧按钮开始挑战" :maxlength="54" @update:model-value="(v) => setStepText(step.id, v)" />
          </div>
          <div class="field-grid guide-step-grid">
            <div class="field">
              <div class="field-label"><span>表情</span></div>
              <SelectInput :model-value="step.emotion" :options="emotionOptions" @update:model-value="(v) => patchStep(step.id, '修改引导表情', (s) => { s.emotion = v as GuideStep['emotion']; }, false)" />
            </div>
            <div class="field">
              <div class="field-label"><span>锚定节点</span></div>
              <SelectInput :model-value="step.anchorNodeId ?? ''" :options="[{ value: '', label: '不锚定' }, ...nodeOptions]" @update:model-value="(v) => patchStep(step.id, '修改引导锚定节点', (s) => { if (v) s.anchorNodeId = String(v); else delete s.anchorNodeId; }, false)" />
            </div>
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>自动推进</span></div>
            <NumberInput :model-value="step.autoAdvanceMs" :min="0" :max="8000" :step="500" suffix="ms" @update:model-value="(v) => patchStep(step.id, '修改引导自动推进', (s) => { s.autoAdvanceMs = Math.max(0, Math.min(8000, Math.round(v))); })" />
            <div class="field-hint">{{ autoHint(step) }}</div>
          </div>
          <div class="toggle-row">
            <span>允许跳过</span>
            <ToggleInput :model-value="step.skippable" label="切换引导可跳过" @update:model-value="(v) => patchStep(step.id, '切换引导可跳过', (s) => { s.skippable = v; }, false)" />
          </div>
          <div class="toggle-row">
            <span>仅首次进入显示</span>
            <ToggleInput :model-value="step.once" label="切换引导仅显示一次" @update:model-value="(v) => patchStep(step.id, '切换引导仅显示一次', (s) => { s.once = v; }, false)" />
          </div>
        </div>
      </template>
      <div v-else class="field-hint">未启用本页引导。开启后可以配置一个引导角色，在进入页面、点击节点、延时或答题后弹出对话气泡。</div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.guide-steps-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-2);
}
.guide-step {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.guide-step-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 12px;
  color: var(--text-2);
}
.guide-step-remove {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.guide-step-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.guide-trigger-row {
  margin-top: 6px;
}
.guide-step-grid {
  margin-top: 6px;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-2);
}
/* 视觉增强：引导步骤卡片与序号徽标 */
.guide-steps-head {
  margin-top: 14px;
  padding-top: 12px;
}
.guide-step {
  padding: 10px;
  border-color: rgba(29, 92, 84, 0.14);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
  box-shadow: 0 1px 3px rgba(14, 27, 28, 0.04);
}
.guide-step-head {
  margin-bottom: 8px;
}
.guide-step-head strong {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(244, 183, 64, 0.22);
  color: #7a5600;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.guide-step-remove {
  transition: background 0.14s ease, color 0.14s ease;
}
.toggle-row {
  padding: 0 2px;
}
.guide-step-trigger {
  flex: 1;
  min-width: 0;
  margin: 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10.5px;
  font-weight: 500;
  color: var(--muted);
}
.guide-step-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
