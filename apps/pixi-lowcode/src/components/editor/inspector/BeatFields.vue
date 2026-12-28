<script setup lang="ts">
/**
 * 节奏编排（Page.beat）属性区：启用开关、错峰步长、首屏预算、退场加速与 hero 焦点节点多选，
 * 并实时调用 compileBeatSchedule 展示首屏耗时、总时长与预算是否达标。
 */
import { computed } from 'vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { flattenNodes } from '@/shared/animation';
import { BEAT_DEFAULTS, compileBeatSchedule } from '@/shared/choreography';
import type { Page, PageBeat, SceneNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ page: Page }>();
const store = useEditorStore();

/** 当前页节奏编排配置（可能未创建） */
const beat = computed<PageBeat | undefined>(() => props.page.beat);

/** 节点显示名：优先名称，缺省回退为节点 ID */
function nodeLabel(node: SceneNode): string {
  return node.name || node.id;
}

/** 当前页带启用入场片段的节点，作为 hero 可选列表 */
const enterNodes = computed<SceneNode[]>(() => {
  return flattenNodes(props.page.nodes).filter((node) => node.animations.some((clip) => clip.enabled && clip.trigger === 'enter'));
});

/** 当前选中的 hero 节点 ID 列表 */
const heroIds = computed<string[]>(() => beat.value?.heroNodeIds ?? []);

/** 实时编排结果：仅供编辑器预览提示，不修改任何片段 */
const timeline = computed(() => compileBeatSchedule(props.page.nodes, props.page.beat, { reducedMotion: false }));

/** 实时摘要文案：首屏耗时 / 总时长 / 预算状态与压缩惩罚 */
const summary = computed(() => {
  const b = beat.value;
  if (!b || !b.enabled) return '';
  const result = timeline.value;
  const first = Math.round(result.firstScreenMs);
  const total = Math.round(result.totalMs);
  const over = result.tracks.length > 0 && result.firstScreenMs > b.firstScreenBudgetMs + 0.5;
  const parts = [`首屏 ${first}ms`, `总时长 ${(total / 1000).toFixed(1)} 秒`, over ? `超出预算 ${b.firstScreenBudgetMs}ms` : `预算 ${b.firstScreenBudgetMs}ms 内`];
  return parts.join(' · ');
});

/** 首屏耗时占预算的百分比（进度条显示用，超过 100% 时钳制为满格并由 is-over 样式提示） */
const firstScreenPercent = computed(() => {
  const budget = beat.value?.firstScreenBudgetMs ?? 0;
  if (budget <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((timeline.value.firstScreenMs / budget) * 100)));
});

/** 编排惩罚说明：步长压缩 / 单段钳制 / 预算封顶时给出中文提示 */
const penaltyText = computed(() => {
  const result = timeline.value;
  if (!beat.value?.enabled || result.penalties.length === 0) return '';
  const names: Record<string, string> = {
    'stagger-compressed': '错峰步长已自动压缩',
    'segment-clamped': '单段时长已按 100–450ms 钳制',
    'budget-capped': '首屏片段已压缩至预算内',
  };
  return result.penalties.map((key) => names[key] ?? key).join('；');
});

/** 修改当前页（带 ID 守卫，避免异步切换页面时写到别的页） */
function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const target = props.page;
  store.updateCurrentPage(label, (p) => {
    if (p.id === target.id) fn(p);
  }, { coalesce });
}

/** 创建默认节奏编排配置对象 */
function defaultBeat(): PageBeat {
  return { enabled: true, staggerMs: BEAT_DEFAULTS.staggerMs, firstScreenBudgetMs: BEAT_DEFAULTS.firstScreenBudgetMs, exitAcceleration: BEAT_DEFAULTS.exitAcceleration };
}

/** 启用或关闭节奏编排 */
function toggleBeat(enabled: boolean): void {
  apply('切换节奏编排', (p) => {
    if (!p.beat) p.beat = { ...defaultBeat(), enabled };
    else p.beat.enabled = enabled;
  }, false);
}

/** 修改节奏编排字段 */
function patchBeat(label: string, patch: Partial<PageBeat>, coalesce = true): void {
  apply(label, (p) => {
    if (!p.beat) p.beat = defaultBeat();
    Object.assign(p.beat, patch);
  }, coalesce);
}

/** 切换 hero 节点：全部取消时删除字段，回退为「首个有入场片段的节点」 */
function toggleHero(nodeId: string): void {
  apply('设置节奏焦点节点', (p) => {
    if (!p.beat) p.beat = defaultBeat();
    const current = p.beat.heroNodeIds ?? [];
    const next = current.includes(nodeId) ? current.filter((id) => id !== nodeId) : [...current, nodeId];
    if (next.length > 0) p.beat.heroNodeIds = next;
    else delete p.beat.heroNodeIds;
  }, false);
}
</script>

<template>
  <section class="insp-section beat-fields">
    <div class="insp-section-title">
      <span>节奏编排</span>
      <ToggleInput :model-value="!!beat?.enabled" label="启用节奏编排" @update:model-value="toggleBeat" />
    </div>
    <div class="insp-section-body">
      <template v-if="beat?.enabled">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>错峰步长</span></div>
            <NumberInput :model-value="beat.staggerMs" :min="30" :max="80" :step="5" suffix="ms" @update:model-value="(v) => patchBeat('修改错峰步长', { staggerMs: Math.max(30, Math.min(80, Math.round(v))) })" />
          </div>
          <div class="field">
            <div class="field-label"><span>首屏预算</span></div>
            <NumberInput :model-value="beat.firstScreenBudgetMs" :min="300" :max="2000" :step="50" suffix="ms" @update:model-value="(v) => patchBeat('修改首屏预算', { firstScreenBudgetMs: Math.max(300, Math.min(2000, Math.round(v))) })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>退场加速</span><em>{{ Math.round(beat.exitAcceleration * 100) }}%</em></div>
          <NumberInput :model-value="beat.exitAcceleration" :min="0.6" :max="0.75" :step="0.01" :precision="2" @update:model-value="(v) => patchBeat('修改退场加速', { exitAcceleration: Math.max(0.6, Math.min(0.75, v)) })" />
          <div class="field-hint">退场单段时长相对入场时长的倍率（0.60–0.75），数值越小退场越快。</div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>hero 焦点节点</span><em>{{ heroIds.length > 0 ? `已选 ${heroIds.length} 个` : '默认首个' }}</em></div>
          <div v-if="enterNodes.length === 0" class="field-hint">本页暂无启用入场动画的节点。</div>
          <div v-else class="hero-list">
            <button
              v-for="node in enterNodes"
              :key="node.id"
              type="button"
              class="hero-chip"
              :class="{ 'is-active': heroIds.includes(node.id) }"
              :aria-pressed="heroIds.includes(node.id)"
              @click="toggleHero(node.id)"
            >
              {{ nodeLabel(node) }}
            </button>
          </div>
          <div class="field-hint">hero 节点在同拍内固定最先入场并优先占用首屏预算；不选择时默认取首个有入场片段的节点。</div>
        </div>
        <div class="beat-summary" :class="{ 'is-over': timeline.tracks.length > 0 && timeline.firstScreenMs > beat.firstScreenBudgetMs + 0.5 }">
          <strong>{{ summary }}</strong>
          <!-- 首屏耗时 / 预算占比条 -->
          <div class="beat-meter" aria-hidden="true"><span :style="{ width: `${firstScreenPercent}%` }"></span></div>
          <span>{{ timeline.tracks.length }} 个入场片段 · {{ timeline.beats.length }} 拍</span>
          <em v-if="penaltyText">{{ penaltyText }}</em>
        </div>
        <div class="field-hint">开启后时间线面板按拍显示错峰后的起点；首屏超出预算时会自动压缩步长与单段时长。</div>
      </template>
      <div v-else class="field-hint">
        未启用节奏编排：本页按各入场片段原有的延迟与时长顺序播放。启用后会把同一延迟锚点的片段归为一拍，拍内按步长错峰并保证首屏在预算内完成。
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.hero-list {
  display: flex;
  flex-wrap: wrap;
  max-height: 132px;
  overflow-y: auto;
  padding: 2px 0;
}
.hero-chip {
  height: 24px;
  max-width: 100%;
  padding: 0 8px;
  margin: 0 5px 5px 0;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  color: var(--text-2);
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.hero-chip:hover {
  border-color: #bfcfc8;
  color: var(--text);
}
.hero-chip.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #fff;
}
.beat-summary {
  display: flex;
  flex-direction: column;
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--paper);
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--text-2);
}
.beat-summary strong {
  font-size: 12px;
  color: var(--pine);
}
.beat-summary.is-over strong {
  color: var(--danger);
}
.beat-summary span {
  color: var(--muted);
}
.beat-summary em {
  font-style: normal;
  color: #b97b0a;
}
/* 视觉增强：节奏摘要卡与 hero 芯片 */
.hero-chip {
  transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease, transform 0.12s ease;
}
.hero-chip:hover {
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.06);
  transform: translateY(-1px);
}
.hero-chip.is-active {
  background: linear-gradient(180deg, #174540, #0f2e2b);
  border-color: var(--pine);
  box-shadow: 0 2px 8px rgba(8, 22, 20, 0.22);
}
.beat-summary {
  padding: 10px 11px;
  border: 1px solid rgba(29, 92, 84, 0.12);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f4f9f7);
}
.beat-summary.is-over {
  border-color: rgba(214, 69, 53, 0.3);
  background: linear-gradient(180deg, #fff9f8, #fff2f0);
}
.beat-meter {
  height: 6px;
  margin: 6px 0 5px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.1);
  overflow: hidden;
}
.beat-meter span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--mint), #2b8f82);
  transition: width 0.18s ease;
}
.beat-summary.is-over .beat-meter span {
  background: linear-gradient(90deg, #ff9b82, var(--danger));
}
</style>
