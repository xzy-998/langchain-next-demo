<script setup lang="ts">
/**
 * 文本节点专属属性：文字内容、字体字号、颜色对齐、行距字距、描边、底板与数字计数器配置。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import FillInput from '@/components/ui/FillInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { FONT_OPTIONS } from '@/shared/palette';
import type { FillStyle, TextNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: TextNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: TextNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'text') fn(n);
  }, { coalesce });
}

const fontOptions = computed(() => FONT_OPTIONS.map((font) => ({ value: font.value, label: font.label })));

const weightOptions = [
  { value: 300, label: '细体 300' },
  { value: 400, label: '常规 400' },
  { value: 500, label: '中等 500' },
  { value: 600, label: '半粗 600' },
  { value: 700, label: '粗体 700' },
  { value: 800, label: '特粗 800' },
  { value: 900, label: '黑体 900' },
];

const alignOptions = [
  { value: 'left', label: '左对齐' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '右对齐' },
];

const valignOptions = [
  { value: 'top', label: '顶部' },
  { value: 'middle', label: '居中' },
  { value: 'bottom', label: '底部' },
];

/** 是否启用数字计数器 */
const counterEnabled = computed({
  get: () => !!props.node.counter,
  set: (value: boolean) => set('切换数字计数器', (n) => {
    n.counter = value ? { from: 0, to: 100, decimals: 0, separator: true, prefix: '', suffix: '' } : null;
  }, false),
});

/** 页面背景色（用于提示底板留空时的视觉关系） */
const bgType = computed<string>({
  get: () => props.node.background.type,
  set: (value: string) => set('修改文字底板', (n) => { n.background.type = value as FillStyle['type']; }, false),
});
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">文字内容</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>文字</span><em>{{ props.node.text.length }} 字</em></div>
        <TextInput
          :model-value="props.node.text"
          multiline
          placeholder="输入文字内容，支持回车换行"
          @update:model-value="(v) => set('编辑文字', (n) => { n.text = v; })"
        />
        <div class="field-hint">也可以双击画布上的文字直接编辑。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">字体与排版</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>字体</span></div>
        <SelectInput :model-value="props.node.style.fontFamily" :options="fontOptions" @update:model-value="(v) => set('修改字体', (n) => { n.style.fontFamily = String(v); }, false)" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="6" :max="400" :step="1" suffix="px" @update:model-value="(v) => set('修改字号', (n) => { n.style.fontSize = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>字重</span></div>
          <SelectInput :model-value="props.node.style.fontWeight" :options="weightOptions" @update:model-value="(v) => set('修改字重', (n) => { n.style.fontWeight = Number(v); }, false)" />
        </div>
        <div class="field">
          <div class="field-label"><span>行高倍数</span></div>
          <NumberInput :model-value="props.node.style.lineHeight" :min="0.7" :max="4" :step="0.05" :precision="2" @update:model-value="(v) => set('修改行高', (n) => { n.style.lineHeight = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>字间距</span></div>
          <NumberInput :model-value="props.node.style.letterSpacing" :min="-20" :max="100" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => set('修改字间距', (n) => { n.style.letterSpacing = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>文字颜色</span></div>
        <ColorInput :model-value="props.node.style.color" @update:model-value="(v) => set('修改文字颜色', (n) => { n.style.color = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>斜体</span>
          <ToggleInput :model-value="props.node.style.italic" label="切换斜体" @update:model-value="(v) => set('切换斜体', (n) => { n.style.italic = v; }, false)" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>水平对齐</span></div>
        <SegInput :model-value="props.node.style.align" :options="alignOptions" @update:model-value="(v) => set('修改对齐', (n) => { n.style.align = v as TextNode['style']['align']; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>垂直对齐</span></div>
        <SegInput :model-value="props.node.style.valign" :options="valignOptions" @update:model-value="(v) => set('修改垂直对齐', (n) => { n.style.valign = v as TextNode['style']['valign']; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>自动换行</span>
          <ToggleInput :model-value="props.node.style.wrap" label="切换自动换行" @update:model-value="(v) => set('切换换行', (n) => { n.style.wrap = v; }, false)" />
        </div>
        <div class="field-hint">关闭后文字保持单行不换行，超出文本框时会被裁切。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">描边与内边距</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>描边宽度</span></div>
          <NumberInput :model-value="props.node.style.strokeWidth" :min="0" :max="40" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => set('修改文字描边', (n) => { n.style.strokeWidth = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>内边距</span></div>
          <NumberInput :model-value="props.node.padding" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => set('修改内边距', (n) => { n.padding = v; })" />
        </div>
      </div>
      <div v-if="props.node.style.strokeWidth > 0" class="field insp-row-space">
        <div class="field-label"><span>描边颜色</span></div>
        <ColorInput :model-value="props.node.style.strokeColor" @update:model-value="(v) => set('修改描边颜色', (n) => { n.style.strokeColor = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">底板背景</div>
    <div class="insp-section-body">
      <SegInput
        :model-value="bgType"
        :options="[
          { value: 'none', label: '无' },
          { value: 'solid', label: '纯色' },
          { value: 'linear', label: '渐变' },
        ]"
        @update:model-value="(v) => (bgType = String(v))"
      />
      <div v-if="props.node.background.type !== 'none'" class="insp-row-space">
        <FillInput :model-value="props.node.background" @update:model-value="(v) => set('修改底板填充', (n) => { n.background = v; })" />
        <div class="field insp-row-space">
          <div class="field-label"><span>底板圆角</span></div>
          <NumberInput :model-value="props.node.radius" :min="0" :max="400" :step="1" suffix="px" @update:model-value="(v) => set('修改底板圆角', (n) => { n.radius = v; })" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>数字计数器</span>
      <ToggleInput v-model="counterEnabled" label="启用数字计数器" />
    </div>
    <div v-if="props.node.counter" class="insp-section-body">
      <div class="field-hint insp-hint-top">启用后文本显示由起始值到目标值的数字，配合「数字滚动」动画预设（countProgress）实现滚动效果。</div>
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>起始值</span></div>
          <NumberInput :model-value="props.node.counter.from" :min="-1e9" :max="1e9" :step="1" @update:model-value="(v) => set('修改计数器', (n) => { if (n.counter) n.counter.from = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>目标值</span></div>
          <NumberInput :model-value="props.node.counter.to" :min="-1e9" :max="1e9" :step="1" @update:model-value="(v) => set('修改计数器', (n) => { if (n.counter) n.counter.to = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>小数位</span></div>
          <NumberInput :model-value="props.node.counter.decimals" :min="0" :max="6" :step="1" @update:model-value="(v) => set('修改计数器', (n) => { if (n.counter) n.counter.decimals = Math.round(v); })" />
        </div>
        <div class="field">
          <div class="field-label">
            <span>千分位逗号</span>
            <ToggleInput :model-value="props.node.counter.separator" label="切换千分位" @update:model-value="(v) => set('修改计数器', (n) => { if (n.counter) n.counter.separator = v; }, false)" />
          </div>
        </div>
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>前缀</span></div>
          <TextInput :model-value="props.node.counter.prefix" placeholder="如 ¥、约" :maxlength="12" @update:model-value="(v) => set('修改计数器', (n) => { if (n.counter) n.counter.prefix = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>后缀</span></div>
          <TextInput :model-value="props.node.counter.suffix" placeholder="如 %、亿元" :maxlength="12" @update:model-value="(v) => set('修改计数器', (n) => { if (n.counter) n.counter.suffix = v; })" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.insp-hint-top {
  margin-top: 0;
  margin-bottom: 8px;
}
</style>
