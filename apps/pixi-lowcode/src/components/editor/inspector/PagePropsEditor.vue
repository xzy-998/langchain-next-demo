<script setup lang="ts">
/**
 * 页面属性面板：页面名称、背景（纯色/渐变/图片+遮罩）、切换过渡、备注、自动翻页秒数与旁白音频。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { EASING_OPTIONS } from '@/shared/animation';
import type { NarrationConfig, Page, PageBackground, PageTransition, TransitionType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const store = useEditorStore();

const page = computed<Page | null>(() => store.currentPage);

function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const current = page.value;
  if (!current) return;
  store.updateCurrentPage(label, (p) => {
    if (p.id === current.id) fn(p);
  }, { coalesce });
}

const transitionOptions: { value: TransitionType; label: string }[] = [
  { value: 'fade', label: '淡入淡出' },
  { value: 'slideLeft', label: '向左滑动' },
  { value: 'slideRight', label: '向右滑动' },
  { value: 'slideUp', label: '向上滑动' },
  { value: 'slideDown', label: '向下滑动' },
  { value: 'push', label: '推入' },
  { value: 'zoom', label: '缩放' },
  { value: 'flip', label: '翻转' },
  { value: 'wipe', label: '擦除' },
  { value: 'circle', label: '圆形展开' },
  { value: 'blinds', label: '百叶窗' },
  { value: 'cube', label: '立方翻转' },
  { value: 'none', label: '无过渡' },
];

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
</script>

<template>
  <div v-if="page" class="page-props">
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

    <section class="insp-section">
      <div class="insp-section-title">页面背景</div>
      <div class="insp-section-body">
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
          <SelectInput :model-value="page.transition.type" :options="transitionOptions" @update:model-value="(v) => patchTransition('修改页面过渡', { type: v as TransitionType }, false)" />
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
        <div class="field-hint">从其他页面跳转到本页时播放此过渡；第一页或重置当前页时直接显示。</div>
      </div>
    </section>

    <section class="insp-section">
      <div class="insp-section-title">演讲者备注</div>
      <div class="insp-section-body">
        <TextInput :model-value="page.notes" multiline placeholder="写下这一页的讲解要点、时间提示或提问设计…" @update:model-value="(v) => apply('编辑页面备注', (p) => { p.notes = v; })" />
        <div class="field-hint">备注不会显示在画布上；在导出选项中开启「显示备注」后，播放时可按 N 或点击备注按钮查看。</div>
      </div>
    </section>

    <section class="insp-section">
      <div class="insp-section-title">自动翻页</div>
      <div class="insp-section-body">
        <div class="field">
          <div class="field-label"><span>停留秒数</span><em>{{ page.autoAdvanceSec > 0 ? '自动翻页已开启' : '已关闭' }}</em></div>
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
    </section>
  </div>
</template>

<style scoped>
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
</style>
