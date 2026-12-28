<script setup lang="ts">
/**
 * 项目设置 › 徽章与学习路径分区：徽章列表（图标、名称、描述、获得条件、隐藏）与学习路径节点
 * （标签、关联页面）的增删改；数量建议 5–10 枚徽章、5–7 个路径节点，由校验提示辅助把关。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import IconPickerField from '@/components/editor/inspector/IconPickerField.vue';
import { createDefaultGameSettings } from '@/shared/defaults';
import { createId } from '@/shared/ids';
import type { BadgeCriterion, BadgeDefinition, GameSettings, LearningPathNode, Project } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

/** 项目未启用游戏化时的只读默认值 */
const fallbackGame = createDefaultGameSettings();

/** 当前游戏化设置（未创建时展示默认值） */
const g = computed<GameSettings>(() => store.project?.settings?.game ?? fallbackGame);

/** 徽章数量上限 */
const MAX_BADGES = 10;
/** 学习路径节点数量上限 */
const MAX_PATH_NODES = 7;

/** 徽章获得条件选项 */
const CRITERION_OPTIONS: { value: BadgeCriterion['kind']; label: string }[] = [
  { value: 'completeAll', label: '完成全部必答题' },
  { value: 'firstTryAccuracy', label: '首答正确率达到指定比例' },
  { value: 'firstTryStreak', label: '首答连续答对指定题数' },
  { value: 'comboPeak', label: '最高连击达到指定数' },
  { value: 'noHintPerfect', label: '全程无提示全部答对' },
  { value: 'retryRecovery', label: '答错后重新答对指定题数' },
  { value: 'scoreAtLeast', label: '总分达到指定分数' },
  { value: 'hintFreeChapter', label: '指定章节全程未用提示' },
  { value: 'levelAtLeast', label: '等级达到指定级别' },
];

/** 项目页面下拉选项（学习路径关联页面与章节条件共用） */
const pageOptions = computed(() => (store.project?.pages ?? []).map((page, index) => ({ value: page.id, label: `${index + 1}. ${page.name}` })));

/** 修改游戏化设置并记录撤销历史 */
function patch(label: string, fn: (game: GameSettings, project: Project) => void, coalesce = true): void {
  store.updateGameSettings(label, fn, { coalesce });
}

/** 修改指定徽章 */
function patchBadge(badgeId: string, label: string, fn: (badge: BadgeDefinition) => void, coalesce = true): void {
  patch(label, (game) => {
    const badge = game.badges.items.find((item) => item.id === badgeId);
    if (badge) fn(badge);
  }, coalesce);
}

/** 添加一枚默认徽章（达到 10 枚上限后不再添加） */
function addBadge(): void {
  patch('添加徽章', (game) => {
    if (game.badges.items.length >= MAX_BADGES) return;
    const index = game.badges.items.length + 1;
    game.badges.items.push({
      id: createId('badge'),
      name: `徽章${index}`.slice(0, 8),
      description: '达成条件即可获得',
      icon: 'trophy',
      criterion: { kind: 'completeAll' },
    });
  }, false);
}

/** 删除指定徽章 */
function removeBadge(badgeId: string): void {
  patch('删除徽章', (game) => {
    const index = game.badges.items.findIndex((item) => item.id === badgeId);
    if (index >= 0) game.badges.items.splice(index, 1);
  }, false);
}

/** 按条件类型生成默认条件参数 */
function makeCriterion(kind: BadgeCriterion['kind']): BadgeCriterion {
  switch (kind) {
    case 'firstTryAccuracy':
      return { kind, min: 0.8 };
    case 'firstTryStreak':
      return { kind, count: 3 };
    case 'comboPeak':
      return { kind, count: 5 };
    case 'noHintPerfect':
      return { kind };
    case 'retryRecovery':
      return { kind, count: 1 };
    case 'scoreAtLeast':
      return { kind, points: 500 };
    case 'hintFreeChapter':
      return { kind, chapterId: pageOptions.value[0]?.value ?? '' };
    case 'levelAtLeast':
      return { kind, level: 3 };
    case 'completeAll':
    default:
      return { kind: 'completeAll' };
  }
}

/** 切换徽章条件类型 */
function setCriterion(badgeId: string, kind: BadgeCriterion['kind']): void {
  patchBadge(badgeId, '修改徽章条件类型', (badge) => {
    badge.criterion = makeCriterion(kind);
  }, false);
}

/** 修改指定徽章的条件参数 */
function patchCriterion(badgeId: string, label: string, fn: (criterion: BadgeCriterion) => void, coalesce = true): void {
  patchBadge(badgeId, label, (badge) => fn(badge.criterion), coalesce);
}

/** 读取章节条件关联的页面 ID（非章节条件返回空串） */
function chapterIdOf(criterion: BadgeCriterion): string {
  return criterion.kind === 'hintFreeChapter' ? criterion.chapterId : '';
}

/** 读取徽章条件参数的当前数值（百分比 / 次数 / 题数 / 分数 / 等级） */
function criterionValue(criterion: BadgeCriterion): number {
  switch (criterion.kind) {
    case 'firstTryAccuracy':
      return Math.round(criterion.min * 100);
    case 'firstTryStreak':
    case 'comboPeak':
    case 'retryRecovery':
      return criterion.count;
    case 'noHintPerfect':
      return criterion.minQuestions ?? 0;
    case 'scoreAtLeast':
      return criterion.points;
    case 'levelAtLeast':
      return criterion.level;
    default:
      return 0;
  }
}

/** 修改首答正确率门槛（入参为百分比，写入前转为 0.1–1） */
function setAccuracyMin(badgeId: string, percent: number): void {
  patchCriterion(badgeId, '修改徽章正确率门槛', (c) => {
    if (c.kind === 'firstTryAccuracy') c.min = Math.max(0.1, Math.min(1, percent / 100));
  });
}

/** 修改次数类条件阈值（连续答对 / 最高连击 / 挽回题数） */
function setCountThreshold(badgeId: string, value: number): void {
  patchCriterion(badgeId, '修改徽章次数条件', (c) => {
    if (c.kind === 'firstTryStreak' || c.kind === 'comboPeak' || c.kind === 'retryRecovery') {
      c.count = Math.max(1, Math.min(20, Math.round(value)));
    }
  });
}

/** 修改无提示全对的最少题数（0 表示不限制并删除该字段） */
function setMinQuestions(badgeId: string, value: number): void {
  patchCriterion(badgeId, '修改徽章题数要求', (c) => {
    if (c.kind !== 'noHintPerfect') return;
    const count = Math.max(0, Math.min(20, Math.round(value)));
    if (count > 0) c.minQuestions = count;
    else delete c.minQuestions;
  });
}

/** 修改总分条件的目标分数 */
function setScorePoints(badgeId: string, value: number): void {
  patchCriterion(badgeId, '修改徽章目标分数', (c) => {
    if (c.kind === 'scoreAtLeast') c.points = Math.max(10, Math.min(10000, Math.round(value)));
  });
}

/** 修改等级条件的目标等级 */
function setLevelTarget(badgeId: string, value: number): void {
  patchCriterion(badgeId, '修改徽章目标等级', (c) => {
    if (c.kind === 'levelAtLeast') c.level = Math.max(1, Math.min(10, Math.round(value)));
  });
}

/** 修改章节条件关联的页面 */
function setChapterId(badgeId: string, value: string): void {
  patchCriterion(badgeId, '修改徽章章节条件', (c) => {
    if (c.kind === 'hintFreeChapter') c.chapterId = value;
  }, false);
}

/** 修改条件类型（把下拉框原始值收窄为条件类型） */
function changeCriterionKind(badgeId: string, value: string | number): void {
  setCriterion(badgeId, value as BadgeCriterion['kind']);
}

/** 切换徽章是否隐藏（隐藏后达成前不显示条件） */
function setBadgeHidden(badgeId: string, hidden: boolean): void {
  patchBadge(badgeId, '切换隐藏徽章', (badge) => {
    if (hidden) badge.hidden = true;
    else delete badge.hidden;
  }, false);
}

/** 修改指定学习路径节点 */
function patchPathNode(nodeId: string, label: string, fn: (node: LearningPathNode) => void, coalesce = true): void {
  patch(label, (game) => {
    const node = game.learningPath.nodes.find((item) => item.id === nodeId);
    if (node) fn(node);
  }, coalesce);
}

/** 添加一个学习路径节点（默认关联第一个页面） */
function addPathNode(): void {
  patch('添加路径节点', (game) => {
    if (game.learningPath.nodes.length >= MAX_PATH_NODES) return;
    game.learningPath.nodes.push({
      id: createId('path'),
      label: `节点${game.learningPath.nodes.length + 1}`.slice(0, 6),
      pageId: pageOptions.value[0]?.value ?? '',
      required: true,
    });
  }, false);
}

/** 删除指定路径节点 */
function removePathNode(nodeId: string): void {
  patch('删除路径节点', (game) => {
    const index = game.learningPath.nodes.findIndex((item) => item.id === nodeId);
    if (index >= 0) game.learningPath.nodes.splice(index, 1);
  }, false);
}
</script>

<template>
  <section id="settings-badges" class="settings-section cfg-section">
    <h3 class="cfg-title">
      <span class="cfg-title-main">徽章与学习路径</span>
    </h3>

    <!-- 徽章 -->
    <div class="cfg-sub cfg-sub-first">
      <div class="cfg-subtitle">
        <span>徽章（{{ g.badges.items.length }} / {{ MAX_BADGES }}）</span>
        <span class="cfg-actions">
          <ToggleInput :model-value="g.badges.enabled" label="启用徽章" @update:model-value="(v) => patch('切换徽章', (game) => { game.badges.enabled = v; }, false)" />
          <button type="button" class="btn btn-sm cfg-add" :disabled="g.badges.items.length >= MAX_BADGES" @click="addBadge">
            <UiIcon name="plus" :size="13" />
            <span>添加徽章</span>
          </button>
        </span>
      </div>
      <div class="field-hint">建议配置 5–10 枚徽章：学生在结算页看到已获得与未获得的徽章墙，达成条件时右上角弹出徽章提示。名称为 1–8 个字，描述 24 字以内。</div>
      <div v-if="g.badges.items.length === 0" class="cfg-empty">还没有徽章。点击「添加徽章」从默认条件开始创建。</div>
      <!-- 徽章墙预览：按顺序展示奖章与名称，隐藏徽章显示锁定态 -->
      <div v-if="g.badges.enabled && g.badges.items.length > 0" class="badge-wall" aria-hidden="true">
        <span v-for="badge in g.badges.items" :key="`wall-${badge.id}`" class="badge-wall-item" :class="{ 'is-hidden': badge.hidden }">
          <span class="badge-wall-medal"><UiIcon :name="badge.icon || 'trophy'" :size="12" /></span>
          <span class="badge-wall-name">{{ badge.hidden ? '???' : (badge.name || '未命名徽章') }}</span>
        </span>
      </div>
      <div v-for="(badge, index) in g.badges.items" :key="badge.id" class="item-card">
        <div class="item-head">
          <span class="item-index">{{ index + 1 }}</span>
          <div class="badge-icon">
            <IconPickerField :model-value="badge.icon" placeholder="选择徽章图标" @update:model-value="(v) => patchBadge(badge.id, '更换徽章图标', (item) => { item.icon = v; }, false)" />
          </div>
          <button type="button" class="item-remove" title="删除徽章" aria-label="删除徽章" @click="removeBadge(badge.id)">
            <UiIcon name="trash" :size="13" />
          </button>
        </div>
        <div class="field-grid item-grid">
          <div class="field">
            <div class="field-label"><span>名称</span><em>{{ badge.name.length }}/8</em></div>
            <TextInput :model-value="badge.name" placeholder="如 光合小达人" :maxlength="8" @update:model-value="(v) => patchBadge(badge.id, '修改徽章名称', (item) => { item.name = v.slice(0, 8); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>描述</span><em>{{ badge.description.length }}/24</em></div>
            <TextInput :model-value="badge.description" placeholder="如 首答全部答对" :maxlength="24" @update:model-value="(v) => patchBadge(badge.id, '修改徽章描述', (item) => { item.description = v.slice(0, 24); })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>获得条件</span></div>
          <SelectInput :model-value="badge.criterion.kind" :options="CRITERION_OPTIONS" @update:model-value="(v) => changeCriterionKind(badge.id, v)" />
        </div>
        <!-- 条件参数：按条件类型显示对应输入 -->
        <div v-if="badge.criterion.kind === 'firstTryAccuracy'" class="field insp-row-space">
          <div class="field-label"><span>首答正确率门槛</span><em>{{ criterionValue(badge.criterion) }}%</em></div>
          <NumberInput :model-value="criterionValue(badge.criterion)" :min="10" :max="100" :step="5" suffix="%" @update:model-value="(v) => setAccuracyMin(badge.id, v)" />
        </div>
        <div v-else-if="badge.criterion.kind === 'firstTryStreak' || badge.criterion.kind === 'comboPeak' || badge.criterion.kind === 'retryRecovery'" class="field insp-row-space">
          <div class="field-label"><span>{{ badge.criterion.kind === 'comboPeak' ? '最高连击数' : badge.criterion.kind === 'retryRecovery' ? '挽回题数' : '连续答对题数' }}</span></div>
          <NumberInput :model-value="criterionValue(badge.criterion)" :min="1" :max="20" :step="1" suffix="次" @update:model-value="(v) => setCountThreshold(badge.id, v)" />
        </div>
        <div v-else-if="badge.criterion.kind === 'noHintPerfect'" class="field insp-row-space">
          <div class="field-label"><span>最少题数（0 表示不限制）</span></div>
          <NumberInput :model-value="criterionValue(badge.criterion)" :min="0" :max="20" :step="1" suffix="题" @update:model-value="(v) => setMinQuestions(badge.id, v)" />
        </div>
        <div v-else-if="badge.criterion.kind === 'scoreAtLeast'" class="field insp-row-space">
          <div class="field-label"><span>目标总分</span></div>
          <NumberInput :model-value="criterionValue(badge.criterion)" :min="10" :max="10000" :step="10" suffix="分" @update:model-value="(v) => setScorePoints(badge.id, v)" />
        </div>
        <div v-else-if="badge.criterion.kind === 'levelAtLeast'" class="field insp-row-space">
          <div class="field-label"><span>目标等级</span></div>
          <NumberInput :model-value="criterionValue(badge.criterion)" :min="1" :max="10" :step="1" @update:model-value="(v) => setLevelTarget(badge.id, v)" />
        </div>
        <div v-else-if="badge.criterion.kind === 'hintFreeChapter'" class="field insp-row-space">
          <div class="field-label"><span>章节页面</span></div>
          <SelectInput :model-value="chapterIdOf(badge.criterion)" :options="[{ value: '', label: '任意章节（不限定页面）' }, ...pageOptions]" @update:model-value="(v) => setChapterId(badge.id, String(v))" />
        </div>
        <div class="cfg-row">
          <span>隐藏徽章（达成前不显示条件）</span>
          <ToggleInput :model-value="!!badge.hidden" label="切换隐藏徽章" @update:model-value="(v) => setBadgeHidden(badge.id, v)" />
        </div>
      </div>
    </div>

    <!-- 学习路径 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>学习路径（{{ g.learningPath.nodes.length }} / {{ MAX_PATH_NODES }}）</span>
        <span class="cfg-actions">
          <ToggleInput :model-value="g.learningPath.enabled" label="启用学习路径" @update:model-value="(v) => patch('切换学习路径', (game) => { game.learningPath.enabled = v; }, false)" />
          <button type="button" class="btn btn-sm cfg-add" :disabled="g.learningPath.nodes.length >= MAX_PATH_NODES" @click="addPathNode">
            <UiIcon name="plus" :size="13" />
            <span>添加节点</span>
          </button>
        </span>
      </div>
      <div class="field-hint">建议配置 5–7 个节点：学习路径显示在 HUD 或页面顶部，用关卡节点串起整节课的推进节奏；每个节点标签不超过 6 个字并关联到一个页面。</div>
      <div v-if="g.learningPath.nodes.length === 0" class="cfg-empty">还没有路径节点。添加后学生可以在演示中看到当前关卡进度。</div>
      <!-- 学习路径预览：按节点顺序展示关卡圆点与标签，首节点显示金色当前环 -->
      <div v-if="g.learningPath.enabled && g.learningPath.nodes.length > 0" class="path-preview" aria-hidden="true">
        <div class="path-preview-track">
          <span v-for="(node, index) in g.learningPath.nodes" :key="`pv-${node.id}`" class="path-preview-step" :class="{ 'is-first': index === 0 }">
            <i class="path-preview-dot"></i>
            <em v-if="g.learningPath.showLabels">{{ node.label || `节点${index + 1}` }}</em>
          </span>
        </div>
      </div>
      <div v-for="(node, index) in g.learningPath.nodes" :key="node.id" class="path-row">
        <span class="item-index path-index">{{ index + 1 }}</span>
        <div class="path-label">
          <TextInput :model-value="node.label" placeholder="标签（≤6 字）" :maxlength="6" @update:model-value="(v) => patchPathNode(node.id, '修改路径标签', (item) => { item.label = v.slice(0, 6); })" />
        </div>
        <div class="path-page">
          <SelectInput :model-value="node.pageId" :options="pageOptions" placeholder="选择页面" @update:model-value="(v) => patchPathNode(node.id, '修改路径页面', (item) => { item.pageId = String(v); }, false)" />
        </div>
        <button type="button" class="item-remove" title="删除路径节点" aria-label="删除路径节点" @click="removePathNode(node.id)">
          <UiIcon name="trash" :size="13" />
        </button>
      </div>
      <div class="field-grid path-options">
        <div class="field">
          <div class="field-label"><span>分组方式</span></div>
          <SegInput
            :model-value="g.learningPath.groupBy"
            :options="[
              { value: 'chapter', label: '按章节' },
              { value: 'none', label: '不分组' },
            ]"
            @update:model-value="(v) => patch('修改路径分组方式', (game) => { game.learningPath.groupBy = v as GameSettings['learningPath']['groupBy']; }, false)"
          />
        </div>
        <div class="field">
          <div class="field-label"><span>显示节点名称</span></div>
          <ToggleInput :model-value="g.learningPath.showLabels" label="切换显示路径节点名称" @update:model-value="(v) => patch('切换路径节点名称', (game) => { game.learningPath.showLabels = v; }, false)" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cfg-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.02em;
}
.cfg-title-main {
  padding-left: 9px;
  position: relative;
}
.cfg-title-main::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 13px;
  margin-top: -6.5px;
  border-radius: 2px;
  background: var(--gold);
}
.cfg-sub {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
}
.cfg-sub-first {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
}
.cfg-subtitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 26px;
  margin-bottom: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-2);
}
.cfg-actions {
  display: inline-flex;
  align-items: center;
}
.cfg-add {
  margin-left: 8px;
}
.cfg-empty {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--paper-2);
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.6;
}
.insp-row-space {
  margin-top: 8px;
}
.cfg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-2);
}
.item-card {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
}
.item-head {
  display: flex;
  align-items: center;
}
.item-index {
  width: 20px;
  height: 20px;
  flex: none;
  margin-right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--paper-2);
  font-size: 10.5px;
  font-family: var(--font-mono);
  color: var(--muted);
}
.badge-icon {
  flex: 1;
  min-width: 0;
}
.item-remove {
  width: 28px;
  height: 28px;
  flex: none;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.item-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.item-grid {
  margin-top: 6px;
}
.path-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.path-index {
  margin-right: 6px;
}
.path-label {
  width: 118px;
  flex: none;
  margin-right: 6px;
}
.path-page {
  flex: 1;
  min-width: 0;
  margin-right: 4px;
}
.path-options {
  margin-top: 8px;
}

/* 视觉增强：分区卡片与标题装饰 */
.cfg-title-main::before {
  height: 14px;
  margin-top: -7px;
  background: linear-gradient(180deg, #ffd06a, var(--gold));
  box-shadow: 0 1px 3px rgba(244, 183, 64, 0.35);
}
.cfg-sub {
  margin-top: 14px;
  padding: 12px;
  border: 1px solid var(--line-soft);
  border-radius: 11px;
  background: linear-gradient(180deg, #fbfdfc, #f6faf8);
}
.cfg-sub-first {
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--line-soft);
}
.cfg-subtitle {
  margin-bottom: 8px;
}
.cfg-subtitle > span:first-child {
  position: relative;
  padding-left: 10px;
}
.cfg-subtitle > span:first-child::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 5px;
  height: 5px;
  margin-top: -2.5px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 2px rgba(95, 211, 196, 0.2);
}
.cfg-empty {
  border: 1px dashed var(--line);
  background: #fbfdfc;
  text-align: center;
}

/* 视觉增强：徽章卡片与学习路径行 */
.item-card {
  padding: 10px;
  border-color: rgba(29, 92, 84, 0.14);
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.04);
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.item-card:hover {
  border-color: rgba(29, 92, 84, 0.3);
  box-shadow: 0 4px 12px rgba(14, 27, 28, 0.07);
}
.item-index {
  background: linear-gradient(145deg, rgba(244, 183, 64, 0.3), rgba(244, 183, 64, 0.12));
  color: #7a5600;
  font-weight: 700;
}
.item-remove {
  transition: background 0.14s ease, color 0.14s ease;
}
.path-row {
  margin-top: 4px;
  padding: 4px 6px;
  border-radius: 8px;
  transition: background 0.14s ease;
}
.path-row:hover {
  background: rgba(29, 92, 84, 0.045);
}

/* 视觉增强：徽章墙与学习路径预览 */
.badge-wall {
  display: flex;
  flex-wrap: wrap;
  margin: 8px 0 2px;
}
.badge-wall-item {
  display: inline-flex;
  align-items: center;
  height: 28px;
  max-width: 132px;
  padding: 0 9px 0 4px;
  margin: 0 6px 6px 0;
  border: 1px solid rgba(244, 183, 64, 0.32);
  border-radius: 999px;
  background: linear-gradient(180deg, #fffdf7, #fff6e3);
  box-shadow: 0 1px 2px rgba(14, 27, 28, 0.04);
}
.badge-wall-medal {
  width: 20px;
  height: 20px;
  flex: none;
  margin-right: 5px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #ffe08a, #f4b740 62%, #d7991e);
  color: #5a3f00;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
}
.badge-wall-name {
  font-size: 11px;
  font-weight: 600;
  color: #6b4a00;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.badge-wall-item.is-hidden {
  border-style: dashed;
  border-color: var(--line);
  background: var(--paper-2);
  box-shadow: none;
}
.badge-wall-item.is-hidden .badge-wall-medal {
  background: linear-gradient(180deg, #cfdad6, #b8c7c2);
  color: #5a6b66;
  box-shadow: none;
}
.badge-wall-item.is-hidden .badge-wall-name {
  color: var(--muted);
  letter-spacing: 0.12em;
}
.path-preview {
  margin: 8px 0 4px;
  padding: 9px 8px 7px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdfc, #f4f9f7);
  overflow-x: auto;
}
.path-preview-track {
  display: flex;
  align-items: flex-start;
  min-width: 100%;
}
.path-preview-step {
  position: relative;
  flex: 1;
  min-width: 46px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 16px;
}
.path-preview-dot {
  position: absolute;
  top: 1px;
  left: 50%;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  border-radius: 50%;
  background: var(--pine-3);
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(29, 92, 84, 0.25);
  z-index: 1;
}
.path-preview-step + .path-preview-step::after {
  content: "";
  position: absolute;
  top: 6px;
  right: 50%;
  width: 100%;
  height: 2px;
  background: rgba(29, 92, 84, 0.18);
  z-index: 0;
}
.path-preview-step.is-first .path-preview-dot {
  background: linear-gradient(145deg, #ffd06a, #f4b740);
  box-shadow: 0 0 0 3px rgba(244, 183, 64, 0.24), 0 0 0 1px rgba(201, 143, 23, 0.4);
}
.path-preview-step em {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-style: normal;
  font-size: 10.5px;
  color: var(--text-2);
}
.path-preview-step.is-first em {
  color: #7a5600;
  font-weight: 600;
}
</style>
