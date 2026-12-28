<script setup lang="ts">
/**
 * 章节过场（Page.chapter）属性区：仅当页面过渡类型为「章节过场」时显示，
 * 提供章节序号、总章节数、标题、副标题与停留时长配置。
 */
import { computed } from 'vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { ChapterCard, Page } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ page: Page }>();
const store = useEditorStore();

/** 当前页章节卡内容（可能尚未创建） */
const chapter = computed<ChapterCard | undefined>(() => props.page.chapter);

/** 修改当前页（带 ID 守卫） */
function apply(label: string, fn: (p: Page) => void, coalesce = true): void {
  const target = props.page;
  store.updateCurrentPage(label, (p) => {
    if (p.id === target.id) fn(p);
  }, { coalesce });
}

/** 创建默认章节卡：当前页作为第 1 章、共 2 章的起点，停留 600ms */
function createChapter(): void {
  apply('创建章节过场内容', (p) => {
    if (!p.chapter) p.chapter = { enabled: true, index: '01', total: '02', title: p.name.slice(0, 12), subtitle: '', holdMs: 600 };
  }, false);
}

/** 修改章节卡字段并钳制长度 */
function patchChapter(label: string, patch: Partial<ChapterCard>, coalesce = true): void {
  apply(label, (p) => {
    if (p.chapter) Object.assign(p.chapter, patch);
  }, coalesce);
}

/** 启用或停用章节卡（停用后仍播放转场本体，不显示文字卡） */
function toggleChapter(enabled: boolean): void {
  apply('切换章节过场', (p) => {
    if (p.chapter) p.chapter.enabled = enabled;
  }, false);
}
</script>

<template>
  <section v-if="page.transition.type === 'chapter'" class="insp-section chapter-fields">
    <div class="insp-section-title">
      <span>章节过场</span>
      <ToggleInput v-if="chapter" :model-value="chapter.enabled" label="启用章节卡" @update:model-value="toggleChapter" />
    </div>
    <div class="insp-section-body">
      <template v-if="chapter">
        <div class="field-grid">
          <div class="field">
            <div class="field-label"><span>章节序号</span><em>{{ chapter.index.length }}/4</em></div>
            <TextInput :model-value="chapter.index" placeholder="01" :maxlength="4" @update:model-value="(v) => patchChapter('修改章节序号', { index: v.slice(0, 4) })" />
          </div>
          <div class="field">
            <div class="field-label"><span>总章节数</span><em>{{ chapter.total.length }}/4</em></div>
            <TextInput :model-value="chapter.total" placeholder="04" :maxlength="4" @update:model-value="(v) => patchChapter('修改总章节数', { total: v.slice(0, 4) })" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>章节标题</span><em>{{ chapter.title.length }}/12</em></div>
          <TextInput :model-value="chapter.title" placeholder="如 第一关 · 光合作用" :maxlength="12" @update:model-value="(v) => patchChapter('修改章节标题', { title: v.slice(0, 12) })" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>副标题</span><em>{{ chapter.subtitle.length }}/24</em></div>
          <TextInput :model-value="chapter.subtitle" placeholder="一句话说明本章目标" :maxlength="24" @update:model-value="(v) => patchChapter('修改章节副标题', { subtitle: v.slice(0, 24) })" />
        </div>
        <!-- 章节卡实时预览：展示序号、标题与副标题在当前配置下的外观 -->
        <div class="chapter-preview" aria-hidden="true">
          <div class="chapter-preview-index">{{ chapter.index || '01' }}<em>/ {{ chapter.total || '01' }}</em></div>
          <div class="chapter-preview-text">
            <strong>{{ chapter.title || '未填写标题' }}</strong>
            <span>{{ chapter.subtitle || '副标题将显示在这里' }}</span>
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>额外停留</span></div>
          <NumberInput :model-value="chapter.holdMs" :min="0" :max="2000" :step="50" suffix="ms" @update:model-value="(v) => patchChapter('修改章节停留时长', { holdMs: Math.max(0, Math.min(2000, Math.round(v))) })" />
          <div class="field-hint">章节卡在转场本体之外额外停留的时间；播放中可按任意键或点击立即跳过。当前显示「{{ chapter.index || '01' }} / {{ chapter.total || '01' }} · {{ chapter.title || '未填写标题' }}」。</div>
        </div>
        <div class="field-hint">章节过场适合在关卡或知识模块切换时使用；在「减少动效」模式下会以静态卡呈现。</div>
      </template>
      <template v-else>
        <div class="field-hint">尚未配置章节卡内容。创建后会显示章节序号、标题与副标题，并在转场后额外停留。</div>
        <button type="button" class="btn btn-sm chapter-create" @click="createChapter">创建章节卡内容</button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.chapter-create {
  margin-top: 8px;
}
/* 视觉增强：章节卡实时预览 */
.chapter-preview {
  display: flex;
  align-items: center;
  margin-top: 6px;
  padding: 12px 13px;
  border-radius: 11px;
  background: radial-gradient(120% 150% at 15% 0%, #1b4a45, #0d2422 70%);
  color: #eef6f4;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 5px 14px rgba(8, 22, 20, 0.22);
  overflow: hidden;
}
.chapter-preview-index {
  flex: none;
  margin-right: 12px;
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 700;
  line-height: 1;
  color: var(--gold);
  letter-spacing: -0.02em;
}
.chapter-preview-index em {
  margin-left: 2px;
  font-style: normal;
  font-size: 11px;
  font-weight: 500;
  color: rgba(238, 246, 244, 0.56);
}
.chapter-preview-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-left: 12px;
  border-left: 1px solid rgba(255, 255, 255, 0.14);
}
.chapter-preview-text strong {
  font-size: 13px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chapter-preview-text span {
  margin-top: 2px;
  font-size: 11px;
  color: rgba(238, 246, 244, 0.66);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chapter-create {
  width: 100%;
  height: 34px;
  margin-top: 10px;
  border-style: dashed;
  color: var(--pine-3);
  transition: background 0.14s ease, border-color 0.14s ease;
}
.chapter-create:hover {
  background: #f1f8f6;
  border-color: var(--pine-3);
}
</style>
