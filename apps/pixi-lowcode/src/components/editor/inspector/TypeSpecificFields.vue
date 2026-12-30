<script setup lang="ts">
/**
 * 按节点类型分发专属属性面板，并为分组节点提供说明与取消编组入口。
 */
import { computed } from 'vue';
import type {
  ButtonNode,
  ChartNode,
  CodeBlockNode,
  DrawBoardNode,
  EffectNode,
  FillBlankNode,
  FlipCardNode,
  GameShellNode,
  GroupNode,
  HotspotNode,
  IconNode,
  ImageNode,
  MatchingNode,
  ProgressNode,
  QuizChoiceNode,
  SceneNode,
  ShapeNode,
  SliderNode,
  SortableNode,
  StepperNode,
  TableNode,
  TabsNode,
  TextNode,
  TimerNode,
} from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import ButtonFields from './fields/ButtonFields.vue';
import ChartFields from './fields/ChartFields.vue';
import CodeBlockFields from './fields/CodeBlockFields.vue';
import DrawBoardFields from './fields/DrawBoardFields.vue';
import EffectFields from './fields/EffectFields.vue';
import GameShellFields from './fields/GameShellFields.vue';
import RevealMaskFields from './fields/RevealMaskFields.vue';
import FillBlankFields from './fields/FillBlankFields.vue';
import FlipCardFields from './fields/FlipCardFields.vue';
import HotspotFields from './fields/HotspotFields.vue';
import IconFields from './fields/IconFields.vue';
import ImageFields from './fields/ImageFields.vue';
import MatchingFields from './fields/MatchingFields.vue';
import ProgressFields from './fields/ProgressFields.vue';
import QuizFields from './fields/QuizFields.vue';
import QuizBehaviorFields from './QuizBehaviorFields.vue';
import ShapeFields from './fields/ShapeFields.vue';
import SliderFields from './fields/SliderFields.vue';
import SortableFields from './fields/SortableFields.vue';
import StepperFields from './fields/StepperFields.vue';
import TableFields from './fields/TableFields.vue';
import TabsFields from './fields/TabsFields.vue';
import TextFields from './fields/TextFields.vue';
import TimerFields from './fields/TimerFields.vue';

const props = defineProps<{ node: SceneNode }>();
const store = useEditorStore();

/** 分组节点的子元素数量与名称预览 */
const groupInfo = computed(() => {
  const node = props.node;
  if (node.type !== 'group') return null;
  const group = node as GroupNode;
  return { count: group.children.length, names: group.children.slice(0, 4).map((child) => child.name) };
});
</script>

<template>
  <TextFields v-if="props.node.type === 'text'" :node="props.node as TextNode" />
  <ShapeFields v-else-if="props.node.type === 'shape'" :node="props.node as ShapeNode" />
  <ImageFields v-else-if="props.node.type === 'image'" :node="props.node as ImageNode" />
  <IconFields v-else-if="props.node.type === 'icon'" :node="props.node as IconNode" />
  <ButtonFields v-else-if="props.node.type === 'button'" :node="props.node as ButtonNode" />
  <ChartFields v-else-if="props.node.type === 'chart'" :node="props.node as ChartNode" />
  <TableFields v-else-if="props.node.type === 'table'" :node="props.node as TableNode" />
  <ProgressFields v-else-if="props.node.type === 'progress'" :node="props.node as ProgressNode" />
  <HotspotFields v-else-if="props.node.type === 'hotspot'" :node="props.node as HotspotNode" />
  <FlipCardFields v-else-if="props.node.type === 'flipCard'" :node="props.node as FlipCardNode" />
  <template v-else-if="props.node.type === 'quizChoice'">
    <QuizFields :node="props.node as QuizChoiceNode" />
    <QuizBehaviorFields :node="props.node" />
  </template>
  <TabsFields v-else-if="props.node.type === 'tabs'" :node="props.node as TabsNode" />
  <TimerFields v-else-if="props.node.type === 'timer'" :node="props.node as TimerNode" />
  <EffectFields v-else-if="props.node.type === 'effect'" :node="props.node as EffectNode" />
  <StepperFields v-else-if="props.node.type === 'stepper'" :node="props.node as StepperNode" />
  <SliderFields v-else-if="props.node.type === 'slider'" :node="props.node as SliderNode" />
  <CodeBlockFields v-else-if="props.node.type === 'codeBlock'" :node="props.node as CodeBlockNode" />
  <template v-else-if="props.node.type === 'fillBlank'">
    <FillBlankFields :node="props.node as FillBlankNode" />
    <QuizBehaviorFields :node="props.node" />
  </template>
  <template v-else-if="props.node.type === 'sortable'">
    <SortableFields :node="props.node as SortableNode" />
    <QuizBehaviorFields :node="props.node" />
  </template>
  <template v-else-if="props.node.type === 'matching'">
    <MatchingFields :node="props.node as MatchingNode" />
    <QuizBehaviorFields :node="props.node" />
  </template>
  <DrawBoardFields v-else-if="props.node.type === 'drawBoard'" :node="props.node as DrawBoardNode" />
  <GameShellFields v-else-if="props.node.type === 'gameShell'" :node="props.node as GameShellNode" />

  <section v-else-if="props.node.type === 'group'" class="insp-section">
    <div class="insp-section-title">分组</div>
    <div class="insp-section-body">
      <div class="group-info">
        <div class="group-count">包含 {{ groupInfo?.count ?? 0 }} 个子元素</div>
        <div class="group-names">{{ groupInfo?.names.join('、') || '暂无子元素' }}{{ (groupInfo?.count ?? 0) > 4 ? ' 等' : '' }}</div>
      </div>
      <div class="field-hint">
        分组会作为一个整体参与动画与交互；在「图层」面板中可以展开分组并单独选中子元素编辑。取消编组后子元素恢复为独立节点，并保留当前的位置、旋转与缩放。
      </div>
      <button type="button" class="btn btn-sm btn-block" style="margin-top: 10px" @click="store.ungroupSelected()">
        取消编组
      </button>
    </div>
  </section>
  <!-- 任意节点通用的蒙层刮擦配置 -->
  <RevealMaskFields :node="props.node" />
</template>

<style scoped>
.group-info {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--paper-2);
}
.group-count {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.group-names {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.5;
}
/* 视觉增强：分组信息卡 */
.group-info {
  padding: 11px 12px;
  border: 1px solid rgba(29, 92, 84, 0.12);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f4f9f7);
}
.group-count {
  color: var(--pine);
}
</style>
