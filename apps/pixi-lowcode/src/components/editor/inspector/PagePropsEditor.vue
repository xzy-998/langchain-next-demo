<script setup lang="ts">
/**
 * 页面属性面板：页面名称、背景（纯色/渐变/图片+遮罩）、切换过渡（含退出比例）、章节过场、节奏编排、
 * 本页引导、游戏化钩子、备注、自动翻页秒数与旁白音频。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { EASING_OPTIONS } from '@/shared/animation';
import { TRANSITION_OPTIONS, TRANSITION_SPECS, transitionExitRatio } from '@/shared/transitionOptions';
import { validateGameSettings } from '@/shared/validation';
import type { NarrationConfig, Page, PageBackground, PageTransition, TransitionType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import BeatFields from './BeatFields.vue';
import ChapterFields from './ChapterFields.vue';
import ChoreographyFields from './ChoreographyFields.vue';
import GameHooksFields from './GameHooksFields.vue';
import GuideFields from './GuideFields.vue';

const store = useEditorStore();

const page = computed<Page | null>(() => store.currentPage);

function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const current = page.value;
  if (!current) return;
  store.updateCurrentPage(label, (p) => {
    if (p.id === current.id) fn(p);
  }, { coalesce });
}

const transitionOptions = TRANSITION_OPTIONS;

const easingOptions = computed(() => EASING_OPTIONS.map((item) => ({ value: item.id, label: item.label })));

const imageAssets = computed(() => (store.project?.assets ?? []).filter((asset) => asset.kind === 'image'));
const imageOptions = computed(() => [
  { value: '', label: imageAssets.value.length > 0 ? '选择背景图片' : '暂无图片，请先在「素材」上传' },
  ...imageAssets.value.map((asset) => ({ value: asset.id, label: asset.name })),
]);

const audioAssets = computed(() => (store.project?.assets ?? []).filter((asset) => asset.kind === 'audio'));
const audioOptions = computed(() => [
  { value: '', label: audioAssets.value.length > 0 ? '选择旁白音频' : '暂无音频，请先在「素材」上传' },
  ...audioAssets.value.map((asset) => ({ value: asset.id, label: asset.name })),
]);

const overlayPercent = computed(() => Math.round((page.value?.background.overlayOpacity ?? 0) * 100));

/** 将十六进制颜色与 0–1 不透明度组合为 rgba() 字符串，供背景预览叠加遮罩 */
function colorWithAlpha(hex: string, opacity: number): string {
  const raw = (hex || '#000000').trim().replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  const alpha = Math.max(0, Math.min(1, opacity)).toFixed(2);
  if (Number.isNaN(num)) return `rgba(0, 0, 0, ${alpha})`;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

/** 页面背景实时预览样式：把纯色 / 渐变 / 图片底衬与遮罩叠成一个色块，便于直观看清当前背景 */
const backgroundPreviewStyle = computed<Record<string, string>>(() => {
  const bg = page.value?.background;
  if (!bg) return { background: 'transparent' };
  const base = bg.type === 'gradient' ? `linear-gradient(${bg.angle ?? 135}deg, ${bg.color}, ${bg.color2 ?? bg.color})` : bg.color;
  const pattern = bg.type === 'image' ? 'repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.14) 0 10px, rgba(255, 255, 255, 0) 10px 20px), ' : '';
  const overlay = bg.overlayOpacity > 0 ? `${colorWithAlpha(bg.overlayColor, bg.overlayOpacity)}, ` : '';
  return { background: `${overlay}${pattern}${base}` };
});

/** 背景类型切换时补齐默认值 */
function setBgType(type: PageBackground['type']): void {
  apply('修改页面背景类型', (p) => {
    p.background.type = type;
  }, false);
}

function patchBg(label: string, patch: Partial<PageBackground>, coalesce = true): void {
  apply(label, (p) => {
    Object.assign(p.background, patch);
  }, coalesce);
}

function patchTransition(label: string, patch: Partial<PageTransition>, coalesce = true): void {
  apply(label, (p) => {
    Object.assign(p.transition, patch);
  }, coalesce);
}

/** 旁白是否启用 */
const narrationEnabled = computed({
  get: () => !!page.value?.narration,
  set: (value: boolean) => {
    apply('切换页面旁白', (p) => {
      if (value) {
        p.narration = { assetId: audioOptions.value.find((item) => item.value)?.value ?? '', autoplay: true, loop: false };
      } else {
        p.narration = null;
      }
    }, false);
  },
});

function patchNarration(label: string, patch: Partial<NarrationConfig>, coalesce = true): void {
  apply(label, (p) => {
    if (p.narration) Object.assign(p.narration, patch);
  }, coalesce);
}

const enterDurationHint = computed(() => {
  const items = store.scheduleItems;
  if (items.length === 0) return '本页暂无入场动画';
  const total = Math.max(0, ...items.filter((item) => !item.infinite).map((item) => item.end));
  return `本页 ${items.length} 个入场片段，总时长约 ${(total / 1000).toFixed(1)} 秒`;
});

/** 当前页退出占比（百分比整数）：未显式设置时取转场语义默认值 */
const exitPercent = computed(() => Math.round(transitionExitRatio(page.value?.transition ?? { type: 'fade' }) * 100));

/** 切换转场类型：按需把时长带入新类型默认值并把缓动切换为新页进入缓动；切到章节过场时补齐章节卡 */
function changeTransitionType(value: string | number): void {
  apply('修改页面过渡', (p) => {
    const oldType = p.transition.type;
    const nextType = String(value) as TransitionType;
    const oldSpec = TRANSITION_SPECS[oldType];
    const nextSpec = TRANSITION_SPECS[nextType];
    if (p.transition.duration === oldSpec.defaultDurationMs || p.transition.duration === 420) {
      p.transition.duration = nextSpec.defaultDurationMs;
    }
    p.transition.easing = nextSpec.enterEasing;
    p.transition.type = nextType;
    if (nextType === 'chapter' && !p.chapter) {
      p.chapter = { enabled: true, index: '01', total: '02', title: p.name.slice(0, 12), subtitle: '', holdMs: 600 };
    }
  }, false);
}

/** 修改退出占比（入参为百分比 25–40，转换为 0.25–0.4） */
function setExitPercent(percent: number): void {
  patchTransition('修改退出占比', { exitRatio: Math.max(0.25, Math.min(0.4, Math.round(percent) / 100)) });
}

/** 本页相关的游戏化校验问题（含与其他页共享的题型行为与全局告警） */
const pageIssues = computed(() => {
  const p = store.project;
  const current = page.value;
  if (!p || !current) return [];
  return validateGameSettings(p).filter((issue) => issue.field.startsWith(`pages.${current.id}`) || issue.field === 'game.enabled');
});
</script>

<template>
  <div v-if="page" class="page-props">
    <!-- 分组 01：画面与过渡（页面信息、背景、切换过渡与章节过场） -->
    <div class="insp-group">
      <div class="insp-group-head">
        <span class="insp-group-index">01</span>
        <span class="insp-group-label">画面与过渡</span>
        <em class="insp-group-chip">{{ page.background.type === 'gradient' ? '渐变背景' : page.background.type === 'image' ? '图片背景' : '纯色背景' }}</em>
      </div>
    <section class="insp-section">
      <div class="insp-section-title">页面信息</div>
      <div class="insp-section-body">
        <div class="field">
          <div class="field-label"><span>页面名称</span><em>第 {{ store.pageIndex + 1 }} / {{ store.pages.length }} 页</em></div>
          <TextInput :model-value="page.name" placeholder="页面名称" :maxlength="30" @update:model-value="(v) => store.renamePage(store.pageIndex, v)" />
        </div>
        <div class="page-stat-row">
          <span class="badge">{{ page.nodes.length }} 个元素</span>
          <span class="badge badge-gold">{{ store.scheduleItems.length }} 个入场动画</span>
          <span class="badge badge-mint">{{ page.interactions.length }} 个页面交互</span>
        </div>
        <div class="field-hint">{{ enterDurationHint }}</div>
      </div>
    </section>

    <!-- 本页相关校验提示 -->
    <section v-if="pageIssues.length > 0" class="insp-section page-issues">
      <div class="insp-section-title">配置检查（{{ pageIssues.length }}）</div>
      <div class="insp-section-body">
        <ul class="issue-list">
          <li v-for="(issue, index) in pageIssues" :key="index" class="issue-item" :class="'is-' + issue.level" :data-field="issue.field">
            {{ issue.message }}
          </li>
        </ul>
      </div>
    </section>

    <section class="insp-section">
      <div class="insp-section-title">页面背景</div>
      <div class="insp-section-body">
        <!-- 背景实时预览：叠合纯色 / 渐变 / 图片底衬与遮罩，便于直接确认当前效果 -->
        <div class="bg-preview" :style="backgroundPreviewStyle" aria-hidden="true">
          <span class="bg-preview-tag">{{ page.background.type === 'gradient' ? `${page.background.angle}° 渐变` : page.background.type === 'image' ? '图片底衬' : '纯色' }}</span>
        </div>
        <SegInput
          :model-value="page.background.type"
          :options="[
            { value: 'solid', label: '纯色' },
            { value: 'gradient', label: '渐变' },
            { value: 'image', label: '图片' },
          ]"
          @update:model-value="(v) => setBgType(v as PageBackground['type'])"
        />
        <div v-if="page.background.type === 'solid'" class="field insp-row-space">
          <div class="field-label"><span>背景颜色</span></div>
          <ColorInput :model-value="page.background.color" @update:model-value="(v) => patchBg('修改背景颜色', { color: v })" />
        </div>
        <template v-else-if="page.background.type === 'gradient'">
          <div class="field insp-row-space">
            <div class="field-label"><span>起始颜色</span></div>
            <ColorInput :model-value="page.background.color" @update:model-value="(v) => patchBg('修改渐变起始色', { color: v })" />
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>结束颜色</span></div>
            <ColorInput :model-value="page.background.color2" @update:model-value="(v) => patchBg('修改渐变结束色', { color2: v })" />
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>渐变角度</span></div>
            <div class="angle-row">
              <NumberInput :model-value="page.background.angle" :min="0" :max="360" :step="5" suffix="°" @update:model-value="(v) => patchBg('修改渐变角度', { angle: v })" />
              <button
                v-for="preset in [0, 90, 135, 180, 270]"
                :key="preset"
                type="button"
                class="angle-chip"
                :class="{ 'is-active': page.background.angle === preset }"
                :aria-pressed="page.background.angle === preset"
                @click="patchBg('修改渐变角度', { angle: preset })"
              >
                {{ preset }}°
              </button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="field insp-row-space">
            <div class="field-label"><span>背景图片</span></div>
            <SelectInput :model-value="page.background.imageAssetId" :options="imageOptions" @update:model-value="(v) => patchBg('选择背景图片', { imageAssetId: String(v) }, false)" />
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>图片适配</span></div>
            <SegInput
              :model-value="page.background.imageFit"
              :options="[
                { value: 'cover', label: '裁剪填满' },
                { value: 'contain', label: '完整显示' },
              ]"
              @update:model-value="(v) => patchBg('修改背景图片适配', { imageFit: v as PageBackground['imageFit'] }, false)"
            />
          </div>
          <div class="field insp-row-space">
            <div class="field-label"><span>底衬颜色（图片未加载时）</span></div>
            <ColorInput :model-value="page.background.color" @update:model-value="(v) => patchBg('修改背景底衬色', { color: v })" />
          </div>
        </template>

        <div class="field insp-row-space">
          <div class="field-label"><span>颜色遮罩</span><em>{{ overlayPercent }}%</em></div>
          <div class="overlay-row">
            <div class="overlay-color">
              <ColorInput :model-value="page.background.overlayColor" @update:model-value="(v) => patchBg('修改遮罩颜色', { overlayColor: v })" />
            </div>
            <div class="overlay-opacity">
              <NumberInput :model-value="overlayPercent" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => patchBg('修改遮罩不透明度', { overlayOpacity: v / 100 })" />
            </div>
          </div>
          <div class="field-hint">遮罩叠在背景之上、内容之下，可用来压暗图片背景以突出文字。</div>
        </div>
      </div>
    </section>

    <section class="insp-section">
      <div class="insp-section-title">切换过渡</div>
      <div class="insp-section-body">
        <div class="field">
          <div class="field-label"><span>进入本页的过渡效果</span></div>
          <SelectInput :model-value="page.transition.type" :options="transitionOptions" @update:model-value="changeTransitionType" />
        </div>
        <div v-if="page.transition.type !== 'none'" class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>过渡时长</span></div>
            <NumberInput :model-value="page.transition.duration" :min="0" :max="3000" :step="20" suffix="ms" @update:model-value="(v) => patchTransition('修改过渡时长', { duration: Math.max(0, Math.round(v)) })" />
          </div>
          <div class="field">
            <div class="field-label"><span>缓动曲线</span></div>
            <SelectInput :model-value="page.transition.easing" :options="easingOptions" @update:model-value="(v) => patchTransition('修改过渡缓动', { easing: v as PageTransition['easing'] }, false)" />
          </div>
        </div>
        <div v-if="page.transition.type !== 'none'" class="field insp-row-space">
          <div class="field-label"><span>退出占比</span><em>{{ exitPercent }}%</em></div>
          <NumberInput :model-value="exitPercent" :min="25" :max="40" :step="1" suffix="%" @update:model-value="setExitPercent" />
          <!-- 退场 / 进入时长占比示意条 -->
          <div class="transition-split" aria-hidden="true">
            <div class="transition-split-track"><span class="transition-split-exit" :style="{ width: `${exitPercent}%` }"></span></div>
            <div class="transition-split-labels">
              <span>旧页退场 {{ exitPercent }}%</span>
              <span>新页进入 {{ 100 - exitPercent }}%</span>
            </div>
          </div>
          <div class="field-hint">旧页退场阶段占总时长的比例（25%–40%）；切换过渡类型时会自动带入新类型的建议时长与进入缓动。</div>
        </div>
        <div class="field-hint">从其他页面跳转到本页时播放此过渡；第一页或重置当前页时直接显示。</div>
      </div>
    </section>

    <ChapterFields :page="page" />
    </div>

    <!-- 分组 02：课堂编排（节奏编排、本页引导与游戏化钩子） -->
    <div class="insp-group">
      <div class="insp-group-head">
        <span class="insp-group-index">02</span>
        <span class="insp-group-label">课堂编排</span>
        <em class="insp-group-chip" :class="{ 'is-on': !!page.beat?.enabled }">节奏 {{ page.beat?.enabled ? '开' : '关' }}</em>
        <em class="insp-group-chip" :class="{ 'is-on': !!page.guide?.enabled }">引导 {{ page.guide?.enabled ? '开' : '关' }}</em>
        <em class="insp-group-chip" :class="{ 'is-on': (page.gameHooks?.length ?? 0) > 0 }">钩子 {{ page.gameHooks?.length ?? 0 }}</em>
        <em class="insp-group-chip" :class="{ 'is-on': !!page.gate && page.gate.mode !== 'none' }">门禁 {{ page.gate && page.gate.mode !== 'none' ? '开' : '关' }}</em>
        <em class="insp-group-chip" :class="{ 'is-on': (page.checkpoints?.length ?? 0) > 0 }">检查点 {{ page.checkpoints?.length ?? 0 }}</em>
      </div>
      <BeatFields :page="page" />
      <ChoreographyFields :page="page" />
      <GuideFields :page="page" />
      <GameHooksFields :page="page" />
    </div>

    <!-- 分组 03：播放与讲解（演讲者备注、自动翻页与旁白音频） -->
    <div class="insp-group">
      <div class="insp-group-head">
        <span class="insp-group-index">03</span>
        <span class="insp-group-label">播放与讲解</span>
        <em class="insp-group-chip" :class="{ 'is-on': page.autoAdvanceSec > 0 }">自动翻页 {{ page.autoAdvanceSec > 0 ? '开' : '关' }}</em>
        <em class="insp-group-chip" :class="{ 'is-on': !!page.narration }">旁白 {{ page.narration ? '开' : '关' }}</em>
      </div>
    <section class="insp-section">
      <div class="insp-section-title">
        <span>演讲者备注</span>
        <em class="insp-title-meta">{{ page.notes.length }} 字</em>
      </div>
      <div class="insp-section-body">
        <TextInput :model-value="page.notes" multiline placeholder="写下这一页的讲解要点、时间提示或提问设计…" @update:model-value="(v) => apply('编辑页面备注', (p) => { p.notes = v; })" />
        <div class="field-hint">备注不会显示在画布上；在导出选项中开启「包含演讲者备注」后，播放时可按 N 或点击备注按钮查看。</div>
      </div>
    </section>

    <section class="insp-section">
      <div class="insp-section-title">自动翻页</div>
      <div class="insp-section-body">
        <div class="field">
          <div class="field-label"><span>停留秒数</span><em class="status-pill" :class="{ 'is-on': page.autoAdvanceSec > 0 }">{{ page.autoAdvanceSec > 0 ? '自动翻页已开启' : '已关闭' }}</em></div>
          <NumberInput :model-value="page.autoAdvanceSec" :min="0" :max="3600" :step="1" suffix="秒" @update:model-value="(v) => apply('修改自动翻页', (p) => { p.autoAdvanceSec = Math.max(0, v); })" />
          <div class="field-hint">大于 0 时，页面进入后经过该秒数自动进入下一页（最后一页是否循环由导出选项决定）。填 0 关闭。</div>
        </div>
      </div>
    </section>

    <section class="insp-section">
      <div class="insp-section-title">
        <span>旁白音频</span>
        <ToggleInput v-model="narrationEnabled" label="启用页面旁白" />
      </div>
      <div v-if="page.narration" class="insp-section-body">
        <div class="field">
          <div class="field-label"><span>音频素材</span></div>
          <SelectInput :model-value="page.narration.assetId" :options="audioOptions" @update:model-value="(v) => patchNarration('选择旁白音频', { assetId: String(v) }, false)" />
        </div>
        <div class="toggle-row">
          <span>进入页面自动播放</span>
          <ToggleInput :model-value="page.narration.autoplay" label="切换旁白自动播放" @update:model-value="(v) => patchNarration('切换旁白自动播放', { autoplay: v }, false)" />
        </div>
        <div class="toggle-row">
          <span>循环播放</span>
          <ToggleInput :model-value="page.narration.loop" label="切换旁白循环" @update:model-value="(v) => patchNarration('切换旁白循环', { loop: v }, false)" />
        </div>
        <div class="field-hint">浏览器可能拦截自动播放的声音，此时页面左下角会出现「点击播放旁白」按钮，点击即可开始。</div>
      </div>
      <div v-else class="insp-section-body">
        <div class="insp-note">尚未启用旁白；开启后可选择音频素材并设置自动播放与循环。</div>
      </div>
    </section>
    </div>
  </div>
</template>

<style scoped>
.bg-preview {
  position: relative;
  height: 78px;
  margin-bottom: 10px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 10px;
  box-shadow: 0 0 0 1px rgba(14, 27, 28, 0.08), 0 6px 14px rgba(14, 27, 28, 0.1);
  overflow: hidden;
}
.bg-preview::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);
  pointer-events: none;
}
.bg-preview-tag {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 1;
  height: 20px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: rgba(8, 20, 19, 0.62);
  color: #f2f7f5;
  font-size: 10.5px;
  letter-spacing: 0.02em;
  backdrop-filter: blur(4px);
}
.transition-split {
  margin-top: 8px;
}
.transition-split-track {
  height: 8px;
  border-radius: 999px;
  background: linear-gradient(90deg, #bfe9e2, #5fd3c4);
  overflow: hidden;
  box-shadow: inset 0 1px 2px rgba(14, 27, 28, 0.12);
}
.transition-split-exit {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #f4b740, #ffd06a);
  border-right: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 999px 0 0 999px;
  transition: width 0.16s ease;
}
.transition-split-labels {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 10.5px;
  color: var(--muted);
}
.insp-row-space {
  margin-top: 8px;
}
.page-stat-row {
  display: flex;
  flex-wrap: wrap;
  margin-top: 10px;
}
.page-stat-row .badge {
  margin-right: 6px;
  margin-bottom: 4px;
}
.angle-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.angle-row > :first-child {
  width: 84px;
  flex: none;
}
.angle-chip {
  height: 24px;
  padding: 0 7px;
  margin-left: 4px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: #fff;
  color: var(--muted);
  font-size: 11px;
  font-family: var(--font-mono);
  cursor: pointer;
}
.angle-chip:hover {
  color: var(--text);
  border-color: #bfcfc8;
}
.angle-chip.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #fff;
}
.overlay-row {
  display: flex;
  align-items: center;
}
.overlay-color {
  flex: 1;
  min-width: 0;
}
.overlay-opacity {
  width: 92px;
  flex: none;
  margin-left: 6px;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--text-2);
}
.page-issues {
  background: #fffaf0;
}
.issue-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.issue-item {
  position: relative;
  padding-left: 12px;
  font-size: 11.5px;
  line-height: 1.6;
  color: #8a5a00;
}
.issue-item + .issue-item {
  margin-top: 4px;
}
.issue-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 6px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #d99a1f;
}
.issue-item.is-error {
  color: var(--danger);
}
.issue-item.is-error::before {
  background: var(--danger);
}

/* 视觉增强：三组语义分组、组标题徽标与状态芯片 */
.insp-group {
  position: relative;
}
.insp-group + .insp-group {
  margin-top: 4px;
  border-top: 1px solid var(--line);
}
.insp-group-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 12px 14px 4px;
}
.insp-group-index {
  flex: none;
  height: 20px;
  padding: 0 6px;
  margin-right: 7px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  background: linear-gradient(145deg, rgba(244, 183, 64, 0.3), rgba(244, 183, 64, 0.12));
  color: #7a5600;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 700;
}
.insp-group-label {
  margin-right: 4px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.04em;
}
.insp-group-chip {
  height: 18px;
  padding: 0 6px;
  margin: 2px 0 2px 4px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--paper-2);
  color: var(--muted);
  font-style: normal;
  font-size: 10px;
  font-family: var(--font-mono);
  white-space: nowrap;
}
.insp-group-chip.is-on {
  background: rgba(95, 211, 196, 0.2);
  color: #0d5a51;
}
.insp-group-head + .insp-section {
  padding-top: 6px;
}
.status-pill {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--paper-2);
  color: var(--muted);
  font-style: normal;
  font-size: 10px;
  line-height: 1;
}
.status-pill::before {
  content: "";
  width: 5px;
  height: 5px;
  margin-right: 4px;
  border-radius: 50%;
  background: #9aa9a5;
}
.status-pill.is-on {
  background: rgba(95, 211, 196, 0.2);
  color: #0d5a51;
}
.status-pill.is-on::before {
  background: #1e9e72;
}
.insp-note {
  padding: 9px 10px;
  border: 1px dashed var(--line);
  border-radius: 9px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--muted);
}
.angle-chip {
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}
.angle-chip:hover {
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.06);
}
.angle-chip.is-active {
  background: linear-gradient(180deg, #174540, #0f2e2b);
  border-color: var(--pine);
  box-shadow: 0 2px 8px rgba(8, 22, 20, 0.22);
}
.insp-title-meta {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  color: var(--faint);
}
</style>
