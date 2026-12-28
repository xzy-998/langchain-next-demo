<script setup lang="ts">
/**
 * 节点通用属性编辑：名称、位置尺寸、缩放旋转、不透明度、混合模式、阴影、滤镜与层级操作。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { BlendModeName, SceneNode } from '@/shared/types';
import { NODE_TYPE_LABELS } from '@/shared/defaults';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: SceneNode }>();
const store = useEditorStore();

function apply(label: string, fn: (n: SceneNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, fn, { coalesce });
}

/** 不透明度百分比显示 */
const opacityPercent = computed(() => Math.round(props.node.opacity * 100));

const blendOptions = [
  { value: 'normal', label: '正常' },
  { value: 'multiply', label: '正片叠底' },
  { value: 'screen', label: '滤色' },
  { value: 'overlay', label: '叠加' },
  { value: 'add', label: '相加（发光）' },
  { value: 'darken', label: '变暗' },
  { value: 'lighten', label: '变亮' },
];

const shadowEnabled = computed({
  get: () => props.node.shadow.enabled,
  set: (value: boolean) => apply('切换阴影', (n) => {
    n.shadow.enabled = value;
  }, false),
});

const shadowOpacity = computed(() => Math.round(props.node.shadow.opacity * 100));
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">基础</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>名称</span></div>
        <TextInput
          :model-value="props.node.name"
          placeholder="节点名称"
          :maxlength="40"
          @update:model-value="(v) => apply('重命名节点', (n) => { n.name = v || NODE_TYPE_LABELS[n.type]; })"
        />
      </div>
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>X 位置</span></div>
          <NumberInput :model-value="props.node.x" :step="1" :precision="0" suffix="px" @update:model-value="(v) => apply('修改位置', (n) => { n.x = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>Y 位置</span></div>
          <NumberInput :model-value="props.node.y" :step="1" :precision="0" suffix="px" @update:model-value="(v) => apply('修改位置', (n) => { n.y = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>宽度</span></div>
          <NumberInput :model-value="props.node.width" :min="8" :max="8000" :step="1" :precision="0" suffix="px" @update:model-value="(v) => apply('修改尺寸', (n) => { n.width = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>高度</span></div>
          <NumberInput :model-value="props.node.height" :min="8" :max="8000" :step="1" :precision="0" suffix="px" @update:model-value="(v) => apply('修改尺寸', (n) => { n.height = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>旋转</span></div>
          <NumberInput :model-value="props.node.rotation" :min="-360" :max="360" :step="1" :precision="1" suffix="°" @update:model-value="(v) => apply('修改旋转', (n) => { n.rotation = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>不透明度</span><em>{{ opacityPercent }}%</em></div>
          <NumberInput :model-value="opacityPercent" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => apply('修改不透明度', (n) => { n.opacity = Math.max(0, Math.min(1, v / 100)); })" />
        </div>
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>水平缩放</span></div>
          <NumberInput :model-value="props.node.scaleX" :min="0.05" :max="20" :step="0.05" :precision="2" @update:model-value="(v) => apply('修改缩放', (n) => { n.scaleX = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>垂直缩放</span></div>
          <NumberInput :model-value="props.node.scaleY" :min="0.05" :max="20" :step="0.05" :precision="2" @update:model-value="(v) => apply('修改缩放', (n) => { n.scaleY = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>混合模式</span></div>
        <SelectInput :model-value="props.node.blendMode" :options="blendOptions" @update:model-value="(v) => apply('修改混合模式', (n) => { n.blendMode = v as BlendModeName; })" />
      </div>
      <div class="insp-inline-actions">
        <button type="button" class="insp-mini-btn" :title="props.node.visible ? '在演示中隐藏此节点（编辑时半透明可见）' : '在演示中显示此节点'" @click="store.toggleNodeVisibility(props.node.id)">
          <UiIcon :name="props.node.visible ? 'eye' : 'eyeOff'" :size="14" />
          <span>{{ props.node.visible ? '显示中' : '已隐藏' }}</span>
        </button>
        <button type="button" class="insp-mini-btn" :class="{ 'is-on': props.node.locked }" title="锁定后画布上不可拖动与选中" @click="store.toggleNodeLock(props.node.id)">
          <UiIcon :name="props.node.locked ? 'lock' : 'unlock'" :size="14" />
          <span>{{ props.node.locked ? '已锁定' : '未锁定' }}</span>
        </button>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">层级顺序</div>
    <div class="insp-section-body">
      <div class="order-row">
        <button type="button" class="btn btn-sm order-btn" title="置于顶层（Shift+]）" @click="store.reorderNode(props.node.id, 'front')">
          <UiIcon name="chevronDown" :size="13" class="flip-icon" />
          <span>置顶</span>
        </button>
        <button type="button" class="btn btn-sm order-btn" title="上移一层（]）" @click="store.reorderNode(props.node.id, 'forward')">
          <UiIcon name="arrowUp" :size="13" />
          <span>上移</span>
        </button>
        <button type="button" class="btn btn-sm order-btn" title="下移一层（[）" @click="store.reorderNode(props.node.id, 'backward')">
          <UiIcon name="arrowDown" :size="13" />
          <span>下移</span>
        </button>
        <button type="button" class="btn btn-sm order-btn" title="置于底层（Shift+[）" @click="store.reorderNode(props.node.id, 'back')">
          <UiIcon name="chevronDown" :size="13" class="flip-icon" />
          <span>置底</span>
        </button>
      </div>
      <div class="insp-inline-actions">
        <button type="button" class="insp-mini-btn" title="创建副本（Ctrl+D）" @click="store.duplicateSelected()">
          <UiIcon name="duplicate" :size="14" />
          <span>创建副本</span>
        </button>
        <button type="button" class="insp-mini-btn is-danger" title="删除节点（Delete）" @click="store.deleteSelected()">
          <UiIcon name="trash" :size="14" />
          <span>删除</span>
        </button>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>投影</span>
      <ToggleInput v-model="shadowEnabled" label="启用投影" />
    </div>
    <div v-if="props.node.shadow.enabled" class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>阴影颜色</span></div>
        <ColorInput :model-value="props.node.shadow.color" @update:model-value="(v) => apply('修改投影颜色', (n) => { n.shadow.color = v; })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>模糊</span></div>
          <NumberInput :model-value="props.node.shadow.blur" :min="0" :max="120" :step="1" suffix="px" @update:model-value="(v) => apply('修改投影', (n) => { n.shadow.blur = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>不透明度</span></div>
          <NumberInput :model-value="shadowOpacity" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => apply('修改投影', (n) => { n.shadow.opacity = v / 100; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>水平偏移</span></div>
          <NumberInput :model-value="props.node.shadow.offsetX" :min="-120" :max="120" :step="1" suffix="px" @update:model-value="(v) => apply('修改投影', (n) => { n.shadow.offsetX = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>垂直偏移</span></div>
          <NumberInput :model-value="props.node.shadow.offsetY" :min="-120" :max="120" :step="1" suffix="px" @update:model-value="(v) => apply('修改投影', (n) => { n.shadow.offsetY = v; })" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">滤镜</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>模糊</span></div>
          <NumberInput :model-value="props.node.filters.blur" :min="0" :max="60" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => apply('修改滤镜', (n) => { n.filters.blur = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>亮度</span><em>{{ props.node.filters.brightness.toFixed(2) }}</em></div>
          <NumberInput :model-value="props.node.filters.brightness" :min="0" :max="3" :step="0.05" :precision="2" @update:model-value="(v) => apply('修改滤镜', (n) => { n.filters.brightness = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>饱和度</span><em>{{ props.node.filters.saturation.toFixed(2) }}</em></div>
          <NumberInput :model-value="props.node.filters.saturation" :min="0" :max="3" :step="0.05" :precision="2" @update:model-value="(v) => apply('修改滤镜', (n) => { n.filters.saturation = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>色相偏移</span></div>
          <NumberInput :model-value="props.node.filters.hue" :min="-180" :max="180" :step="5" suffix="°" @update:model-value="(v) => apply('修改滤镜', (n) => { n.filters.hue = v; })" />
        </div>
      </div>
      <div class="field-hint">模糊 0、亮度 1、饱和度 1、色相 0 为原始外观；动画中的滤镜属性会在此基础上叠加。</div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.insp-inline-actions {
  display: flex;
  margin-top: 10px;
}
.insp-mini-btn {
  flex: 1;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: #fff;
  color: var(--text-2);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  padding: 0 6px;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.insp-mini-btn + .insp-mini-btn {
  margin-left: 6px;
}
.insp-mini-btn .ui-icon {
  margin-right: 5px;
  flex: none;
}
.insp-mini-btn:hover {
  background: var(--paper-2);
  border-color: #c2d2cb;
  color: var(--text);
}
.insp-mini-btn.is-on {
  background: var(--pine);
  border-color: var(--pine);
  color: #f4b740;
}
.insp-mini-btn.is-danger:hover {
  background: var(--danger-soft);
  border-color: #e6b3aa;
  color: var(--danger);
}
.order-row {
  display: flex;
}
.order-btn {
  flex: 1;
  padding: 0 4px;
}
.order-btn + .order-btn {
  margin-left: 5px;
}
.order-btn .ui-icon {
  margin-right: 2px;
}
.flip-icon {
  transform: rotate(180deg);
}
</style>
