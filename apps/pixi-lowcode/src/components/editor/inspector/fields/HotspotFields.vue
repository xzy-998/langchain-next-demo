<script setup lang="ts">
/**
 * 热点节点专属属性：标签文字、提示内容、交互模式（普通提示 / 找一找）、颜色、标签方位、
 * 脉冲动画与气泡宽度。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { HotspotNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: HotspotNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: HotspotNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'hotspot') fn(n);
  }, { coalesce });
}

const posOptions = [
  { value: 'right', label: '右侧' },
  { value: 'left', label: '左侧' },
  { value: 'top', label: '上方' },
  { value: 'bottom', label: '下方' },
];

const modeOptions = [
  { value: 'info', label: '普通提示' },
  { value: 'find', label: '找一找' },
];
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">热点内容</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>标签文字</span></div>
        <TextInput :model-value="props.node.label" placeholder="如 点击查看" :maxlength="18" @update:model-value="(v) => set('修改热点标签', (n) => { n.label = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示说明</span><em>{{ props.node.tip.length }} 字</em></div>
        <TextInput :model-value="props.node.tip" multiline placeholder="点击热点后弹出的说明文字" @update:model-value="(v) => set('修改热点说明', (n) => { n.tip = v; })" />
        <div class="field-hint">在演示或预览中点击热点会弹出说明气泡，再次点击或点击空白处关闭。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>交互模式</span></div>
        <SegInput
          :model-value="props.node.mode ?? 'info'"
          :options="modeOptions"
          @update:model-value="(v) => set('切换热点交互模式', (n) => { n.mode = v as HotspotNode['mode']; }, false)"
        />
        <div class="field-hint">「找一找」模式下页面右上角显示发现进度：点中目标打勾计数，点中干扰项只给提示。</div>
      </div>
      <template v-if="(props.node.mode ?? 'info') === 'find'">
        <div class="toggle-row insp-row-space">
          <span>计为目标点</span>
          <ToggleInput
            :model-value="props.node.isTarget !== false"
            label="切换是否为目标点"
            @update:model-value="(v) => set('切换热点目标属性', (n) => { n.isTarget = v; }, false)"
          />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>找到后提示文案</span></div>
          <TextInput :model-value="props.node.foundTip ?? ''" placeholder="留空沿用上方提示说明" :maxlength="300" @update:model-value="(v) => set('修改找到后提示', (n) => { n.foundTip = v; })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>干扰项提示文案</span></div>
          <TextInput :model-value="props.node.wrongTip ?? ''" placeholder="点中非目标点时提示，如：这里不是隐患" :maxlength="300" @update:model-value="(v) => set('修改干扰项提示', (n) => { n.wrongTip = v; })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>找到后写入变量</span></div>
          <TextInput :model-value="props.node.variableName ?? ''" placeholder="可选，如 fire_hazard_socket" :maxlength="80" @update:model-value="(v) => set('修改热点变量', (n) => { n.variableName = v.trim(); })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>全部找到写入变量</span></div>
          <TextInput :model-value="props.node.allFoundVariable ?? ''" placeholder="可选，全部目标找到后写入 1" :maxlength="80" @update:model-value="(v) => set('修改全部找到变量', (n) => { n.allFoundVariable = v.trim(); })" />
        </div>
      </template>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>热点颜色</span></div>
        <ColorInput :model-value="props.node.color" @update:model-value="(v) => set('修改热点颜色', (n) => { n.color = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标签文字颜色</span></div>
        <ColorInput :model-value="props.node.labelColor" @update:model-value="(v) => set('修改热点标签颜色', (n) => { n.labelColor = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标签方位</span></div>
        <SegInput :model-value="props.node.labelPosition" :options="posOptions" @update:model-value="(v) => set('修改标签方位', (n) => { n.labelPosition = v as HotspotNode['labelPosition']; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>脉冲扩散动画</span>
          <ToggleInput :model-value="props.node.pulse" label="切换热点脉冲" @update:model-value="(v) => set('切换热点脉冲', (n) => { n.pulse = v; }, false)" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示气泡宽度</span></div>
        <NumberInput :model-value="props.node.tipWidth" :min="160" :max="640" :step="10" suffix="px" @update:model-value="(v) => set('修改气泡宽度', (n) => { n.tipWidth = v; })" />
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
</style>
