<script setup lang="ts">
/**
 * 项目设置 › 节奏与反馈分区：主题令牌、动效档位、反馈强度（粒子/飘字/弹性/屏震）、声音、
 * HUD 与开场目标卡、结算四幕、节奏编排默认值与性能策略只读展示。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { BEAT_DEFAULTS } from '@/shared/choreography';
import { createDefaultGameSettings } from '@/shared/defaults';
import { THEME_PRESET_OPTIONS, THEME_PRESETS, contrastRatio } from '@/shared/themePresets';
import { getTemplateSfxProfile, isTemplateSfxPresetId, templateSfxOptions } from '@/shared/templateSfx';
import type {
  FeedbackSettings,
  GameSettings,
  HudSettings,
  Project,
  ResultsActId,
  ResultsSettings,
  ThemePresetId,
} from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

/** 项目未启用游戏化时的只读默认值 */
const fallbackGame = createDefaultGameSettings();

/** 当前游戏化设置（未创建时展示默认值） */
const g = computed<GameSettings>(() => store.project?.settings?.game ?? fallbackGame);

/** 项目页面下拉（结算触发页面用） */
const pageOptions = computed(() => (store.project?.pages ?? []).map((page, index) => ({ value: page.id, label: `${index + 1}. ${page.name}` })));

/** 正文在卡片底色上的实时对比度 */
const textContrast = computed(() => contrastRatio(g.value.theme.text, g.value.theme.surface));
/** 强调色在卡片底色上的实时对比度 */
const accentContrast = computed(() => contrastRatio(g.value.theme.accent, g.value.theme.surface));

/** 正文 / 强调色对比度是否满足可读性要求（正文 ≥4.5、强调色 ≥3） */
const textContrastOk = computed(() => textContrast.value >= 4.5);
const accentContrastOk = computed(() => accentContrast.value >= 3);

/** 结算四幕时长分段：按每幕存储时长占总时长比例计算宽度，停用幕仍保留斜纹占位 */
const actSegments = computed<{ id: ResultsActId; label: string; enabled: boolean; width: number }[]>(() => {
  const acts = g.value.results.acts;
  const totalAll = acts.reduce((sum, act) => sum + Math.max(0, act.durationMs), 0);
  if (totalAll <= 0) return [];
  return acts.map((act) => ({ id: act.id, label: ACT_LABELS[act.id], enabled: act.enabled, width: Math.max(0, act.durationMs) / totalAll }));
});

/** 结算四幕合计时长是否处于建议区间 4000–8000ms */
const actsInRange = computed(() => totalActMs.value >= 4000 && totalActMs.value <= 8000);

/** HUD 位置选项 */
const hudPositionOptions = [
  { value: 'top-left', label: '左上角' },
  { value: 'top-center', label: '顶部居中' },
  { value: 'top-right', label: '右上角' },
];

/** 结算触发方式选项 */
const resultsTriggerOptions = [
  { value: 'end', label: '完成全部必答题后' },
  { value: 'page', label: '进入指定页面时' },
  { value: 'manual', label: '手动打开（按钮或快捷键）' },
];

/** 结算主按钮行为选项 */
const ctaActionOptions = [
  { value: 'restart', label: '重新开始本课' },
  { value: 'nextPage', label: '跳转到下一页' },
  { value: 'none', label: '仅关闭结算' },
];

/** 结算四幕名称 */
const ACT_LABELS: Record<ResultsActId, string> = {
  report: '第 1 幕 · 成绩单',
  stars: '第 2 幕 · 星级',
  xp: '第 3 幕 · XP 与徽章',
  cta: '第 4 幕 · 行动按钮',
};

/** 模板音色下拉选项：首项为跟随主题，其余为 33 套内置模板音色 */
const soundPresetOptions = computed(() => [
  { value: '', label: '跟随主题（不指定模板音色）' },
  ...templateSfxOptions().map((item) => ({ value: item.value, label: item.label })),
]);

/** 当前选中的模板音色方案 */
const activeSoundProfile = computed(() => getTemplateSfxProfile(g.value.sound.preset));

/** 模板音色说明文案 */
const soundProfileSummary = computed(() => {
  const profile = activeSoundProfile.value;
  return profile ? `${profile.label}：${profile.summary}` : '未指定模板音色：仅按主题预设调整增益、滤波与随机抖动。';
});

/** 切换模板音色；选择首项时移除预设，回退为主题映射 */
function setSoundPreset(value: string | number): void {
  const id = String(value);
  patch('切换模板音色', (game) => {
    if (isTemplateSfxPresetId(id)) game.sound.preset = id;
    else delete game.sound.preset;
  }, false);
}

/** 四幕合计时长（毫秒） */
const totalActMs = computed(() => g.value.results.acts.reduce((sum, act) => sum + (act.enabled ? act.durationMs : 0), 0));

/** 修改游戏化设置并记录撤销历史 */
function patch(label: string, fn: (game: GameSettings, project: Project) => void, coalesce = true): void {
  store.updateGameSettings(label, fn, { coalesce });
}

/** 修改 HUD 字段 */
function patchHud(label: string, patchObj: Partial<HudSettings>, coalesce = true): void {
  patch(label, (game) => {
    Object.assign(game.hud, patchObj);
  }, coalesce);
}

/** 修改反馈字段 */
function patchFeedback(label: string, fn: (feedback: FeedbackSettings) => void, coalesce = true): void {
  patch(label, (game) => fn(game.feedback), coalesce);
}

/** 修改结算字段 */
function patchResults(label: string, fn: (results: ResultsSettings) => void, coalesce = true): void {
  patch(label, (game) => fn(game.results), coalesce);
}

/** 切换主题预设：内置预设会把令牌写入显式字段（custom 仅切换标记，保留当前颜色） */
function setThemePreset(preset: ThemePresetId): void {
  patch('切换主题预设', (game) => {
    game.theme.preset = preset;
    if (preset !== 'custom') {
      const tokens = THEME_PRESETS[preset];
      game.theme.accent = tokens.accent.toLowerCase();
      game.theme.accent2 = tokens.accent2.toLowerCase();
      game.theme.surface = tokens.surface.toLowerCase();
      game.theme.text = tokens.text.toLowerCase();
      game.theme.radius = tokens.radius;
      game.theme.hudStyle = tokens.hudStyle;
    }
  }, false);
}

/** 修改主题颜色/圆角/HUD 样式等字段；手动改色时把预设切到自定义 */
function patchTheme(label: string, patchObj: Partial<GameSettings['theme']>, custom = false, coalesce = true): void {
  patch(label, (game) => {
    Object.assign(game.theme, patchObj);
    if (custom) game.theme.preset = 'custom';
  }, coalesce);
}

/** 添加一条开场目标卡要点（最多 3 条） */
function addGoalPoint(): void {
  patch('添加目标卡要点', (game) => {
    if (game.hud.goalCard.points.length < 3) game.hud.goalCard.points.push('');
  }, false);
}

/** 修改目标卡要点文案 */
function setGoalPoint(index: number, value: string): void {
  patch('修改目标卡要点', (game) => {
    if (index < game.hud.goalCard.points.length) game.hud.goalCard.points[index] = value.slice(0, 24);
  });
}

/** 删除目标卡要点 */
function removeGoalPoint(index: number): void {
  patch('删除目标卡要点', (game) => {
    if (index < game.hud.goalCard.points.length) game.hud.goalCard.points.splice(index, 1);
  }, false);
}

/** 修改结算某一幕的启用状态或时长 */
function patchAct(actId: ResultsActId, label: string, patchObj: Partial<{ enabled: boolean; durationMs: number }>, coalesce = true): void {
  patch(label, (game) => {
    const act = game.results.acts.find((item) => item.id === actId);
    if (act) Object.assign(act, patchObj);
  }, coalesce);
}
</script>

<template>
  <section id="settings-rhythm" class="settings-section cfg-section">
    <h3 class="cfg-title"><span class="cfg-title-main">节奏与反馈</span></h3>

    <!-- 主题 -->
    <div class="cfg-sub cfg-sub-first">
      <div class="cfg-subtitle">
        <span>主题</span>
        <span class="contrast-chips">
          <em class="contrast-chip" :class="{ 'is-ok': textContrastOk }"><UiIcon :name="textContrastOk ? 'check' : 'warning'" :size="11" />正文 {{ textContrast.toFixed(2) }} : 1</em>
          <em class="contrast-chip" :class="{ 'is-ok': accentContrastOk }"><UiIcon :name="accentContrastOk ? 'check' : 'warning'" :size="11" />强调色 {{ accentContrast.toFixed(2) }} : 1</em>
        </span>
      </div>
      <div class="field">
        <div class="field-label"><span>主题预设</span></div>
        <SelectInput :model-value="g.theme.preset" :options="THEME_PRESET_OPTIONS" @update:model-value="(v) => setThemePreset(v as ThemePresetId)" />
        <div class="field-hint">选择内置预设会同步覆盖主色、强调色、卡片底色、文字色、圆角与 HUD 样式；手动修改任一颜色后自动转为「自定义」。</div>
      </div>
      <!-- 主题实时预览：按当前主题令牌渲染迷你 HUD 与目标卡 -->
      <div class="theme-preview" :style="{ '--tp-accent': g.theme.accent, '--tp-accent2': g.theme.accent2, '--tp-surface': g.theme.surface, '--tp-text': g.theme.text, '--tp-radius': `${g.theme.radius}px` }" aria-hidden="true">
        <div class="theme-preview-stage">
          <div class="theme-preview-hud" :class="`hud-${g.theme.hudStyle}`">
            <div class="tp-hud-top">
              <span class="tp-level">Lv.3</span>
              <span class="tp-xp"><i></i></span>
              <span class="tp-combo">连击 5</span>
            </div>
          </div>
          <div class="theme-preview-goal">
            <strong>开场目标卡</strong>
            <span>1. 观察现象 · 2. 完成小测</span>
          </div>
        </div>
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>主色</span></div>
          <ColorInput :model-value="g.theme.accent" @update:model-value="(v) => patchTheme('修改主题主色', { accent: v }, true)" />
        </div>
        <div class="field">
          <div class="field-label"><span>强调色</span></div>
          <ColorInput :model-value="g.theme.accent2" @update:model-value="(v) => patchTheme('修改主题强调色', { accent2: v }, true)" />
        </div>
        <div class="field">
          <div class="field-label"><span>卡片底色</span></div>
          <ColorInput :model-value="g.theme.surface" @update:model-value="(v) => patchTheme('修改主题底色', { surface: v }, true)" />
        </div>
        <div class="field">
          <div class="field-label"><span>文字颜色</span></div>
          <ColorInput :model-value="g.theme.text" @update:model-value="(v) => patchTheme('修改主题文字色', { text: v }, true)" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>HUD 样式</span></div>
        <SegInput
          :model-value="g.theme.hudStyle"
          :options="[
            { value: 'pill', label: '胶囊' },
            { value: 'card', label: '卡片' },
            { value: 'minimal', label: '极简' },
          ]"
          @update:model-value="(v) => patchTheme('修改 HUD 样式', { hudStyle: v as GameSettings['theme']['hudStyle'] }, true, false)"
        />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="g.theme.radius" :min="0" :max="40" :step="1" suffix="px" @update:model-value="(v) => patchTheme('修改主题圆角', { radius: Math.max(0, Math.min(40, Math.round(v))) }, true)" />
        </div>
        <div class="field">
          <div class="field-label"><span>动效强度</span><em>{{ g.theme.motionIntensity.toFixed(2) }}</em></div>
          <NumberInput :model-value="g.theme.motionIntensity" :min="0" :max="1.25" :step="0.05" :precision="2" @update:model-value="(v) => patchTheme('修改动效强度', { motionIntensity: Math.max(0, Math.min(1.25, v)) }, true)" />
        </div>
      </div>
      <div class="field-hint">对比度要求：正文 ≥ 4.5:1、强调色 ≥ 3:1；动效强度 0 等同关闭，大于 1 仅放大弹性与粒子（仍受上限约束）。</div>
    </div>

    <!-- 动效档位 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>动效档位</span></div>
      <SegInput
        :model-value="g.motion.level"
        :options="[
          { value: 'auto', label: '自动' },
          { value: 'full', label: '完整' },
          { value: 'calm', label: '舒缓' },
          { value: 'off', label: '关闭' },
        ]"
        @update:model-value="(v) => patch('修改动效档位', (game) => { game.motion.level = v as GameSettings['motion']['level']; }, false)"
      />
      <div class="cfg-row">
        <span>遵循系统「减少动效」设置</span>
        <ToggleInput :model-value="g.motion.respectSystem" label="切换遵循系统减少动效" @update:model-value="(v) => patch('切换遵循系统减少动效', (game) => { game.motion.respectSystem = v; }, false)" />
      </div>
      <div class="field-hint">自动：默认完整，系统开启「减少动效」时降为舒缓；舒缓：转场缩短为 150ms 淡入淡出，无粒子与屏震；关闭：0ms 直接切页并显示静态终态。</div>
    </div>

    <!-- 反馈 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>答题反馈</span>
        <ToggleInput :model-value="g.feedback.enabled" label="启用答题反馈" @update:model-value="(v) => patchFeedback('切换答题反馈', (fb) => { fb.enabled = v; }, false)" />
      </div>
      <template v-if="g.feedback.enabled">
        <div class="field">
          <div class="field-label"><span>反馈强度</span></div>
          <SegInput
            :model-value="g.feedback.intensity"
            :options="[
              { value: 'auto', label: '自动' },
              { value: 'light', label: '轻量' },
              { value: 'heavy', label: '丰富' },
            ]"
            @update:model-value="(v) => patchFeedback('修改反馈强度', (fb) => { fb.intensity = v as FeedbackSettings['intensity']; }, false)"
          />
        </div>
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>粒子上限</span><em>{{ g.feedback.particles.maxActive }} / 200</em></div>
            <NumberInput :model-value="g.feedback.particles.maxActive" :min="0" :max="200" :step="10" suffix="个" @update:model-value="(v) => patchFeedback('修改粒子上限', (fb) => { fb.particles.maxActive = Math.max(0, Math.min(200, Math.round(v))); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>飘字上限</span><em>{{ g.feedback.floatText.maxActive }} / 12</em></div>
            <NumberInput :model-value="g.feedback.floatText.maxActive" :min="1" :max="12" :step="1" suffix="个" @update:model-value="(v) => patchFeedback('修改飘字上限', (fb) => { fb.floatText.maxActive = Math.max(1, Math.min(12, Math.round(v))); })" />
          </div>
        </div>
        <div class="toggle-grid insp-row-space">
          <div class="toggle-cell"><span>粒子特效</span><ToggleInput :model-value="g.feedback.particles.enabled" label="切换粒子特效" @update:model-value="(v) => patchFeedback('切换粒子特效', (fb) => { fb.particles.enabled = v; }, false)" /></div>
          <div class="toggle-cell"><span>飘字（+XP / 连击）</span><ToggleInput :model-value="g.feedback.floatText.enabled" label="切换飘字" @update:model-value="(v) => patchFeedback('切换飘字', (fb) => { fb.floatText.enabled = v; }, false)" /></div>
          <div class="toggle-cell"><span>弹性缩放</span><ToggleInput :model-value="g.feedback.elasticScale" label="切换弹性缩放" @update:model-value="(v) => patchFeedback('切换弹性缩放', (fb) => { fb.elasticScale = v; }, false)" /></div>
          <div class="toggle-cell"><span>闪色高亮</span><ToggleInput :model-value="g.feedback.flash" label="切换闪色高亮" @update:model-value="(v) => patchFeedback('切换闪色高亮', (fb) => { fb.flash = v; }, false)" /></div>
          <div class="toggle-cell"><span>屏幕震动（默认关）</span><ToggleInput :model-value="g.feedback.screenShake.enabled" label="切换屏幕震动" @update:model-value="(v) => patchFeedback('切换屏幕震动', (fb) => { fb.screenShake.enabled = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示浮动 XP</span><ToggleInput :model-value="g.feedback.showFloatingXp" label="切换浮动 XP" @update:model-value="(v) => patchFeedback('切换浮动 XP', (fb) => { fb.showFloatingXp = v; }, false)" /></div>
        </div>
        <div v-if="g.feedback.screenShake.enabled" class="field insp-row-space">
          <div class="field-label"><span>屏震最大偏移</span></div>
          <NumberInput :model-value="g.feedback.screenShake.maxOffsetPx" :min="4" :max="18" :step="1" suffix="px" @update:model-value="(v) => patchFeedback('修改屏震偏移', (fb) => { fb.screenShake.maxOffsetPx = Math.max(4, Math.min(18, Math.round(v))); })" />
        </div>
        <div class="field-hint">
          首反馈预算 {{ g.feedback.firstFeedbackBudgetMs }}ms（视觉 ≤{{ g.feedback.visualBudgetMs }}ms、声音 ≤{{ g.feedback.soundBudgetMs }}ms）；减少动效档位下自动停用粒子、屏震与弹性。
        </div>
      </template>
    </div>

    <!-- 声音 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>声音</span>
        <ToggleInput :model-value="g.sound.enabled" label="启用合成音效" @update:model-value="(v) => patch('切换合成音效', (game) => { game.sound.enabled = v; }, false)" />
      </div>
      <template v-if="g.sound.enabled">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>音量</span><em>{{ Math.round(g.sound.volume * 100) }}%</em></div>
            <NumberInput :model-value="g.sound.volume" :min="0" :max="1" :step="0.05" :precision="2" @update:model-value="(v) => patch('修改音效音量', (game) => { game.sound.volume = Math.max(0, Math.min(1, v)); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>默认静音</span></div>
            <ToggleInput :model-value="g.sound.mutedByDefault" label="切换默认静音" @update:model-value="(v) => patch('切换默认静音', (game) => { game.sound.mutedByDefault = v; }, false)" />
          </div>
        </div>
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>背景音乐（默认关）</span></div>
            <ToggleInput :model-value="g.sound.music.enabled" label="切换背景音乐" @update:model-value="(v) => patch('切换背景音乐', (game) => { game.sound.music.enabled = v; }, false)" />
          </div>
          <div class="field">
            <div class="field-label"><span>音乐音量</span><em>{{ Math.round(g.sound.music.volume * 100) }}%</em></div>
            <NumberInput :model-value="g.sound.music.volume" :min="0" :max="0.5" :step="0.02" :precision="2" :disabled="!g.sound.music.enabled" @update:model-value="(v) => patch('修改音乐音量', (game) => { game.sound.music.volume = Math.max(0, Math.min(0.5, v)); })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>模板音色</span><em>{{ activeSoundProfile?.label ?? '跟随主题' }}</em></div>
          <SelectInput :model-value="g.sound.preset ?? ''" :options="soundPresetOptions" @update:model-value="setSoundPreset" />
          <div class="field-hint">{{ soundProfileSummary }}</div>
        </div>
        <div class="field-hint">全部音效由运行时 Web Audio 实时合成，不占素材体积；每套内置模板自带专属调式与音色，导出后左下角静音按钮可随时静音或调节音量。</div>
      </template>
    </div>

    <!-- HUD -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>HUD 抬头显示</span>
        <ToggleInput :model-value="g.hud.enabled" label="启用 HUD" @update:model-value="(v) => patchHud('切换 HUD', { enabled: v }, false)" />
      </div>
      <template v-if="g.hud.enabled">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>位置</span></div>
            <SelectInput :model-value="g.hud.position" :options="hudPositionOptions" @update:model-value="(v) => patchHud('修改 HUD 位置', { position: v as HudSettings['position'] }, false)" />
          </div>
          <div class="field">
            <div class="field-label"><span>缩放</span></div>
            <NumberInput :model-value="g.hud.scale" :min="0.75" :max="1.5" :step="0.05" :precision="2" suffix="倍" @update:model-value="(v) => patchHud('修改 HUD 缩放', { scale: Math.max(0.75, Math.min(1.5, v)) })" />
          </div>
        </div>
        <div class="toggle-grid insp-row-space">
          <div class="toggle-cell"><span>显示 XP</span><ToggleInput :model-value="g.hud.showXp" label="切换显示 XP" @update:model-value="(v) => patchHud('切换 HUD 显示 XP', { showXp: v }, false)" /></div>
          <div class="toggle-cell"><span>显示等级</span><ToggleInput :model-value="g.hud.showLevel" label="切换显示等级" @update:model-value="(v) => patchHud('切换 HUD 显示等级', { showLevel: v }, false)" /></div>
          <div class="toggle-cell"><span>显示分数（默认关）</span><ToggleInput :model-value="g.hud.showScore" label="切换显示分数" @update:model-value="(v) => patchHud('切换 HUD 显示分数', { showScore: v }, false)" /></div>
          <div class="toggle-cell"><span>显示连击</span><ToggleInput :model-value="g.hud.showCombo" label="切换显示连击" @update:model-value="(v) => patchHud('切换 HUD 显示连击', { showCombo: v }, false)" /></div>
          <div class="toggle-cell"><span>显示进度</span><ToggleInput :model-value="g.hud.showProgress" label="切换显示进度" @update:model-value="(v) => patchHud('切换 HUD 显示进度', { showProgress: v }, false)" /></div>
          <div class="toggle-cell"><span>封面页隐藏 HUD</span><ToggleInput :model-value="g.hud.hideOnCover" label="切换封面隐藏 HUD" @update:model-value="(v) => patchHud('切换封面隐藏 HUD', { hideOnCover: v }, false)" /></div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>连击显示样式</span></div>
          <SegInput
            :model-value="g.hud.comboDisplay"
            :options="[
              { value: 'chip', label: '徽标' },
              { value: 'flame', label: '火焰' },
            ]"
            @update:model-value="(v) => patchHud('修改连击显示样式', { comboDisplay: v as HudSettings['comboDisplay'] }, false)"
          />
        </div>
        <div class="field-hint">分数默认隐藏（showScore = false），避免学生把注意力放在比分上；可按课堂需要开启。</div>
      </template>
    </div>

    <!-- 开场目标卡 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>开场目标卡</span>
        <ToggleInput :model-value="g.hud.goalCard.enabled" label="启用开场目标卡" @update:model-value="(v) => patch('切换开场目标卡', (game) => { game.hud.goalCard.enabled = v; }, false)" />
      </div>
      <template v-if="g.hud.goalCard.enabled">
        <div class="field">
          <div class="field-label"><span>目标标题</span><em>{{ g.hud.goalCard.title.length }}/24</em></div>
          <TextInput :model-value="g.hud.goalCard.title" placeholder="如 考取光合工程师认证" :maxlength="24" @update:model-value="(v) => patch('修改目标卡标题', (game) => { game.hud.goalCard.title = v.slice(0, 24); })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>目标要点（{{ g.hud.goalCard.points.length }} / 3）</span>
            <button type="button" class="insp-link-btn" :disabled="g.hud.goalCard.points.length >= 3" @click="addGoalPoint">+ 添加要点</button>
          </div>
          <div v-if="g.hud.goalCard.points.length === 0" class="field-hint">暂无要点。建议 0–3 条，每屏显示一条并支持一键开始。</div>
          <div v-for="(point, index) in g.hud.goalCard.points" :key="index" class="goal-point-row">
            <div class="goal-point-input">
              <TextInput :model-value="point" placeholder="如 说出光合作用三步" :maxlength="24" @update:model-value="(v) => setGoalPoint(index, v)" />
            </div>
            <button type="button" class="goal-point-remove" title="删除要点" aria-label="删除要点" @click="removeGoalPoint(index)">×</button>
          </div>
        </div>
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>预计用时（分钟）</span></div>
            <NumberInput :model-value="g.hud.goalCard.minutes" :min="0" :max="120" :step="1" suffix="分钟" @update:model-value="(v) => patch('修改目标卡用时', (game) => { game.hud.goalCard.minutes = Math.max(0, Math.min(120, Math.round(v))); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>奖励预告</span><em>{{ g.hud.goalCard.rewardPreview.length }}/24</em></div>
            <TextInput :model-value="g.hud.goalCard.rewardPreview" placeholder="如 光合工程师证书" :maxlength="24" @update:model-value="(v) => patch('修改目标卡奖励预告', (game) => { game.hud.goalCard.rewardPreview = v.slice(0, 24); })" />
          </div>
        </div>
        <div class="field-hint">开启后会在首个非封面页显示一屏目标卡，支持一键开始或跳过，不阻断课堂节奏。</div>
      </template>
    </div>

    <!-- 结算 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>结算页</span>
        <ToggleInput :model-value="g.results.enabled" label="启用结算页" @update:model-value="(v) => patch('切换结算页', (game) => { game.results.enabled = v; }, false)" />
      </div>
      <template v-if="g.results.enabled">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>打开时机</span></div>
            <SelectInput :model-value="g.results.trigger" :options="resultsTriggerOptions" @update:model-value="(v) => patchResults('修改结算触发时机', (r) => { r.trigger = v as ResultsSettings['trigger']; }, false)" />
          </div>
          <div class="field">
            <div class="field-label"><span>延迟打开</span></div>
            <NumberInput :model-value="g.results.delayMs" :min="0" :max="3000" :step="100" suffix="ms" @update:model-value="(v) => patchResults('修改结算延迟', (r) => { r.delayMs = Math.max(0, Math.min(3000, Math.round(v))); })" />
          </div>
        </div>
        <div v-if="g.results.trigger === 'page'" class="field insp-row-space">
          <div class="field-label"><span>触发页面</span></div>
          <SelectInput :model-value="g.results.pageId ?? ''" :options="pageOptions" placeholder="选择页面" @update:model-value="(v) => patchResults('修改结算触发页面', (r) => { r.pageId = String(v); }, false)" />
        </div>
        <div class="toggle-grid insp-row-space">
          <div class="toggle-cell"><span>允许跳过结算动画</span><ToggleInput :model-value="g.results.skippable" label="切换结算可跳过" @update:model-value="(v) => patchResults('切换结算可跳过', (r) => { r.skippable = v; }, false)" /></div>
          <div class="toggle-cell"><span>全屏庆祝（每课最多一次）</span><ToggleInput :model-value="g.results.fullscreenCelebration" label="切换全屏庆祝" @update:model-value="(v) => patchResults('切换全屏庆祝', (r) => { r.fullscreenCelebration = v; }, false)" /></div>
          <div class="toggle-cell"><span>完成后自动打开一次</span><ToggleInput :model-value="g.results.autoOpenOnce" label="切换自动打开结算" @update:model-value="(v) => patchResults('切换自动打开结算', (r) => { r.autoOpenOnce = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示分数</span><ToggleInput :model-value="g.results.showScore" label="切换结算显示分数" @update:model-value="(v) => patchResults('切换结算显示分数', (r) => { r.showScore = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示正确率</span><ToggleInput :model-value="g.results.showAccuracy" label="切换结算显示正确率" @update:model-value="(v) => patchResults('切换结算显示正确率', (r) => { r.showAccuracy = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示最高连击</span><ToggleInput :model-value="g.results.showCombo" label="切换结算显示最高连击" @update:model-value="(v) => patchResults('切换结算显示最高连击', (r) => { r.showCombo = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示用时</span><ToggleInput :model-value="g.results.showTime" label="切换结算显示用时" @update:model-value="(v) => patchResults('切换结算显示用时', (r) => { r.showTime = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示错题清单</span><ToggleInput :model-value="g.results.showWrongList" label="切换结算显示错题清单" @update:model-value="(v) => patchResults('切换结算显示错题清单', (r) => { r.showWrongList = v; }, false)" /></div>
          <div class="toggle-cell"><span>显示徽章墙</span><ToggleInput :model-value="g.results.showBadges" label="切换结算显示徽章墙" @update:model-value="(v) => patchResults('切换结算显示徽章墙', (r) => { r.showBadges = v; }, false)" /></div>
        </div>
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>主按钮文案</span><em>{{ g.results.ctaText.length }}/12</em></div>
            <TextInput :model-value="g.results.ctaText" placeholder="再挑战一次" :maxlength="12" @update:model-value="(v) => patchResults('修改结算按钮文案', (r) => { r.ctaText = v.slice(0, 12); })" />
          </div>
          <div class="field">
            <div class="field-label"><span>主按钮行为</span></div>
            <SelectInput :model-value="g.results.ctaAction" :options="ctaActionOptions" @update:model-value="(v) => patchResults('修改结算按钮行为', (r) => { r.ctaAction = v as ResultsSettings['ctaAction']; }, false)" />
          </div>
        </div>
        <div class="acts-head"><span>结算四幕</span><em :class="{ 'is-warn': !actsInRange }">合计 {{ totalActMs }}ms（建议 4000–8000ms）</em></div>
        <!-- 四幕时长占比条：直观看到各幕相对长度，停用幕以斜纹显示 -->
        <div v-if="actSegments.length > 0" class="acts-timeline" aria-hidden="true">
          <span v-for="(seg, index) in actSegments" :key="seg.id" class="acts-seg" :class="[`seg-${seg.id}`, { 'is-off': !seg.enabled }]" :style="{ flexGrow: seg.width }" :title="`${seg.label} · ${seg.enabled ? '启用' : '停用'}`">{{ index + 1 }}</span>
        </div>
        <div v-for="act in g.results.acts" :key="act.id" class="act-row">
          <span class="act-label">{{ ACT_LABELS[act.id] }}</span>
          <div class="act-toggle">
            <ToggleInput :model-value="act.enabled" :label="`启用${ACT_LABELS[act.id]}`" @update:model-value="(v) => patchAct(act.id, '切换结算幕启用', { enabled: v }, false)" />
          </div>
          <div class="act-duration">
            <NumberInput :model-value="act.durationMs" :min="120" :max="4000" :step="100" suffix="ms" @update:model-value="(v) => patchAct(act.id, '修改结算幕时长', { durationMs: Math.max(120, Math.min(4000, Math.round(v))) })" />
          </div>
        </div>
        <div class="field-hint">结算按成绩单 → 星级 → XP 与徽章 → 行动按钮四幕依次呈现；错题固定在第 1 幕成绩单中。</div>
      </template>
    </div>

    <!-- 节奏编排默认值与性能策略（只读） -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>默认值与性能策略（只读）</span></div>
      <div class="readonly-grid">
        <div class="readonly-card">
          <strong>节奏编排默认值</strong>
          <span>错峰步长 {{ BEAT_DEFAULTS.staggerMs }}ms · 首屏预算 {{ BEAT_DEFAULTS.firstScreenBudgetMs }}ms · 退场加速 {{ BEAT_DEFAULTS.exitAcceleration }}</span>
          <em>单段入场钳制 {{ BEAT_DEFAULTS.segmentMinMs }}–{{ BEAT_DEFAULTS.segmentMaxMs }}ms；每页可在「页面属性 › 节奏编排」中开启并单独覆盖。</em>
        </div>
        <div class="readonly-card">
          <strong>性能降级阈值</strong>
          <span>采样窗口 {{ g.perf.windowFrames }} 帧 / 每 {{ g.perf.sampleEveryFrames }} 帧取样 · 降级：连续 {{ (g.perf.degradeSustainMs / 1000).toFixed(0) }} 秒平均 &gt; {{ g.perf.avgDegradeMs }}ms 或 P95 &gt; {{ g.perf.p95DegradeMs }}ms · 回升：连续 {{ (g.perf.recoverSustainMs / 1000).toFixed(0) }} 秒平均 &lt; {{ g.perf.avgRecoverMs }}ms</span>
          <em>分辨率缩放 {{ g.perf.tier1ResolutionScale }} / {{ g.perf.tier2ResolutionScale }} / {{ g.perf.tier3ResolutionScale }}；粒子系数 {{ g.perf.tier2ParticleFactor }} / {{ g.perf.tier3ParticleFactor }}；飘字系数 {{ g.perf.tier2FloatTextFactor }} / {{ g.perf.tier3FloatTextFactor }}；tier 3 帧率上限 {{ g.perf.tier3MaxFps }}fps。</em>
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
.cfg-em {
  font-style: normal;
  font-weight: 400;
  font-size: 10.5px;
  color: var(--faint);
  font-family: var(--font-mono);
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
.toggle-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0 -2px;
}
.toggle-cell {
  margin: 2px;
  padding: 4px 8px;
  border-radius: 7px;
  background: var(--paper);
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  font-size: 12px;
  color: var(--text-2);
}
.goal-point-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.goal-point-input {
  flex: 1;
  min-width: 0;
}
.goal-point-remove {
  width: 26px;
  height: 26px;
  flex: none;
  margin-left: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.goal-point-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.acts-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-2);
}
.acts-head em {
  font-style: normal;
  font-weight: 400;
  font-size: 10.5px;
  color: var(--faint);
  font-family: var(--font-mono);
}
.act-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.act-label {
  width: 132px;
  flex: none;
  font-size: 11.5px;
  color: var(--text-2);
}
.act-toggle {
  flex: none;
  margin-right: 8px;
}
.act-duration {
  flex: 1;
  min-width: 0;
}
.readonly-grid {
  display: grid;
  grid-template-columns: 1fr;
}
.readonly-card {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--paper);
  font-size: 11px;
  line-height: 1.6;
  color: var(--muted);
}
.readonly-card strong {
  font-size: 11.5px;
  color: var(--text-2);
}
.readonly-card em {
  margin-top: 2px;
  font-style: normal;
  color: var(--faint);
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

/* 视觉增强：开关单元格与只读策略卡 */
.toggle-cell {
  margin: 3px;
  padding: 5px 9px;
  border: 1px solid rgba(29, 92, 84, 0.08);
  border-radius: 8px;
  background: linear-gradient(180deg, #ffffff, #f7faf9);
}
.toggle-grid {
  margin: 0 -3px;
}
.readonly-card {
  padding: 10px 12px;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: linear-gradient(180deg, #ffffff, #f7faf9);
}
.readonly-card + .readonly-card {
  margin-top: 6px;
}
.cfg-subtitle .cfg-em {
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.07);
  color: var(--text-2);
}

/* 视觉增强：对比度状态胶囊、主题实时预览与结算四幕占比条 */
.contrast-chips {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.contrast-chip {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  margin: 2px 0 2px 5px;
  border-radius: 999px;
  background: rgba(244, 183, 64, 0.18);
  color: #8a5a00;
  font-style: normal;
  font-weight: 500;
  font-size: 10px;
  font-family: var(--font-mono);
  white-space: nowrap;
}
.contrast-chip .ui-icon {
  margin-right: 3px;
}
.contrast-chip.is-ok {
  background: rgba(30, 158, 114, 0.12);
  color: #157a58;
}
.theme-preview {
  margin-top: 8px;
  padding: 12px;
  border-radius: 12px;
  background: radial-gradient(120% 150% at 15% 0%, #1b4a45, #0c201e 72%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 5px 14px rgba(8, 22, 20, 0.18);
  overflow: hidden;
}
.theme-preview-stage {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.theme-preview-hud {
  flex: 1;
  min-width: 0;
  margin-right: 10px;
  padding: 6px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tp-surface) 88%, transparent);
  border: 1px solid color-mix(in srgb, var(--tp-accent2) 55%, transparent);
}
.theme-preview-hud.hud-card {
  border-radius: var(--tp-radius);
}
.theme-preview-hud.hud-minimal {
  background: transparent;
  border-color: transparent;
  padding-left: 0;
  padding-right: 0;
}
.tp-hud-top {
  display: flex;
  align-items: center;
}
.tp-level {
  flex: none;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: linear-gradient(145deg, var(--tp-accent), color-mix(in srgb, var(--tp-accent) 68%, #000));
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
}
.tp-xp {
  flex: 1;
  height: 6px;
  margin: 0 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tp-text) 18%, transparent);
  overflow: hidden;
}
.tp-xp i {
  display: block;
  width: 62%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--tp-accent2), var(--tp-accent));
}
.tp-combo {
  flex: none;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: linear-gradient(180deg, #ffd06a, #f4b740);
  color: #3d2a00;
  font-size: 9.5px;
  font-weight: 600;
}
.theme-preview-goal {
  flex: none;
  width: 148px;
  padding: 8px 10px;
  border-radius: var(--tp-radius);
  background: var(--tp-surface);
  color: var(--tp-text);
  border-top: 3px solid var(--tp-accent);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
}
.theme-preview-goal strong {
  font-size: 11px;
}
.theme-preview-goal span {
  margin-top: 3px;
  font-size: 10px;
  opacity: 0.72;
}
.acts-head em.is-warn {
  color: #8a5a00;
}
.acts-timeline {
  display: flex;
  height: 20px;
  margin-top: 6px;
  border-radius: 7px;
  overflow: hidden;
  background: var(--paper-2);
  box-shadow: inset 0 1px 2px rgba(14, 27, 28, 0.08);
}
.acts-seg {
  flex-basis: 0;
  flex-shrink: 1;
  min-width: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid rgba(255, 255, 255, 0.65);
  color: rgba(255, 255, 255, 0.92);
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  transition: flex-grow 0.18s ease;
}
.acts-seg:last-child {
  border-right: none;
}
.acts-seg.seg-report {
  background: linear-gradient(180deg, #2b8f82, #1d5c54);
}
.acts-seg.seg-stars {
  background: linear-gradient(180deg, #6bdccf, #35a99b);
}
.acts-seg.seg-xp {
  background: linear-gradient(180deg, #ffd06a, #e0a125);
  color: #4a3300;
}
.acts-seg.seg-cta {
  background: linear-gradient(180deg, #ff9b82, #e06547);
}
.acts-seg.is-off {
  background: repeating-linear-gradient(110deg, #c8d5d0 0 5px, #e4ebe8 5px 10px);
  color: transparent;
}
</style>
