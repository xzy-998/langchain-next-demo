<script setup lang="ts">
/**
 * 选择题节点专属属性：题干、选项与正确答案、单选/多选、判题模式、反馈文案、结果变量与外观样式。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import type { PollConfig, QuizChoiceNode, QuizOption } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: QuizChoiceNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: QuizChoiceNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'quizChoice') fn(n);
  }, { coalesce });
}

/** 全部页面选项（选项级跳页选择） */
const pageOptions = computed(() => (store.project?.pages ?? []).map((pg, index) => ({ value: pg.id, label: `${index + 1}. ${pg.name}` })));

/** 投票来源选项 */
const pollSourceOptions = [
  { value: 'preset', label: '预置票数（模拟班级）' },
  { value: 'live', label: '现场代录' },
  { value: 'self', label: '自选记录' },
];

/** 切换选项级跳页：选中「不跳转」时删除 nextPageId 字段 */
function setOptionNextPage(index: number, pageId: string): void {
  set('修改选项跳页', (n) => {
    const option = n.options[index];
    if (!option) return;
    if (pageId) option.nextPageId = pageId;
    else delete option.nextPageId;
  }, false);
}

/** 修改选项的干扰项反馈或误区说明 */
function setOptionFeedback(index: number, value: string): void {
  set('修改选项反馈', (n) => {
    const option = n.options[index];
    if (!option) return;
    if (value.trim()) option.feedback = value.slice(0, 80);
    else delete option.feedback;
  });
}

/** 切换结构化自解释模式（选项作为理由，不判对错不计分） */
function setReason(value: boolean): void {
  set('切换结构化自解释', (n) => {
    if (value) n.reason = true;
    else delete n.reason;
  }, false);
}

/** 切换投票模式：开启时补齐默认 PollConfig（预置票数与选项数一致），关闭时删除 poll 字段 */
function togglePoll(value: boolean): void {
  set('切换投票聚合', (n) => {
    if (value) {
      const poll: PollConfig = { source: 'preset', counts: n.options.map(() => 0), anonymous: true, revealMode: 'afterSubmit', resetOnEnter: true };
      n.poll = poll;
    } else {
      delete n.poll;
    }
  }, false);
}

/** 修改投票配置字段 */
function patchPoll(label: string, patch: Partial<PollConfig>, coalesce = true): void {
  set(label, (n) => {
    if (n.poll) Object.assign(n.poll, patch);
  }, coalesce);
}

/** 修改预置票数数组第 index 项 */
function setPollCount(index: number, count: number): void {
  set('修改预置票数', (n) => {
    if (!n.poll) return;
    const counts = n.options.map((_, i) => Math.max(0, Math.round(n.poll?.counts?.[i] ?? 0)));
    counts[index] = Math.max(0, Math.min(9999, Math.round(count)));
    n.poll.counts = counts;
  });
}

/** 可用于回写答题结果的变量选项 */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

function setOptionText(index: number, text: string): void {
  set('修改选项文字', (n) => {
    const option = n.options[index];
    if (option) option.text = text;
  });
}

/** 切换选项的正确状态：单选时互斥，多选时独立切换 */
function toggleCorrect(index: number): void {
  set('设置正确答案', (n) => {
    const option = n.options[index];
    if (!option) return;
    if (n.multi) {
      option.correct = !option.correct;
    } else {
      const next = !option.correct;
      n.options.forEach((item, i) => {
        item.correct = i === index ? next : false;
      });
    }
  }, false);
}

function addOption(): void {
  set('添加选项', (n) => {
    if (n.options.length >= 6) return;
    const option: QuizOption = { id: createId('opt'), text: `选项 ${String.fromCharCode(65 + n.options.length)}`, correct: false };
    n.options.push(option);
  }, false);
}

function removeOption(index: number): void {
  set('删除选项', (n) => {
    if (n.options.length <= 2) return;
    n.options.splice(index, 1);
  }, false);
}

/** 切换多选模式时，如关闭多选只保留第一个正确选项 */
function setMulti(value: boolean): void {
  set('切换多选模式', (n) => {
    n.multi = value;
    if (!value) {
      let kept = false;
      for (const option of n.options) {
        if (option.correct && !kept) kept = true;
        else option.correct = false;
      }
    }
  }, false);
}

const styleRows: { key: keyof QuizChoiceNode['style']; label: string }[] = [
  { key: 'questionColor', label: '题干文字' },
  { key: 'textColor', label: '选项文字' },
  { key: 'cardBg', label: '卡片背景' },
  { key: 'cardBorder', label: '卡片边框' },
  { key: 'optionBg', label: '选项背景' },
  { key: 'optionHoverBg', label: '选项悬停' },
  { key: 'accent', label: '强调色' },
  { key: 'correctColor', label: '正确提示色' },
  { key: 'wrongColor', label: '错误提示色' },
];

function setStyleColor(key: keyof QuizChoiceNode['style'], value: string): void {
  set('修改选择题配色', (n) => {
    (n.style[key] as string) = value;
  });
}

function setStyleNumber(key: 'fontSize' | 'questionSize' | 'radius', value: number): void {
  set('修改选择题样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">题目</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>题号前缀</span></div>
        <TextInput :model-value="props.node.prefix" placeholder="如 随堂练习" :maxlength="16" @update:model-value="(v) => set('修改题号前缀', (n) => { n.prefix = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>题干</span></div>
        <TextInput :model-value="props.node.question" multiline placeholder="输入题目内容" @update:model-value="(v) => set('编辑题干', (n) => { n.question = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>选项（{{ props.node.options.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.options.length >= 6" @click="addOption">+ 添加选项</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(option, index) in props.node.options" :key="option.id" class="opt-item">
        <div class="opt-row">
          <button
            type="button"
            class="opt-correct"
            :class="{ 'is-correct': option.correct }"
            :title="option.correct ? '当前为正确选项，点击取消' : '设为正确选项'"
            :aria-pressed="option.correct"
            @click="toggleCorrect(index)"
          >
            <span class="opt-letter">{{ String.fromCharCode(65 + index) }}</span>
            <span class="opt-mark"><UiIcon v-if="option.correct" name="check" :size="12" :stroke-width="3" /></span>
          </button>
          <div class="opt-text">
            <TextInput :model-value="option.text" placeholder="选项内容" :maxlength="40" @update:model-value="(v) => setOptionText(index, v)" />
          </div>
          <button type="button" class="opt-remove" :disabled="props.node.options.length <= 2" title="删除该选项" aria-label="删除该选项" @click="removeOption(index)">×</button>
        </div>
        <div class="opt-extra">
          <div class="opt-extra-field">
            <span class="opt-extra-label">干扰项反馈 / 误区</span>
            <TextInput :model-value="option.feedback ?? ''" placeholder="选错时的一句纠正说明（留空回落解析）" :maxlength="80" @update:model-value="(v) => setOptionFeedback(index, v)" />
          </div>
          <div class="opt-extra-field opt-extra-page">
            <span class="opt-extra-label">选中后跳页</span>
            <SelectInput :model-value="option.nextPageId ?? ''" :options="[{ value: '', label: '不跳转' }, ...pageOptions]" @update:model-value="(v) => setOptionNextPage(index, String(v))" />
          </div>
        </div>
      </div>
      <div class="field-hint">点击左侧字母徽标可切换该选项是否为正确答案（绿色对勾）。</div>
      <div class="toggle-row insp-row-space">
        <span>允许多个正确答案</span>
        <ToggleInput :model-value="props.node.multi" label="切换多选" @update:model-value="setMulti" />
      </div>
      <div class="insp-row-space">
        <div class="field-label"><span>判题方式</span></div>
        <SegInput
          :model-value="props.node.checkMode"
          :options="[
            { value: 'instant', label: '即时判题' },
            { value: 'submit', label: '点击提交' },
          ]"
          @update:model-value="(v) => set('修改判题方式', (n) => { n.checkMode = v as QuizChoiceNode['checkMode']; }, false)"
        />
      </div>
      <div class="toggle-row insp-row-space">
        <span>结构化自解释（选项为理由，不判对错不计分）</span>
        <ToggleInput :model-value="!!props.node.reason" label="切换结构化自解释" @update:model-value="setReason" />
      </div>
      <div class="field-hint">开启后选中任意理由即展示对应说明（取自该选项的「干扰项反馈 / 误区」），可改选，仅首次上报；在「答题行为 → 作答模式」中也可切换观点 / 预测模式。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>投票聚合</span>
      <ToggleInput :model-value="!!props.node.poll" label="启用投票聚合" @update:model-value="togglePoll" />
    </div>
    <div v-if="props.node.poll" class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>票数来源</span></div>
        <SelectInput :model-value="props.node.poll.source" :options="pollSourceOptions" @update:model-value="(v) => patchPoll('修改投票来源', { source: v as PollConfig['source'] }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>揭示时机</span></div>
        <SegInput
          :model-value="props.node.poll.revealMode"
          :options="[
            { value: 'afterSubmit', label: '投票后揭示' },
            { value: 'always', label: '始终显示' },
          ]"
          @update:model-value="(v) => patchPoll('修改投票揭示时机', { revealMode: v as PollConfig['revealMode'] }, false)"
        />
      </div>
      <div v-if="props.node.poll.source === 'preset'" class="field insp-row-space">
        <div class="field-label"><span>预置票数（模拟班级，逐项）</span></div>
        <div class="poll-counts">
          <div v-for="(option, index) in props.node.options" :key="option.id" class="poll-count-row">
            <span class="poll-count-label">{{ String.fromCharCode(65 + index) }} · {{ option.text.slice(0, 8) || '选项' }}</span>
            <NumberInput :model-value="props.node.poll.counts?.[index] ?? 0" :min="0" :max="9999" :step="1" @update:model-value="(v) => setPollCount(index, v)" />
          </div>
        </div>
        <div class="field-hint">进入页面后加载预置票数并显著标注「模拟班级（离线模拟）」，不产生任何在线请求。</div>
      </div>
      <div class="toggle-row insp-row-space">
        <span>匿名展示（离线默认匿名）</span>
        <ToggleInput :model-value="props.node.poll.anonymous !== false" label="切换匿名展示" @update:model-value="(v) => patchPoll('切换匿名展示', { anonymous: v }, false)" />
      </div>
      <div class="toggle-row">
        <span>进入页面时重置票数</span>
        <ToggleInput :model-value="props.node.poll.resetOnEnter !== false" label="切换进入重置票数" @update:model-value="(v) => patchPoll('切换进入重置票数', { resetOnEnter: v }, false)" />
      </div>
      <div class="field-hint">投票题不判对错、不计分；票数写入 poll_&lt;前缀&gt;_round&lt;轮次&gt;_&lt;选项ID&gt; 及其 _total / _lead / _my 只读变量。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">反馈与解析</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>答对提示</span></div>
          <TextInput :model-value="props.node.correctText" placeholder="回答正确！" :maxlength="30" @update:model-value="(v) => set('修改答对提示', (n) => { n.correctText = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>答错提示</span></div>
          <TextInput :model-value="props.node.wrongText" placeholder="再想一想" :maxlength="30" @update:model-value="(v) => set('修改答错提示', (n) => { n.wrongText = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>答案解析</span></div>
        <TextInput :model-value="props.node.explanation" multiline placeholder="答题后展示的解析说明" @update:model-value="(v) => set('修改答案解析', (n) => { n.explanation = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>答题结果写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">可在「项目设置 → 变量」中新增变量；答对时写入 1，答错写入 0，便于后续页面用条件判断分支。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>题干字号</span></div>
        <NumberInput :model-value="props.node.style.questionSize" :min="12" :max="64" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('questionSize', v)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>选项字号</span></div>
        <NumberInput :model-value="props.node.style.fontSize" :min="10" :max="48" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('fontSize', v)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>圆角</span></div>
        <NumberInput :model-value="props.node.style.radius" :min="0" :max="120" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('radius', v)" />
      </div>
      <div v-for="row in styleRows" :key="row.key" class="field insp-row-space">
        <div class="field-label"><span>{{ row.label }}</span></div>
        <ColorInput :model-value="props.node.style[row.key] as string" @update:model-value="(v) => setStyleColor(row.key, v)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.opt-item {
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--line-soft);
}
.opt-row {
  display: flex;
  align-items: center;
}
.opt-extra {
  margin: 5px 0 0 58px;
}
.opt-extra-field {
  display: flex;
  align-items: center;
  margin-top: 4px;
}
.opt-extra-label {
  width: 92px;
  flex: none;
  font-size: 10.5px;
  color: var(--muted);
}
.opt-extra-field > :last-child {
  flex: 1;
  min-width: 0;
}
.poll-counts {
  display: flex;
  flex-wrap: wrap;
}
.poll-count-row {
  display: flex;
  align-items: center;
  width: 50%;
  margin-bottom: 5px;
  padding-right: 6px;
  box-sizing: border-box;
}
.poll-count-label {
  flex: 1;
  min-width: 0;
  margin-right: 6px;
  font-size: 11px;
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.poll-count-row > :last-child {
  width: 76px;
  flex: none;
}
.opt-correct {
  width: 52px;
  height: 28px;
  flex: none;
  margin-right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--paper-2);
  color: var(--text-2);
  cursor: pointer;
  padding: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  transition: all 0.14s ease;
}
.opt-correct:hover {
  border-color: #9fc9a8;
}
.opt-correct.is-correct {
  background: linear-gradient(180deg, #22695f, #1d5c54);
  border-color: #174c45;
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 2px 6px rgba(29, 92, 84, 0.24);
}
.opt-letter {
  margin-right: 3px;
}
.opt-mark {
  width: 10px;
  font-size: 12px;
}
.opt-text {
  flex: 1;
  min-width: 0;
}
.opt-remove {
  width: 22px;
  height: 22px;
  flex: none;
  margin-left: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--faint);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.opt-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.opt-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  font-size: 12.5px;
  color: var(--text-2);
}
</style>
