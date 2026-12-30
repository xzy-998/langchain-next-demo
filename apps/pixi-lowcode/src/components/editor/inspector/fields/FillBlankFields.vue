<script setup lang="ts">
/**
 * 填空题节点专属属性：题号前缀、题干、空格列表（标签/占位/答案/宽度）、
 * 词卡词库（可选点选填空）、反馈与解析、结果变量与外观样式。
 */
import { computed, ref, watch } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import type { FillBlankItem, FillBlankNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: FillBlankNode }>();
const store = useEditorStore();

/** 修改填空题节点并记录历史 */
function set(label: string, fn: (n: FillBlankNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'fillBlank') fn(n);
  }, { coalesce });
}

/** 可写入答题结果的变量选项（允许留空） */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 各空的答案输入框草稿，避免输入分隔符时被即时解析结果回写打断 */
const answersDrafts = ref<Record<string, string>>({});

/** 解析答案文本：支持逗号、中文逗号、顿号与换行分隔，去空去重并最多保留 8 个 */
function parseAnswers(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of raw.split(/[,，、\n\r]+/)) {
    const text = token.trim().slice(0, 300);
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(text);
    if (result.length >= 8) break;
  }
  return result;
}

/** 读取某空的答案编辑文本，无草稿时由已有答案数组拼接 */
function answersText(blank: FillBlankItem): string {
  const draft = answersDrafts.value[blank.id];
  return draft !== undefined ? draft : blank.answers.join(', ');
}

/** 输入答案文本时更新草稿并解析为答案数组写入节点 */
function onAnswersInput(blank: FillBlankItem, raw: string): void {
  answersDrafts.value[blank.id] = raw;
  const parsed = parseAnswers(raw);
  set('编辑备选答案', (n) => {
    const item = n.blanks.find((entry) => entry.id === blank.id);
    if (item) item.answers = parsed;
  });
}

/** 词库编辑草稿：避免输入分隔符时被即时解析结果回写打断 */
const bankDraft = ref<string | null>(null);

/** 解析词库文本：支持逗号、中文逗号、顿号与换行分隔，保留重复词（重复词可多次使用），最多 24 张、每张 30 字 */
function parseBank(raw: string): string[] {
  const result: string[] = [];
  for (const token of raw.split(/[,，、\n\r]+/)) {
    const text = token.trim().slice(0, 30);
    if (!text) continue;
    result.push(text);
    if (result.length >= 24) break;
  }
  return result;
}

/** 读取词库编辑文本，无草稿时由已有词库拼接 */
function bankText(): string {
  return bankDraft.value !== null ? bankDraft.value : (props.node.wordBank ?? []).join('、');
}

/** 输入词库文本时更新草稿并解析为词库数组写入节点 */
function onBankInput(raw: string): void {
  bankDraft.value = raw;
  set('编辑填空词库', (n) => {
    n.wordBank = parseBank(raw);
  });
}

/** 节点切换或被撤销等外部修改改变答案时，清理失效草稿以展示节点真实答案 */
watch(
  () => props.node.id,
  () => {
    answersDrafts.value = {};
    bankDraft.value = null;
  },
);

/** 词库被外部修改时清理失效草稿以展示节点真实词库 */
watch(
  () => (props.node.wordBank ?? []).join('\u0001'),
  (next) => {
    if (bankDraft.value !== null && parseBank(bankDraft.value).join('\u0001') !== next) {
      bankDraft.value = null;
    }
  },
);
watch(
  () => props.node.blanks.map((blank) => `${blank.id}:${blank.answers.join('\u0001')}`).join('\u0002'),
  () => {
    const aliveIds = new Set(props.node.blanks.map((blank) => blank.id));
    for (const key of Object.keys(answersDrafts.value)) {
      if (!aliveIds.has(key)) delete answersDrafts.value[key];
    }
    for (const blank of props.node.blanks) {
      const draft = answersDrafts.value[blank.id];
      if (draft !== undefined && parseAnswers(draft).join('\u0001') !== blank.answers.join('\u0001')) {
        delete answersDrafts.value[blank.id];
      }
    }
  },
);

/** 修改指定空格的局部字段 */
function patchBlank(index: number, patch: Partial<FillBlankItem>, label: string, coalesce = true): void {
  set(label, (n) => {
    const blank = n.blanks[index];
    if (blank) Object.assign(blank, patch);
  }, coalesce);
}

/** 在空格列表末尾追加一个默认空格 */
function addBlank(): void {
  set('添加空格', (n) => {
    if (n.blanks.length >= 12) return;
    n.blanks.push({
      id: createId('blank'),
      label: `第 ${n.blanks.length + 1} 空`,
      placeholder: '请输入答案',
      answers: [],
      width: 140,
    });
  }, false);
}

/** 删除指定空格并清理对应答案草稿 */
function removeBlank(index: number): void {
  if (props.node.blanks.length <= 1) return;
  const removed = props.node.blanks[index];
  set('删除空格', (n) => {
    if (n.blanks.length <= 1) return;
    n.blanks.splice(index, 1);
  }, false);
  if (removed) delete answersDrafts.value[removed.id];
}

const styleColors: {
  key:
    | 'questionColor'
    | 'textColor'
    | 'cardBg'
    | 'cardBorder'
    | 'inputBg'
    | 'inputBorder'
    | 'focusColor'
    | 'accent'
    | 'correctColor'
    | 'wrongColor';
  label: string;
}[] = [
  { key: 'questionColor', label: '题干文字' },
  { key: 'textColor', label: '正文文字' },
  { key: 'cardBg', label: '卡片背景' },
  { key: 'cardBorder', label: '卡片边框' },
  { key: 'inputBg', label: '输入框背景' },
  { key: 'inputBorder', label: '输入框边框' },
  { key: 'focusColor', label: '输入框聚焦色' },
  { key: 'accent', label: '强调色' },
  { key: 'correctColor', label: '正确提示色' },
  { key: 'wrongColor', label: '错误提示色' },
];

/** 修改填空题外观颜色 */
function setStyleColor(key: (typeof styleColors)[number]['key'], value: string): void {
  set('修改填空题配色', (n) => {
    n.style[key] = value;
  });
}

/** 修改填空题字号与圆角数值 */
function setStyleNumber(key: 'fontSize' | 'questionSize' | 'radius', value: number): void {
  set('修改填空题样式', (n) => {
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
        <TextInput :model-value="props.node.prefix" placeholder="如 随堂练习" :maxlength="60" @update:model-value="(v) => set('修改题号前缀', (n) => { n.prefix = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>题干</span></div>
        <TextInput :model-value="props.node.question" multiline :maxlength="2000" placeholder="输入题干内容，可换行" @update:model-value="(v) => set('编辑题干', (n) => { n.question = v; })" />
        <div class="field-hint">题干中的空格会按「空格列表」的顺序依次对应。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>空格（{{ props.node.blanks.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.blanks.length >= 12" @click="addBlank">+ 添加空格</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(blank, index) in props.node.blanks" :key="blank.id" class="blank-card">
        <div class="blank-card-head">
          <strong>空格 {{ index + 1 }}</strong>
          <button
            type="button"
            class="blank-remove"
            :disabled="props.node.blanks.length <= 1"
            title="删除该空格"
            aria-label="删除空格"
            @click="removeBlank(index)"
          >
            ×
          </button>
        </div>
        <div class="field">
          <div class="field-label"><span>空格名称</span></div>
          <TextInput :model-value="blank.label" placeholder="如 第 1 空" :maxlength="30" @update:model-value="(v) => patchBlank(index, { label: v }, '修改空格名称')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>占位提示</span></div>
          <TextInput :model-value="blank.placeholder" placeholder="输入框内的占位文字" :maxlength="40" @update:model-value="(v) => patchBlank(index, { placeholder: v }, '修改空格占位')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>正确答案</span><em>{{ blank.answers.length }} / 8</em></div>
          <TextInput
            :model-value="answersText(blank)"
            multiline
            :rows="2"
            :maxlength="1000"
            placeholder="多个答案用逗号或换行分隔，如：化学, 化学能"
            @update:model-value="(v) => onAnswersInput(blank, v)"
          />
          <div class="field-hint">匹配时忽略首尾空格与英文大小写，任意一个答案答对即视为正确。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>输入框宽度</span></div>
          <NumberInput :model-value="blank.width" :min="80" :max="600" :step="5" suffix="px" @update:model-value="(v) => patchBlank(index, { width: v }, '修改空格宽度')" />
        </div>
      </div>
      <div class="field-hint">最多 12 个空格，至少保留 1 个；每个空格最多设置 8 个可接受答案。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">词卡填空（可选）</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>词库内容</span><em>{{ (props.node.wordBank ?? []).length }} / 24</em></div>
        <TextInput
          :model-value="bankText()"
          multiline
          :rows="3"
          :maxlength="1200"
          placeholder="用逗号或换行分隔，如：光能、叶绿体、氧气、二氧化碳"
          @update:model-value="onBankInput"
        />
        <div class="field-hint">填写后运行时切换为词卡点选填空（隐藏键盘输入），词卡顺序会自动打乱；可加入干扰词。留空则保持键盘输入。</div>
      </div>
      <div class="toggle-row insp-row-space">
        <span>词卡可重复使用</span>
        <ToggleInput
          :model-value="props.node.wordBankReuse === true"
          label="切换词卡可重复使用"
          @update:model-value="(v) => set('切换词卡重复使用', (n) => { n.wordBankReuse = v; }, false)"
        />
      </div>
      <div class="field-hint">默认每张词卡只能使用一次，点已填的空位可取回词卡；勾选后可反复使用同一张词卡。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">反馈与解析</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>答对提示</span></div>
          <TextInput :model-value="props.node.correctText" placeholder="全部答对！" :maxlength="60" @update:model-value="(v) => set('修改答对提示', (n) => { n.correctText = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>答错提示</span></div>
          <TextInput :model-value="props.node.wrongText" placeholder="再想一想" :maxlength="60" @update:model-value="(v) => set('修改答错提示', (n) => { n.wrongText = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>答案解析</span></div>
        <TextInput :model-value="props.node.explanation" multiline :maxlength="2000" placeholder="答题后展示的解析说明" @update:model-value="(v) => set('修改答案解析', (n) => { n.explanation = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>答题结果写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">全部答对时写入 1，否则写入 0，便于后续页面用条件判断分支。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>题干字号</span></div>
          <NumberInput :model-value="props.node.style.questionSize" :min="8" :max="100" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('questionSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>正文字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="8" :max="80" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('fontSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('radius', v)" />
        </div>
      </div>
      <div v-for="row in styleColors" :key="row.key" class="field insp-row-space">
        <div class="field-label"><span>{{ row.label }}</span></div>
        <ColorInput :model-value="props.node.style[row.key]" @update:model-value="(v) => setStyleColor(row.key, v)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  font-size: 12.5px;
  color: var(--text-2);
}
.blank-card {
  padding: 9px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.blank-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.blank-card-head strong {
  font-size: 12px;
  color: var(--text-2);
}
.blank-remove {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--faint);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.blank-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.blank-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
