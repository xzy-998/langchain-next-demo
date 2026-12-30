<script setup lang="ts">
/**
 * 答题行为折叠区：为选择题、填空题、拖拽排序与连线配对节点提供尝试次数、三级提示阶梯、
 * 提示扣分/自动提示、揭示答案、权重、计分、限时、必答、重做与反馈文案覆盖等游戏化配置。
 */
import { computed, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { DEFAULT_QUIZ_BEHAVIOR } from '@/shared/defaults';
import { flattenNodes } from '@/shared/animation';
import type { QuizBehavior, SceneNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: SceneNode }>();
const store = useEditorStore();

/** 折叠区是否展开：默认收起，标题行展示当前行为摘要 */
const open = ref(false);

/** 当前节点的答题行为（缺省回退默认值，旧项目未规范化时同样可编辑） */
const behavior = computed<QuizBehavior>(() => {
  const raw = (props.node as SceneNode & { behavior?: QuizBehavior }).behavior;
  return raw ?? DEFAULT_QUIZ_BEHAVIOR;
});

/** 提示文案列表（最多 3 条） */
const hints = computed<string[]>(() => behavior.value.hints ?? []);

/** 三级提示的默认类型映射：第 1 条思路、第 2 条步骤、第 3 条示例 */
const DEFAULT_HINT_KINDS: ('orient' | 'step' | 'example')[] = ['orient', 'step', 'example'];

/** 提示类型选项 */
const hintKindOptions = [
  { value: 'orient', label: '思路提示（orient）' },
  { value: 'step', label: '步骤提示（step）' },
  { value: 'example', label: '示例提示（example）' },
];

/** 作答模式选项 */
const modeOptions = [
  { value: 'knowledge', label: '判对错' },
  { value: 'opinion', label: '观点投票' },
  { value: 'predict', label: '先承诺后揭示' },
];

/** 揭示时机选项 */
const revealModeOptions = [
  { value: 'immediate', label: '即时揭示' },
  { value: 'afterSubmit', label: '提交后揭示' },
  { value: 'end', label: '本页完成后揭示' },
];

/** 全部页面选项（用于回看讲解页选择） */
const pageOptions = computed(() => (store.project?.pages ?? []).map((pg, index) => ({ value: pg.id, label: `${index + 1}. ${pg.name}` })));

/** 读取第 index 条提示的类型（缺省按 orient/step/example 映射） */
function hintKindAt(index: number): 'orient' | 'step' | 'example' {
  return behavior.value.hintKinds?.[index] ?? DEFAULT_HINT_KINDS[index] ?? 'orient';
}

/** 设置第 index 条提示的类型：写入完整 3 项映射数组以保持与提示顺序一致 */
function setHintKind(index: number, kind: string): void {
  patch('修改提示类型', (b) => {
    const kinds = ([0, 1, 2] as const).map((i) => (b.hintKinds && b.hintKinds[i]) || DEFAULT_HINT_KINDS[i]);
    kinds[index] = kind as 'orient' | 'step' | 'example';
    b.hintKinds = kinds;
  }, false);
}

/** 标题行摘要：尝试次数、提示条数、计分状态、限时 */
const summary = computed(() => {
  const b = behavior.value;
  const parts = [`${b.attempts} 次尝试`, `${hints.value.length} 条提示`, b.scored ? '计分' : '练习不计分'];
  if (b.timeLimitSec > 0) parts.push(`限时 ${b.timeLimitSec} 秒`);
  if (b.thinkSec && b.thinkSec > 0) parts.push(`思考 ${b.thinkSec} 秒`);
  if (b.mode === 'predict') parts.push('预测锁');
  else if (b.mode === 'opinion') parts.push('观点投票');
  if (b.partialCredit) parts.push('分量判定');
  return parts.join(' · ');
});

/** 折叠状态下的行为标签：把必答、重做、自动提示、揭示答案与计分状态以胶囊形式外显 */
const behaviorFlags = computed<{ label: string; tone: 'on' | 'warn' | 'off' }[]>(() => {
  const b = behavior.value;
  const flags: { label: string; tone: 'on' | 'warn' | 'off' }[] = [];
  flags.push(b.scored ? { label: '计分', tone: 'on' } : { label: '练习模式', tone: 'warn' });
  if (b.required) flags.push({ label: '必答', tone: 'on' });
  if (b.allowRetry) flags.push({ label: '可重做', tone: 'on' });
  if (b.autoHintAfterWrong) flags.push({ label: '自动提示', tone: 'on' });
  if (b.revealAnswer) flags.push({ label: '揭示答案', tone: 'on' });
  if (b.timeLimitSec > 0) flags.push({ label: `限时 ${b.timeLimitSec}s`, tone: 'on' });
  if (b.thinkSec && b.thinkSec > 0) flags.push({ label: `思考 ${b.thinkSec}s`, tone: 'on' });
  if (b.mode === 'predict') flags.push({ label: '预测锁', tone: 'warn' });
  if (b.mode === 'opinion') flags.push({ label: '观点投票', tone: 'warn' });
  if (b.partialCredit) flags.push({ label: '分量判定', tone: 'on' });
  if (b.hintCooldownMs && b.hintCooldownMs !== 3000) flags.push({ label: `冷却 ${Math.round(b.hintCooldownMs / 100) / 10}s`, tone: 'on' });
  return flags;
});

/** 修改答题行为并写入撤销历史；原节点缺少 behavior 时用默认值补齐 */
function patch(label: string, fn: (b: QuizBehavior) => void, coalesce = true): void {
  store.updateNode(
    props.node.id,
    label,
    (node) => {
      const target = node as SceneNode & { behavior?: QuizBehavior };
      if (!target.behavior) target.behavior = { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] };
      fn(target.behavior);
    },
    { coalesce },
  );
}

/** 修改单条提示文案（超过 60 字截断），空串保留以便继续输入 */
function setHint(index: number, value: string): void {
  patch('修改答题提示', (b) => {
    if (!Array.isArray(b.hints)) b.hints = [];
    if (index >= b.hints.length) return;
    b.hints[index] = value.slice(0, 60);
  });
}

/** 追加一条空提示（最多 3 条） */
function addHint(): void {
  if (hints.value.length >= 3) return;
  patch('添加答题提示', (b) => {
    if (!Array.isArray(b.hints)) b.hints = [];
    if (b.hints.length < 3) b.hints.push('');
  }, false);
}

/** 删除指定提示 */
function removeHint(index: number): void {
  patch('删除答题提示', (b) => {
    if (Array.isArray(b.hints)) b.hints.splice(index, 1);
  }, false);
}

/** 修改可选文案覆盖字段：留空时删除该键，运行时回退到节点自身的 correctText / wrongText / explanation */
function setOverride(key: 'correctText' | 'wrongText' | 'explanation', value: string): void {
  patch('修改答题文案覆盖', (b) => {
    const text = value.trim();
    if (text) b[key] = value;
    else delete b[key];
  });
}
</script>

<template>
  <section class="insp-section quiz-behavior" :data-open="open ? 'true' : 'false'">
    <div class="insp-section-title quiz-behavior-head">
      <span>答题行为</span>
      <button
        type="button"
        class="behavior-toggle"
        :aria-expanded="open"
        :aria-label="open ? '收起答题行为' : '展开答题行为'"
        @click="open = !open"
      >
        {{ open ? '收起' : '展开' }}
      </button>
    </div>
    <div class="insp-section-body">
      <div class="behavior-summary" @click="open = !open">{{ summary }}</div>
      <!-- 行为标签：折叠时也能快速看到计分、必答、重做、提示与限时状态 -->
      <div class="behavior-flags">
        <span v-for="flag in behaviorFlags" :key="flag.label" class="behavior-flag" :class="`is-${flag.tone}`">{{ flag.label }}</span>
      </div>
      <template v-if="open">
        <!-- 尝试与揭示 -->
        <div class="field-grid behavior-row">
          <div class="field">
            <div class="field-label"><span>尝试次数</span></div>
            <NumberInput :model-value="behavior.attempts" :min="1" :max="3" :step="1" suffix="次" @update:model-value="(v) => patch('修改尝试次数', (b) => { b.attempts = Math.max(1, Math.min(3, Math.round(v))); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>分值权重</span></div>
            <NumberInput :model-value="behavior.scoreWeight" :min="0.25" :max="2" :step="0.05" :precision="2" suffix="倍" @update:model-value="(v) => patch('修改分值权重', (b) => { b.scoreWeight = Math.max(0.25, Math.min(2, v)); })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>限时秒数</span><em>{{ behavior.timeLimitSec > 0 ? '开启倒计时' : '不限时' }}</em></div>
          <NumberInput :model-value="behavior.timeLimitSec" :min="0" :max="600" :step="5" suffix="秒" @update:model-value="(v) => patch('修改限时秒数', (b) => { b.timeLimitSec = Math.max(0, Math.min(600, Math.round(v))); })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>思考窗秒数</span><em>{{ (behavior.thinkSec ?? 0) > 0 ? '先思考再作答' : '关闭' }}</em></div>
          <NumberInput :model-value="behavior.thinkSec ?? 0" :min="0" :max="60" :step="1" suffix="秒" @update:model-value="(v) => patch('修改思考窗秒数', (b) => { b.thinkSec = Math.max(0, Math.min(60, Math.round(v))); })" />
          <div class="field-hint">题目出现后先倒计时并置灰选项，可点「我准备好了」提前解锁；建议 5–12 秒且不超过限时。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>作答模式</span></div>
          <SegInput :model-value="behavior.mode ?? 'knowledge'" :options="modeOptions" @update:model-value="(v) => patch('修改作答模式', (b) => { b.mode = v as QuizBehavior['mode']; }, false)" />
          <div class="field-hint">预测 / 观点模式提交即锁定并写入结果变量，不判对错、不计正确率、不进错题回顾。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>揭示时机</span></div>
          <SegInput :model-value="behavior.revealMode ?? 'immediate'" :options="revealModeOptions" @update:model-value="(v) => patch('修改揭示时机', (b) => { b.revealMode = v as QuizBehavior['revealMode']; }, false)" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>提示冷却</span><em>{{ behavior.hintCooldownMs ?? 3000 }} ms</em></div>
          <NumberInput :model-value="behavior.hintCooldownMs ?? 3000" :min="0" :max="30000" :step="500" suffix="ms" @update:model-value="(v) => patch('修改提示冷却', (b) => { b.hintCooldownMs = Math.max(0, Math.min(30000, Math.round(v))); })" />
          <div class="field-hint">手动点击「提示」后的冷却时间（答错自动升级提示不受冷却限制）。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>回看讲解页</span></div>
          <SelectInput :model-value="behavior.reviewPageId ?? ''" :options="[{ value: '', label: '不提供回看入口' }, ...pageOptions]" @update:model-value="(v: string | number) => patch('修改回看讲解页', (b) => { const id = String(v); if (id) b.reviewPageId = id; else delete b.reviewPageId; }, false)" />
          <div class="field-hint">答错或揭示后显示「回看第 X 页」入口，点击跳转到该讲解页。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>错因标签</span></div>
          <TextInput :model-value="behavior.wrongCauseTag ?? ''" placeholder="如 概念混淆 / 单位换算" :maxlength="16" @update:model-value="(v) => patch('修改错因标签', (b) => { const tag = v.trim(); if (tag) b.wrongCauseTag = tag; else delete b.wrongCauseTag; })" />
          <div class="field-hint">写入错题回顾，用于按错因归类复盘。</div>
        </div>
        <div class="toggle-row insp-row-space">
          <span>分量判定（按空 / 选项 / 步骤给部分分）</span>
          <ToggleInput :model-value="behavior.partialCredit ?? false" label="切换分量判定" @update:model-value="(v) => patch('切换分量判定', (b) => { if (v) b.partialCredit = true; else delete b.partialCredit; }, false)" />
        </div>
        <div class="toggle-row insp-row-space">
          <span>计分（关闭后为练习/投票题）</span>
          <ToggleInput :model-value="behavior.scored" label="切换计分" @update:model-value="(v) => patch('切换计分', (b) => { b.scored = v; }, false)" />
        </div>
        <div class="toggle-row">
          <span>必答（计入完成度与正确率）</span>
          <ToggleInput :model-value="behavior.required" label="切换必答" @update:model-value="(v) => patch('切换必答', (b) => { b.required = v; }, false)" />
        </div>
        <div class="toggle-row">
          <span>答对后可重做</span>
          <ToggleInput :model-value="behavior.allowRetry" label="切换答对后可重做" @update:model-value="(v) => patch('切换答对后可重做', (b) => { b.allowRetry = v; }, false)" />
        </div>
        <div class="toggle-row">
          <span>答错自动展示下一级提示</span>
          <ToggleInput :model-value="behavior.autoHintAfterWrong" label="切换答错自动提示" @update:model-value="(v) => patch('切换答错自动提示', (b) => { b.autoHintAfterWrong = v; }, false)" />
        </div>
        <div class="toggle-row">
          <span>次数用尽后揭示答案</span>
          <ToggleInput :model-value="behavior.revealAnswer" label="切换揭示答案" @update:model-value="(v) => patch('切换揭示答案', (b) => { b.revealAnswer = v; }, false)" />
        </div>

        <!-- 提示阶梯 -->
        <div class="behavior-subhead">
          <span>提示阶梯（{{ hints.length }} / 3）</span>
          <button type="button" class="insp-link-btn" :disabled="hints.length >= 3" @click="addHint">+ 添加提示</button>
        </div>
        <div v-if="hints.length === 0" class="field-hint">暂无提示。添加后会在学生答错或点击「提示」时逐级展示，每条不超过 60 字。</div>
        <div v-for="(hint, index) in hints" :key="index" class="hint-item">
          <div class="hint-item-head">
            <span>第 {{ index + 1 }} 级提示</span>
            <em>{{ hint.length }}/60</em>
            <button type="button" class="hint-remove" title="删除该提示" aria-label="删除该提示" @click="removeHint(index)">
              <UiIcon name="close" :size="12" />
            </button>
          </div>
          <TextInput
            :model-value="hint"
            multiline
            :rows="2"
            placeholder="例如：先找出题目中的关键词…"
            :maxlength="60"
            @update:model-value="(v) => setHint(index, v)"
          />
          <div class="hint-kind-row">
            <span>提示类型</span>
            <div class="hint-kind-select">
              <SelectInput :model-value="hintKindAt(index)" :options="hintKindOptions" @update:model-value="(v: string | number) => setHintKind(index, String(v))" />
            </div>
          </div>
        </div>

        <!-- 文案覆盖 -->
        <div class="behavior-subhead"><span>文案覆盖（留空沿用节点原文）</span></div>
        <div class="field">
          <div class="field-label"><span>答对文案</span></div>
          <TextInput :model-value="behavior.correctText ?? ''" placeholder="留空沿用节点答对提示" :maxlength="40" @update:model-value="(v) => setOverride('correctText', v)" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>答错文案</span></div>
          <TextInput :model-value="behavior.wrongText ?? ''" placeholder="留空沿用节点答错提示" :maxlength="40" @update:model-value="(v) => setOverride('wrongText', v)" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>解析文案</span></div>
          <TextInput :model-value="behavior.explanation ?? ''" multiline placeholder="留空沿用节点答案解析" :maxlength="160" @update:model-value="(v) => setOverride('explanation', v)" />
        </div>
        <div class="field-hint">提示数量 0–3 条、每条 60 字以内；提示默认不扣分，可在项目设置 › 游戏化设置中调整提示扣分。</div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.quiz-behavior-head {
  margin-bottom: 0;
}
.behavior-toggle {
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: #fff;
  color: var(--text-2);
  font-size: 11px;
  cursor: pointer;
}
.behavior-toggle:hover {
  color: var(--text);
  border-color: #bfcfc8;
}
.behavior-summary {
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.6;
  cursor: pointer;
  padding: 2px 0 4px;
}
.behavior-row {
  margin-top: 8px;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-2);
}
.behavior-subhead {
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
.hint-item {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
}
.hint-item-head {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
  font-size: 11.5px;
  color: var(--text-2);
}
.hint-item-head em {
  margin-left: auto;
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
  font-family: var(--font-mono);
}
.hint-remove {
  width: 22px;
  height: 22px;
  margin-left: 6px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.hint-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
/* 视觉增强：可折叠摘要条 */
.behavior-toggle {
  transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease;
}
.behavior-toggle:hover {
  background: #f3f9f7;
  border-color: rgba(29, 92, 84, 0.34);
  color: var(--pine);
}
.behavior-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  margin-top: 2px;
  padding: 6px 10px;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
  transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}
.behavior-summary:hover {
  border-color: rgba(29, 92, 84, 0.28);
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.05);
}
.behavior-summary::after {
  content: "\25BE";
  flex: none;
  margin-left: 8px;
  font-size: 10px;
  color: var(--muted);
  transition: transform 0.16s ease;
}
.quiz-behavior[data-open="true"] .behavior-summary {
  border-color: rgba(29, 92, 84, 0.24);
  background: linear-gradient(180deg, #f3f9f7, #eef6f3);
}
.quiz-behavior[data-open="true"] .behavior-summary::after {
  transform: rotate(180deg);
}
.behavior-subhead {
  margin-top: 14px;
  padding-top: 12px;
}
.hint-item {
  padding: 10px;
  border-color: rgba(29, 92, 84, 0.14);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
}
.hint-remove {
  transition: background 0.14s ease, color 0.14s ease;
}
.behavior-flags {
  display: flex;
  flex-wrap: wrap;
  margin: 6px 0 2px;
}
.behavior-flag {
  height: 19px;
  padding: 0 6px;
  margin: 0 5px 4px 0;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--paper-2);
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 0.01em;
}
.behavior-flag.is-on {
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
}
.behavior-flag.is-warn {
  background: rgba(244, 183, 64, 0.22);
  color: #7a5600;
}
.hint-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.hint-kind-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
  font-size: 11px;
  color: var(--muted);
}
.hint-kind-select {
  flex: 1;
  min-width: 0;
  margin-left: 8px;
}
</style>
