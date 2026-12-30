<script setup lang="ts">
/**
 * 分支图体检（BranchMap）：以 SVG 网格呈现项目页面跳转关系（情景角色着色、决策 / 结局标记），
 * 列出 branchGraph 体检告警，点击告警或节点可跳转到对应页面继续编辑。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { analyzeBranchGraph } from '@/shared/branchGraph';
import type { BranchGraphEdge, BranchGraphNode, BranchGraphWarning } from '@/shared/branchGraph';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

/** 体检结果：随项目页面与交互变化实时重算 */
const report = computed(() => analyzeBranchGraph(store.project ?? { pages: [] }));

/** 网格列数：每行 4 个节点，30 页模板共 8 行 */
const COLS = 4;
const CELL_W = 168;
const CELL_H = 62;
const NODE_W = 132;
const NODE_H = 34;

/** 画布尺寸 */
const canvas = computed(() => {
  const count = report.value.nodes.length;
  const rows = Math.max(1, Math.ceil(count / COLS));
  return { width: COLS * CELL_W + 16, height: rows * CELL_H + 16 };
});

/** 节点坐标（按页面顺序网格排布） */
const positions = computed(() => {
  const map = new Map<string, { x: number; y: number; cx: number; cy: number }>();
  report.value.nodes.forEach((node, index) => {
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    const x = 8 + col * CELL_W + (CELL_W - NODE_W) / 2;
    const y = 8 + row * CELL_H;
    map.set(node.id, { x, y, cx: x + NODE_W / 2, cy: y + NODE_H / 2 });
  });
  return map;
});

/** 将边转换为三次贝塞尔曲线路径：同列/同节点向上回绕，否则水平弧线 */
interface RenderEdge {
  key: string;
  path: string;
  label: string;
  lx: number;
  ly: number;
  crossRow: boolean;
}
const renderEdges = computed<RenderEdge[]>(() => {
  const list: RenderEdge[] = [];
  const seen = new Set<string>();
  report.value.edges.forEach((edge, index) => {
    const from = positions.value.get(edge.from);
    const to = positions.value.get(edge.to);
    if (!from || !to) return;
    const key = `${edge.from}->${edge.to}`;
    if (seen.has(key)) return;
    seen.add(key);
    const sameCol = Math.abs(from.x - to.x) < 1;
    const down = to.y >= from.y;
    let path: string;
    if (sameCol) {
      // 同列相连：从右侧绕出
      const sx = from.x + NODE_W;
      const sy = from.cy;
      const ex = to.x + NODE_W;
      const ey = to.cy;
      const bulge = 44;
      path = `M ${sx} ${sy} C ${sx + bulge} ${sy}, ${ex + bulge} ${ey}, ${ex} ${ey}`;
    } else {
      const sx = from.cx;
      const sy = down ? from.y + NODE_H : from.y;
      const ex = to.cx;
      const ey = down ? to.y : to.y + NODE_H;
      const midY = (sy + ey) / 2;
      path = `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
    }
    list.push({
      key: `${key}-${index}`,
      path,
      label: edge.label || edge.via,
      lx: (from.cx + to.cx) / 2,
      ly: sameCol ? (from.cy + to.cy) / 2 : (from.y + to.y + NODE_H) / 2,
      crossRow: true,
    });
  });
  return list;
});

/** 是否与当前页关联：用于高亮告警与节点 */
function isCurrent(nodeId: string | undefined): boolean {
  return !!nodeId && store.currentPage?.id === nodeId;
}

/** 页面角色徽标文字 */
function roleLabel(node: BranchGraphNode): string {
  if (node.role === 'decision') return '决策';
  if (node.role === 'ending') return node.endingTitle || node.endingId || '结局';
  if (node.role === 'scene') return '情景';
  return '';
}

/** 跳转到指定页面（按页面 ID 定位索引） */
function jumpTo(pageId: string | undefined): void {
  if (!pageId) return;
  const index = store.pages.findIndex((page) => page.id === pageId);
  if (index >= 0) store.setPage(index);
}

/** 告警等级中文前缀 */
function warningPrefix(warning: BranchGraphWarning): string {
  return warning.severity === 'warn' ? '提醒' : '提示';
}

/** 边的读屏/悬停说明 */
function edgeTitle(edge: BranchGraphEdge): string {
  return edge.label ? `${edge.via}：${edge.label}` : edge.via;
}
</script>

<template>
  <section class="branch-map">
    <!-- 体检告警列表：点击跳转到关联页面 -->
    <div v-if="report.warnings.length > 0" class="branch-warnings">
      <div v-for="(warning, index) in report.warnings" :key="index" class="branch-warning" :class="[`is-${warning.severity}`, { 'is-current': isCurrent(warning.pageId) }]">
        <button type="button" class="branch-warning-btn" :disabled="!warning.pageId" :title="warning.pageId ? '点击跳转到该页面' : ''" @click="jumpTo(warning.pageId)">
          <span class="branch-warning-tag">{{ warningPrefix(warning) }}</span>
          <span class="branch-warning-text">{{ warning.message }}</span>
          <UiIcon v-if="warning.pageId" name="chevronRight" :size="11" />
        </button>
      </div>
    </div>
    <div v-else class="branch-ok">
      <UiIcon name="check" :size="12" />
      <span>分支图体检通过：无死路、无不可达页面与异常环。</span>
    </div>

    <!-- SVG 关系图：网格排布 + 节点/边点击定位 -->
    <div class="branch-canvas">
      <svg :viewBox="`0 0 ${canvas.width} ${canvas.height}`" role="img" aria-label="项目页面跳转关系图">
        <g class="bm-edges">
          <path v-for="edge in renderEdges" :key="edge.key" :d="edge.path" fill="none" stroke="rgba(29, 92, 84, 0.3)" stroke-width="1.4" stroke-linecap="round" />
        </g>
        <g class="bm-nodes">
          <g
            v-for="node in report.nodes"
            :key="node.id"
            class="bm-node"
            :class="[`is-${node.role}`, { 'is-current': isCurrent(node.id), 'is-unreachable': report.unreachable.includes(node.id) }]"
            :transform="`translate(${positions.get(node.id)?.x ?? 0}, ${positions.get(node.id)?.y ?? 0})`"
            role="button"
            tabindex="0"
            @click="jumpTo(node.id)"
            @keydown.enter.prevent="jumpTo(node.id)"
            @keydown.space.prevent="jumpTo(node.id)"
          >
            <rect :width="NODE_W" :height="NODE_H" rx="8" />
            <text x="8" y="14" class="bm-node-index">{{ String(node.index + 1).padStart(2, '0') }}</text>
            <text x="8" y="27" class="bm-node-name">{{ node.name.slice(0, 8) }}</text>
            <text v-if="roleLabel(node)" x="8" y="27" text-anchor="end" transform="translate(116, 0)" class="bm-node-role">{{ roleLabel(node).slice(0, 4) }}</text>
          </g>
        </g>
      </svg>
    </div>
    <div class="branch-note">共 {{ report.nodes.length }} 页 · {{ report.edges.length }} 条跳转边 · {{ report.endings.length }} 个结局；点击节点或告警跳转到对应页面。</div>
  </section>
</template>

<style scoped>
.branch-map {
  padding: 8px 0 4px;
}
.branch-warnings {
  margin-bottom: 8px;
}
.branch-warning {
  margin-bottom: 5px;
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  background: var(--paper);
  transition: border-color 0.14s ease, background 0.14s ease;
}
.branch-warning.is-warn {
  border-color: rgba(185, 123, 10, 0.32);
  background: rgba(244, 183, 64, 0.08);
}
.branch-warning.is-current {
  border-color: var(--pine-3);
}
.branch-warning-btn {
  width: 100%;
  min-height: 30px;
  padding: 5px 7px;
  border: none;
  background: transparent;
  display: flex;
  align-items: flex-start;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  color: var(--text-2);
  font-size: 11px;
  line-height: 1.5;
}
.branch-warning-btn:disabled {
  cursor: default;
  opacity: 0.85;
}
.branch-warning-tag {
  flex: none;
  margin-right: 5px;
  padding: 1px 5px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  font-size: 9.5px;
  line-height: 1.4;
}
.branch-warning.is-warn .branch-warning-tag {
  background: rgba(185, 123, 10, 0.2);
  color: #7a5600;
}
.branch-warning-text {
  flex: 1;
  min-width: 0;
}
.branch-warning-btn > :last-child:not(.branch-warning-text) {
  flex: none;
  margin-left: 4px;
  color: var(--muted);
}
.branch-ok {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  padding: 6px 8px;
  border-radius: 8px;
  background: rgba(29, 92, 84, 0.07);
  color: var(--pine);
  font-size: 11px;
}
.branch-ok .ui-icon {
  margin-right: 5px;
}
.branch-canvas {
  max-height: 260px;
  overflow: auto;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: linear-gradient(180deg, #fbfdfc, #f6faf8);
}
.branch-canvas svg {
  display: block;
  width: 100%;
  height: auto;
}
.bm-node {
  cursor: pointer;
  outline: none;
}
.bm-node rect {
  fill: #ffffff;
  stroke: #cbdad3;
  stroke-width: 1;
}
.bm-node.is-scene rect {
  fill: #eef5fb;
  stroke: #a9c4de;
}
.bm-node.is-decision rect {
  fill: #fff5df;
  stroke: #e0b25a;
}
.bm-node.is-ending rect {
  fill: #eaf6ef;
  stroke: #7fb595;
}
.bm-node.is-current rect {
  stroke: var(--pine);
  stroke-width: 1.8;
}
.bm-node.is-unreachable rect {
  stroke-dasharray: 3 2;
  fill: #f4f4f4;
  stroke: #b9b9b9;
}
.bm-node:focus-visible rect {
  stroke: var(--gold);
  stroke-width: 2;
}
.bm-node-index {
  font-family: var(--font-mono);
  font-size: 7px;
  fill: #7c8f88;
}
.bm-node-name {
  font-size: 9.5px;
  fill: #1f3a35;
}
.bm-node-role {
  font-size: 7.5px;
  fill: #7c6a3e;
}
.bm-node.is-ending .bm-node-role {
  fill: #3a6d4d;
}
.branch-note {
  margin-top: 6px;
  font-size: 10.5px;
  color: var(--muted);
  line-height: 1.6;
}
</style>
