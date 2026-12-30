<script setup lang="ts">
/**
 * 参数化游戏壳节点专属属性：玩法模式（打地鼠 / 记忆翻牌 / 序列复现）、标题与提示、目标轮数、限时、
 * 每次命中玩法分、完成变量、符号卡面与外观配色。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { GameShellNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: GameShellNode }>();
const store = useEditorStore();

/** 修改游戏壳节点属性（进入撤销历史） */
function set(label: string, fn: (n: GameShellNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'gameShell') fn(n);
  }, { coalesce });
}

/** 完成时写入累计命中数的变量选项 */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 卡面符号集合（逗号或空白分隔，3–12 个，每个 1–2 字或 emoji） */
function setSymbols(text: string): void {
  const list = text
    .split(/[,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12);
  set('修改游戏壳符号', (n) => {
    n.symbols = list.length >= 3 ? list : [...list, ...['🍎', '🍊', '🍇']].slice(0, 3);
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">游戏壳</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>玩法模式</span></div>
        <SegInput
          :model-value="props.node.mode"
          :options="[
            { value: 'whack', label: '打地鼠' },
            { value: 'memory', label: '记忆翻牌' },
            { value: 'sequence', label: '序列复现' },
          ]"
          @update:model-value="(v) => set('切换游戏壳模式', (n) => { n.mode = v as GameShellNode['mode']; }, false)"
        />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标题</span></div>
        <TextInput :model-value="props.node.title" placeholder="如 打地鼠 · 口算闯关" :maxlength="24" @update:model-value="(v) => set('修改游戏壳标题', (n) => { n.title = v.slice(0, 24); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示语</span></div>
        <TextInput :model-value="props.node.prompt" multiline placeholder="玩法说明（可选）" :maxlength="80" @update:model-value="(v) => set('修改游戏壳提示', (n) => { n.prompt = v.slice(0, 80); })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>目标轮数</span></div>
          <NumberInput :model-value="props.node.rounds" :min="3" :max="12" :step="1" suffix="轮" @update:model-value="(v) => set('修改游戏壳轮数', (n) => { n.rounds = Math.max(3, Math.min(12, Math.round(v))); })" />
        </div>
        <div class="field">
          <div class="field-label"><span>单轮限时（0 = 不限时）</span></div>
          <NumberInput :model-value="props.node.roundSec" :min="0" :max="120" :step="5" suffix="秒" @update:model-value="(v) => set('修改游戏壳限时', (n) => { n.roundSec = Math.max(0, Math.min(120, Math.round(v))); })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>每次命中玩法分</span></div>
        <NumberInput :model-value="props.node.pointsPerHit" :min="1" :max="10" :step="1" suffix="分" @update:model-value="(v) => set('修改游戏壳分值', (n) => { n.pointsPerHit = Math.max(1, Math.min(10, Math.round(v))); })" />
        <div class="field-hint">通过 reportOutcome（source: game，modeLabel 去重）计入玩法分与连击，不进入正确率分母。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>完成写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改游戏壳变量', (n) => { n.variableName = String(v); }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>完成文案</span></div>
        <TextInput :model-value="props.node.doneText" placeholder="全部完成！" :maxlength="16" @update:model-value="(v) => set('修改完成文案', (n) => { n.doneText = v.slice(0, 16); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>卡面符号（逗号或空格分隔，3–12 个）</span></div>
        <TextInput :model-value="props.node.symbols.join(', ')" placeholder="🍎, 🍊, 🍇, 🍋" :maxlength="120" @update:model-value="setSymbols" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">游戏壳外观</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>强调色</span></div>
        <ColorInput :model-value="props.node.style.accent" @update:model-value="(v) => set('修改游戏壳强调色', (n) => { n.style.accent = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>卡片背景</span></div>
        <ColorInput :model-value="props.node.style.cardBg" @update:model-value="(v) => set('修改游戏壳卡片背景', (n) => { n.style.cardBg = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>卡片边框</span></div>
        <ColorInput :model-value="props.node.style.cardBorder" @update:model-value="(v) => set('修改游戏壳边框', (n) => { n.style.cardBorder = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>文字颜色</span></div>
        <ColorInput :model-value="props.node.style.textColor" @update:model-value="(v) => set('修改游戏壳文字色', (n) => { n.style.textColor = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>圆角</span></div>
        <NumberInput :model-value="props.node.style.radius" :min="0" :max="48" :step="1" suffix="px" @update:model-value="(v) => set('修改游戏壳圆角', (n) => { n.style.radius = Math.max(0, Math.min(48, Math.round(v))); })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
