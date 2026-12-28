<script setup lang="ts">
/**
 * 项目设置 › 游戏化设置分区：游戏化总开关、计分规则、连击档位、经验值（XP）预览与系数、
 * 星级门槛与课堂模式（排行榜、小组、匿名编号、投影）。所有修改经 store.updateGameSettings 写入并进入撤销历史。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { flattenNodes } from '@/shared/animation';
import { createDefaultGameSettings } from '@/shared/defaults';
import { perQuestionXp } from '@/shared/gameRules';
import type { GameSettings, LeaderboardMode, Project } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

/** 项目未启用游戏化时的只读默认值，用于渲染控件初始状态 */
const fallbackGame = createDefaultGameSettings();

/** 当前游戏化设置（未创建时展示默认值） */
const g = computed<GameSettings>(() => store.project?.settings?.game ?? fallbackGame);

/** 四类可计分判题节点类型 */
const QUESTION_TYPES = new Set(['quizChoice', 'fillBlank', 'sortable', 'matching']);

/** 当前项目里可计分的判题节点数量（用于单题 XP 预览） */
const scorableCount = computed(() => {
  const p = store.project;
  if (!p) return 0;
  let count = 0;
  for (const page of p.pages) {
    for (const node of flattenNodes(page.nodes)) {
      if (!QUESTION_TYPES.has(node.type)) continue;
      const behavior = (node as { behavior?: { scored?: boolean } }).behavior;
      if (!behavior || behavior.scored !== false) count += 1;
    }
  }
  return count;
});

/** 单题首次答对 XP 预览值 */
const perQuestionXpPreview = computed(() => perQuestionXp(Math.max(1, scorableCount.value), g.value.xp));

/** 目标总 XP：末级阈值 × 目标倍率 */
const targetTotalXp = computed(() => {
  const thresholds = g.value.xp.thresholds;
  const max = thresholds.length > 0 ? thresholds[thresholds.length - 1] : 0;
  return Math.round(max * g.value.xp.targetRatio);
});

/** 经验等级分段：按相邻阈值差与目标总 XP 计算每级占比，末尾补冲刺余量段，用于只读成长曲线预览 */
const xpSegments = computed<{ key: string; label: string; width: number; tone: string; detail: string }[]>(() => {
  const thresholds = g.value.xp.thresholds ?? [];
  const total = targetTotalXp.value;
  if (thresholds.length < 2 || total <= 0) return [];
  const segments: { key: string; label: string; width: number; tone: string; detail: string }[] = [];
  for (let i = 0; i < thresholds.length - 1; i += 1) {
    const from = thresholds[i];
    const to = thresholds[i + 1];
    segments.push({
      key: `lv-${i + 2}`,
      label: `Lv.${i + 2}`,
      width: Math.max(0.5, Math.max(0, to - from) / total),
      tone: i % 2 === 0 ? 'pine' : 'mint',
      detail: `Lv.${i + 2} · ${from}–${to} XP`,
    });
  }
  const last = thresholds[thresholds.length - 1];
  const tail = Math.max(0, total - last);
  if (tail > 0) {
    segments.push({ key: 'tail', label: '冲刺', width: tail / total, tone: 'gold', detail: `目标余量 · ${last}–${total} XP` });
  }
  return segments;
});

/** 各次答对得分比例的四个标签 */
const attemptLabels = ['第 1 次', '第 2 次', '第 3 次', '揭示后'];

/** 排行榜模式选项 */
const leaderboardOptions: { value: LeaderboardMode; label: string }[] = [
  { value: 'off', label: '关闭（默认，不公开排名）' },
  { value: 'top3', label: '显示前 3 名与本人名次' },
  { value: 'top5', label: '显示前 5 名与本人名次' },
  { value: 'selfOnly', label: '仅显示本人名次' },
];

/** 修改游戏化设置并记录撤销历史；项目尚未启用游戏化时自动补齐默认设置 */
function patch(label: string, fn: (game: GameSettings, project: Project) => void, coalesce = true): void {
  store.updateGameSettings(label, fn, { coalesce });
}

/** 修改星级门槛：2★ 必须比 3★ 至少低 5%，且钳制在合法范围 */
function setStarAccuracy(which: 'two' | 'three', percent: number): void {
  patch('修改星级门槛', (game) => {
    if (which === 'two') {
      const maxTwo = Math.min(0.95, game.stars.threeStarAccuracy - 0.05);
      game.stars.twoStarAccuracy = Math.max(0.5, Math.min(maxTwo, percent / 100));
    } else {
      const minThree = Math.max(0.7, game.stars.twoStarAccuracy + 0.05);
      game.stars.threeStarAccuracy = Math.max(minThree, Math.min(1, percent / 100));
    }
  });
}
</script>

<template>
  <section id="settings-game" class="settings-section cfg-section">
    <h3 class="cfg-title">
      <span class="cfg-title-main">游戏化设置</span>
      <ToggleInput :model-value="g.enabled" label="开启游戏化" @update:model-value="(v) => patch('切换游戏化总开关', (game) => { game.enabled = v; }, false)" />
    </h3>
    <div class="field-hint">
      开启后，运行时会在演示中显示 HUD（XP / 等级 / 连击 / 进度）、答题反馈动画、徽章、学习路径与结算页。关闭后按普通演示播放，原有配置会保留。
    </div>

    <!-- 计分 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>计分</span></div>
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>单题基础分</span></div>
          <NumberInput :model-value="g.scoring.basePoints" :min="10" :max="1000" :step="5" suffix="分" @update:model-value="(v) => patch('修改基础分', (game) => { game.scoring.basePoints = Math.max(10, Math.min(1000, Math.round(v / 5) * 5)); })" />
        </div>
        <div class="field">
          <div class="field-label"><span>默认尝试次数</span></div>
          <NumberInput :model-value="g.scoring.maxAttempts" :min="1" :max="3" :step="1" suffix="次" @update:model-value="(v) => patch('修改默认尝试次数', (game) => { game.scoring.maxAttempts = Math.max(1, Math.min(3, Math.round(v))); })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>各次答对得分比例</span><em>基础分 {{ g.scoring.basePoints }} 分</em></div>
        <div class="attempt-grid">
          <div v-for="(label, index) in attemptLabels" :key="label" class="attempt-cell">
            <NumberInput
              :model-value="g.scoring.attemptScores[index] ?? 0"
              :min="0"
              :max="100"
              :step="5"
              suffix="%"
              @update:model-value="(v) => patch('修改各次答对得分', (game) => { while (game.scoring.attemptScores.length < 4) game.scoring.attemptScores.push(0); game.scoring.attemptScores[index] = Math.max(0, Math.min(100, Math.round(v))); })"
            />
            <span>{{ label }}</span>
          </div>
        </div>
        <div class="field-hint">得分 = 基础分 × 答对次数对应比例 × 题目权重 × 连击倍率；揭示答案后默认 0 分。各次比例应逐次不递增。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示扣分</span><em>{{ Math.round(g.scoring.hintPenalty * 100) }}%</em></div>
        <NumberInput :model-value="g.scoring.hintPenalty" :min="0" :max="0.5" :step="0.05" :precision="2" @update:model-value="(v) => patch('修改提示扣分', (game) => { game.scoring.hintPenalty = Math.max(0, Math.min(0.5, v)); })" />
        <div class="field-hint">每使用一条提示扣除的分数比例（0–50%）；默认 0，即提示不扣分，只影响星级中的「无提示」条件。</div>
      </div>
    </div>

    <!-- 连击 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>连击</span>
        <ToggleInput :model-value="g.combo.enabled" label="启用连击" @update:model-value="(v) => patch('切换连击', (game) => { game.combo.enabled = v; }, false)" />
      </div>
      <template v-if="g.combo.enabled">
        <div v-for="(tier, index) in g.combo.tiers" :key="index" class="combo-row">
          <span class="combo-label">档位 {{ index + 1 }}</span>
          <div class="combo-cell">
            <NumberInput :model-value="tier.threshold" :min="1" :max="99" :step="1" suffix="连" @update:model-value="(v) => patch('修改连击档位', (game) => { const t = game.combo.tiers[index]; if (t) t.threshold = Math.max(1, Math.min(99, Math.round(v))); })" />
          </div>
          <span class="combo-x">倍率</span>
          <div class="combo-cell">
            <NumberInput :model-value="tier.multiplier" :min="1" :max="5" :step="0.1" :precision="1" suffix="倍" @update:model-value="(v) => patch('修改连击倍率', (game) => { const t = game.combo.tiers[index]; if (t) t.multiplier = Math.max(1, Math.min(5, Math.round(v * 10) / 10)); })" />
          </div>
        </div>
        <div class="cfg-row">
          <span>答错后连击清零</span>
          <ToggleInput :model-value="g.combo.resetOnWrong" label="切换答错清零连击" @update:model-value="(v) => patch('切换答错清零连击', (game) => { game.combo.resetOnWrong = v; }, false)" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>连击 XP 上限比例</span><em>{{ Math.round(g.combo.xpCapRatio * 100) }}%</em></div>
          <NumberInput :model-value="g.combo.xpCapRatio" :min="0" :max="0.5" :step="0.05" :precision="2" @update:model-value="(v) => patch('修改连击 XP 上限', (game) => { game.combo.xpCapRatio = Math.max(0, Math.min(0.5, v)); })" />
          <div class="field-hint">连击带来的额外 XP 不超过基础 XP 的该比例（默认 20%），避免连击奖励失控。</div>
        </div>
      </template>
      <div v-else class="field-hint">连击已关闭：答对不再累积连击倍率，HUD 不显示连击徽标。</div>
    </div>

    <!-- 经验值 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>经验值（XP）</span></div>
      <div class="xp-preview">
        <div class="xp-cell">
          <strong>+{{ perQuestionXpPreview }}</strong>
          <span>每题首次答对</span>
        </div>
        <div class="xp-cell">
          <strong>{{ targetTotalXp }}</strong>
          <span>目标总 XP</span>
        </div>
        <div class="xp-cell">
          <strong>{{ scorableCount }}</strong>
          <span>可计分题数</span>
        </div>
      </div>
      <!-- 成长曲线预览：按等级阈值区间与目标余量分段展示经验进度 -->
      <div v-if="xpSegments.length > 0" class="xp-curve" aria-hidden="true">
        <div class="xp-curve-bar">
          <span v-for="seg in xpSegments" :key="seg.key" class="xp-seg" :class="`tone-${seg.tone}`" :style="{ flexGrow: seg.width }" :title="seg.detail"></span>
        </div>
        <div class="xp-curve-labels">
          <span>Lv.1 · 0 XP</span>
          <span>目标 {{ targetTotalXp }} XP</span>
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>等级阈值（只读）</span></div>
        <div class="level-chain">
          <span v-for="(threshold, index) in g.xp.thresholds" :key="index" class="level-chip">Lv.{{ index + 1 }} <em>{{ threshold }}</em></span>
        </div>
        <div class="field-hint">等级阈值依次递增；单题 XP 由末级阈值与目标倍率自动分摊到每道可计分题，并钳制在 25–200 之间。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>目标倍率</span><em>× {{ g.xp.targetRatio }}</em></div>
        <NumberInput :model-value="g.xp.targetRatio" :min="1.1" :max="1.25" :step="0.01" :precision="2" @update:model-value="(v) => patch('修改 XP 目标倍率', (game) => { game.xp.targetRatio = Math.max(1.1, Math.min(1.25, v)); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>各次尝试 XP 系数</span><em>第 1 / 2 / 3 次 / 揭示后</em></div>
        <div class="attempt-grid">
          <div v-for="(label, index) in attemptLabels" :key="'xp-' + label" class="attempt-cell">
            <NumberInput
              :model-value="g.xp.attemptFactors[index] ?? 0"
              :min="0"
              :max="1"
              :step="0.05"
              :precision="2"
              @update:model-value="(v) => patch('修改 XP 尝试系数', (game) => { while (game.xp.attemptFactors.length < 4) game.xp.attemptFactors.push(0); game.xp.attemptFactors[index] = Math.max(0, Math.min(1, v)); })"
            />
            <span>{{ label }}</span>
          </div>
        </div>
        <div class="field-hint">默认 1 / 0.7 / 0.4 / 0：越晚答对获得越少 XP，揭示答案后答对不再获得 XP；系数应逐次不递增。</div>
      </div>
    </div>

    <!-- 星级 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>星级评价</span>
        <ToggleInput :model-value="g.stars.enabled" label="启用星级评价" @update:model-value="(v) => patch('切换星级评价', (game) => { game.stars.enabled = v; }, false)" />
      </div>
      <template v-if="g.stars.enabled">
        <!-- 星级门槛预览：直观展示三档评价条件 -->
        <div class="star-preview" aria-hidden="true">
          <div class="star-tier">
            <UiIcon name="star" :size="17" />
            <div><strong>1★</strong><span>完成全部必答题</span></div>
          </div>
          <div class="star-tier">
            <UiIcon name="star" :size="17" />
            <div><strong>2★</strong><span>首答正确率 ≥ {{ Math.round(g.stars.twoStarAccuracy * 100) }}%</span></div>
          </div>
          <div class="star-tier is-top">
            <UiIcon name="star" :size="17" />
            <div><strong>3★</strong><span>首答正确率 ≥ {{ Math.round(g.stars.threeStarAccuracy * 100) }}%{{ g.stars.threeStarNoHint ? ' · 全程未用提示' : '' }}</span></div>
          </div>
        </div>
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>2★ 正确率门槛</span><em>{{ Math.round(g.stars.twoStarAccuracy * 100) }}%</em></div>
            <NumberInput :model-value="Math.round(g.stars.twoStarAccuracy * 100)" :min="50" :max="95" :step="5" suffix="%" @update:model-value="(v) => setStarAccuracy('two', v)" />
          </div>
          <div class="field">
            <div class="field-label"><span>3★ 正确率门槛</span><em>{{ Math.round(g.stars.threeStarAccuracy * 100) }}%</em></div>
            <NumberInput :model-value="Math.round(g.stars.threeStarAccuracy * 100)" :min="70" :max="100" :step="5" suffix="%" @update:model-value="(v) => setStarAccuracy('three', v)" />
          </div>
        </div>
        <div class="cfg-row">
          <span>3★ 要求全程未使用提示</span>
          <ToggleInput :model-value="g.stars.threeStarNoHint" label="切换三星无提示要求" @update:model-value="(v) => patch('切换三星无提示要求', (game) => { game.stars.threeStarNoHint = v; }, false)" />
        </div>
        <div class="field-hint">2★ 门槛需低于 3★ 门槛（至少相差 5%）；正确率按必答题的首答结果计算，完成全部必答题保底 1★。</div>
      </template>
      <div v-else class="field-hint">星级评价已关闭：结算页不显示星级。</div>
    </div>

    <!-- 课堂 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>课堂模式</span></div>
      <div class="field">
        <div class="field-label"><span>排行榜显示</span></div>
        <SelectInput :model-value="g.classroom.leaderboard" :options="leaderboardOptions" @update:model-value="(v) => patch('修改排行榜模式', (game) => { game.classroom.leaderboard = v as LeaderboardMode; }, false)" />
        <div class="field-hint">默认不公开个人排名；开启后仅显示前 3 / 前 5 与本人名次，适合课堂大屏或小组竞赛。</div>
      </div>
      <div class="cfg-row">
        <span>小组模式（按组计分）</span>
        <ToggleInput :model-value="g.classroom.teamMode" label="切换小组模式" @update:model-value="(v) => patch('切换小组模式', (game) => { game.classroom.teamMode = v; }, false)" />
      </div>
      <div class="cfg-row">
        <span>匿名编号（隐藏真实姓名）</span>
        <ToggleInput :model-value="g.classroom.anonymousCode" label="切换匿名编号" @update:model-value="(v) => patch('切换匿名编号', (game) => { game.classroom.anonymousCode = v; }, false)" />
      </div>
      <div class="cfg-row">
        <span>投影模式（大字号、减少粒子）</span>
        <ToggleInput :model-value="g.classroom.projectionMode" label="切换投影模式" @update:model-value="(v) => patch('切换投影模式', (game) => { game.classroom.projectionMode = v; }, false)" />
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
.attempt-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0 -3px;
}
.attempt-cell {
  margin: 0 3px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.attempt-cell span {
  margin-top: 3px;
  font-size: 10.5px;
  color: var(--muted);
}
.combo-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.combo-label {
  width: 52px;
  flex: none;
  font-size: 12px;
  color: var(--text-2);
}
.combo-cell {
  flex: 1;
  min-width: 0;
}
.combo-x {
  flex: none;
  margin: 0 6px;
  font-size: 11px;
  color: var(--muted);
}
.xp-preview {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0 -3px;
}
.xp-cell {
  margin: 0 3px;
  padding: 7px 8px;
  border-radius: 8px;
  background: var(--paper);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.xp-cell strong {
  font-size: 15px;
  font-family: var(--font-mono);
  color: var(--pine);
}
.xp-cell span {
  margin-top: 2px;
  font-size: 10.5px;
  color: var(--muted);
}
.level-chain {
  display: flex;
  flex-wrap: wrap;
}
.level-chip {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 7px;
  margin: 0 4px 4px 0;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  font-size: 11px;
  color: var(--text-2);
}
.level-chip em {
  margin-left: 4px;
  font-style: normal;
  font-family: var(--font-mono);
  color: var(--muted);
  font-size: 10.5px;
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

/* 视觉增强：经验值预览与等级链 */
.xp-cell {
  padding: 9px 8px;
  border: 1px solid rgba(29, 92, 84, 0.1);
  background: linear-gradient(180deg, #ffffff, #f3f8f6);
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.04);
}
.xp-cell:first-child {
  border-color: rgba(244, 183, 64, 0.35);
  background: linear-gradient(180deg, #fffdf7, #fff7e6);
}
.xp-cell:first-child strong {
  color: #a6720d;
}
.xp-cell strong {
  font-size: 17px;
}
.level-chip {
  background: linear-gradient(180deg, #ffffff, #f4f9f7);
  border-color: rgba(29, 92, 84, 0.16);
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.level-chip:hover {
  border-color: rgba(29, 92, 84, 0.34);
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.06);
}

/* 视觉增强：XP 成长曲线与星级门槛预览 */
.xp-curve {
  margin: 9px 3px 2px;
}
.xp-curve-bar {
  display: flex;
  height: 12px;
  border-radius: 999px;
  overflow: hidden;
  box-shadow: inset 0 1px 2px rgba(14, 27, 28, 0.12);
}
.xp-seg {
  flex-basis: 0;
  flex-shrink: 1;
  min-width: 4px;
  border-right: 1px solid rgba(255, 255, 255, 0.65);
  transition: flex-grow 0.18s ease;
}
.xp-seg:last-child {
  border-right: none;
}
.xp-seg.tone-pine {
  background: linear-gradient(180deg, #2b8f82, #1d5c54);
}
.xp-seg.tone-mint {
  background: linear-gradient(180deg, #7fe0d4, #5fd3c4);
}
.xp-seg.tone-gold {
  background: linear-gradient(180deg, #ffd06a, #f4b740);
}
.xp-curve-labels {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 10px;
  font-family: var(--font-mono);
  color: var(--muted);
}
.star-preview {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -3px 8px;
}
.star-tier {
  flex: 1 1 150px;
  display: flex;
  align-items: center;
  margin: 3px;
  padding: 7px 8px;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: linear-gradient(180deg, #ffffff, #f7faf9);
}
.star-tier .ui-icon {
  flex: none;
  margin-right: 7px;
  color: var(--gold-deep);
  fill: currentColor;
}
.star-tier > div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.star-tier strong {
  font-size: 11.5px;
  color: var(--text);
}
.star-tier span {
  margin-top: 1px;
  font-size: 10.5px;
  color: var(--muted);
  line-height: 1.4;
}
.star-tier.is-top {
  border-color: rgba(244, 183, 64, 0.4);
  background: linear-gradient(180deg, #fffdf7, #fff6e3);
}
.star-tier.is-top .ui-icon {
  color: #b07600;
}
</style>
