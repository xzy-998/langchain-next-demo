<script setup lang="ts">
/**
 * 代码块节点专属属性：语言、文件名、代码内容、行号与换行选项、高亮行与外观样式。
 */
import { ref, watch } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { CodeBlockNode, CodeLanguage } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: CodeBlockNode }>();
const store = useEditorStore();

/** 修改代码块节点并记录历史 */
function set(label: string, fn: (n: CodeBlockNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'codeBlock') fn(n);
  }, { coalesce });
}

const languageOptions: { value: CodeLanguage; label: string }[] = [
  { value: 'plaintext', label: '纯文本' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'bash', label: 'Bash' },
  { value: 'sql', label: 'SQL' },
];

/** 代码最大长度 */
const CODE_MAX_LENGTH = 30000;

/** 高亮行输入框草稿，避免输入逗号时被即时解析结果回写打断 */
const highlightDraft = ref(props.node.highlightLines.join(', '));

/** 解析高亮行文本：支持逗号、中文逗号、顿号、空格与换行分隔，仅保留正整数并去重排序 */
function parseHighlightLines(raw: string): number[] {
  const result = new Set<number>();
  for (const token of raw.split(/[,，、\s]+/)) {
    if (!token) continue;
    const value = Number(token);
    if (Number.isInteger(value) && value > 0) result.add(value);
  }
  return [...result].sort((a, b) => a - b).slice(0, 200);
}

/** 代码内容修改：保留换行并限制最大长度 */
function setCode(value: string): void {
  set('编辑代码内容', (n) => {
    n.code = value.slice(0, CODE_MAX_LENGTH);
  });
}

/** 输入高亮行文本时解析并写入，解析结果未变化时保持草稿原样 */
function onHighlightInput(raw: string): void {
  highlightDraft.value = raw;
  const parsed = parseHighlightLines(raw);
  if (parsed.join(',') === props.node.highlightLines.join(',')) return;
  set('修改高亮行', (n) => {
    n.highlightLines = parsed;
  });
}

/** 节点切换或高亮行被撤销等外部操作改变时，同步刷新草稿 */
watch(
  () => props.node.highlightLines,
  (lines) => {
    if (parseHighlightLines(highlightDraft.value).join(',') !== lines.join(',')) {
      highlightDraft.value = lines.join(', ');
    }
  },
);
watch(
  () => props.node.id,
  () => {
    highlightDraft.value = props.node.highlightLines.join(', ');
  },
);

const styleColors: { key: 'background' | 'headerBg' | 'headerColor' | 'textColor' | 'lineNumberColor' | 'accent'; label: string }[] = [
  { key: 'background', label: '代码区背景' },
  { key: 'headerBg', label: '标题栏背景' },
  { key: 'headerColor', label: '标题栏文字' },
  { key: 'textColor', label: '代码文字颜色' },
  { key: 'lineNumberColor', label: '行号颜色' },
  { key: 'accent', label: '强调色' },
];

/** 修改代码块外观颜色 */
function setStyleColor(key: 'background' | 'headerBg' | 'headerColor' | 'textColor' | 'lineNumberColor' | 'accent', value: string): void {
  set('修改代码块配色', (n) => {
    n.style[key] = value;
  });
}

/** 修改代码块字号、行高、圆角与内边距 */
function setStyleNumber(key: 'fontSize' | 'lineHeight' | 'radius' | 'padding', value: number): void {
  set('修改代码块样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">代码内容</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>语言</span></div>
        <SelectInput
          :model-value="props.node.language"
          :options="languageOptions"
          @update:model-value="(v) => set('修改代码语言', (n) => { n.language = v as CodeLanguage; }, false)"
        />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>文件名</span></div>
        <TextInput :model-value="props.node.filename" placeholder="如 example.js" :maxlength="80" @update:model-value="(v) => set('修改文件名', (n) => { n.filename = v; })" />
        <div class="field-hint">显示在代码块顶部标题栏左侧。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>代码</span><em>{{ props.node.code.length }} / {{ CODE_MAX_LENGTH }}</em></div>
        <TextInput
          :model-value="props.node.code"
          multiline
          :rows="8"
          :maxlength="CODE_MAX_LENGTH"
          placeholder="输入代码内容，支持回车换行"
          @update:model-value="setCode"
        />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">显示选项</div>
    <div class="insp-section-body">
      <div class="toggle-row">
        <span>显示顶部标题栏</span>
        <ToggleInput :model-value="props.node.showHeader" label="显示标题栏" @update:model-value="(v) => set('切换代码块标题栏', (n) => { n.showHeader = v; }, false)" />
      </div>
      <div class="toggle-row">
        <span>显示行号</span>
        <ToggleInput :model-value="props.node.showLineNumbers" label="显示行号" @update:model-value="(v) => set('切换代码块行号', (n) => { n.showLineNumbers = v; }, false)" />
      </div>
      <div class="toggle-row">
        <span>自动换行</span>
        <ToggleInput :model-value="props.node.wrap" label="切换代码自动换行" @update:model-value="(v) => set('切换代码换行', (n) => { n.wrap = v; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>高亮行号</span></div>
        <TextInput
          :model-value="highlightDraft"
          placeholder="如 1, 3, 5"
          @update:model-value="onHighlightInput"
        />
        <div class="field-hint">用逗号分隔行号，例如 1,3,5；输入会自动去重并升序排列。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>代码字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="8" :max="80" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('fontSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>行高倍数</span></div>
          <NumberInput :model-value="props.node.style.lineHeight" :min="0.8" :max="4" :step="0.05" :precision="2" @update:model-value="(v) => setStyleNumber('lineHeight', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="100" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('radius', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>内边距</span></div>
          <NumberInput :model-value="props.node.style.padding" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('padding', v)" />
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
.toggle-row + .toggle-row {
  margin-top: 4px;
}
</style>
