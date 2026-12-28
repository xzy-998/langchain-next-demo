<script setup lang="ts">
/**
 * 项目设置 › 引导角色分区：引导总开关、默认角色与更多角色（最多 4 个）的头像/配色/站位/尺寸、
 * 气泡样式（背景、文字、边框、圆角、最大宽、字号）、打字速度、可跳过与隐藏页面。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createDefaultGameSettings } from '@/shared/defaults';
import { createId } from '@/shared/ids';
import type { GameSettings, Project } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import GuideCharacterEditor from './GuideCharacterEditor.vue';

const store = useEditorStore();

/** 项目未启用游戏化时的只读默认值 */
const fallbackGame = createDefaultGameSettings();

/** 当前游戏化设置（未创建时展示默认值） */
const g = computed<GameSettings>(() => store.project?.settings?.game ?? fallbackGame);

/** 额外角色数量上限（角色列表最多 4 个） */
const MAX_CHARACTERS = 4;

/** 项目页面列表（用于选择隐藏引导的页面） */
const pages = computed(() => store.project?.pages ?? []);

/** 修改游戏化设置并记录撤销历史 */
function patch(label: string, fn: (game: GameSettings, project: Project) => void, coalesce = true): void {
  store.updateGameSettings(label, fn, { coalesce });
}

/** 追加一个角色（克隆默认角色的头像与配色，最多 4 个） */
function addCharacter(): void {
  patch('添加引导角色', (game) => {
    if (game.guide.characters.length >= MAX_CHARACTERS) return;
    const base = game.guide.defaultCharacter;
    const index = game.guide.characters.length + 1;
    game.guide.characters.push({ ...base, id: createId('gc'), name: `角色${index}`.slice(0, 8), title: '' });
  }, false);
}

/** 删除指定角色 */
function removeCharacter(characterId: string): void {
  patch('删除引导角色', (game) => {
    const index = game.guide.characters.findIndex((item) => item.id === characterId);
    if (index >= 0) game.guide.characters.splice(index, 1);
  }, false);
}

/** 修改气泡字段 */
function patchBubble(label: string, patchObj: Partial<GameSettings['guide']['bubble']>, coalesce = true): void {
  patch(label, (game) => {
    Object.assign(game.guide.bubble, patchObj);
  }, coalesce);
}

/** 切换某页是否隐藏引导 */
function toggleHidePage(pageId: string): void {
  patch('切换隐藏引导页面', (game) => {
    const index = game.guide.hideOnPages.indexOf(pageId);
    if (index >= 0) game.guide.hideOnPages.splice(index, 1);
    else game.guide.hideOnPages.push(pageId);
  }, false);
}
</script>

<template>
  <section id="settings-guide" class="settings-section cfg-section">
    <h3 class="cfg-title">
      <span class="cfg-title-main">引导角色</span>
      <ToggleInput :model-value="g.guide.enabled" label="启用引导角色" @update:model-value="(v) => patch('切换引导角色', (game) => { game.guide.enabled = v; }, false)" />
    </h3>
    <div class="field-hint">
      引导角色会在页面加载或答题后弹出对话气泡，用一两句话提示当前任务。每个页面可在「页面属性 › 本页引导」中配置具体步骤；这里设置默认角色外观、气泡样式与全局开关。
    </div>

    <!-- 默认角色 -->
    <div class="cfg-sub cfg-sub-first">
      <div class="cfg-subtitle"><span>默认角色</span></div>
      <GuideCharacterEditor :character="g.guide.defaultCharacter" target="default" />
    </div>

    <!-- 更多角色 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle">
        <span>更多角色（{{ g.guide.characters.length }} / {{ MAX_CHARACTERS }}）</span>
        <button type="button" class="btn btn-sm" :disabled="g.guide.characters.length >= MAX_CHARACTERS" @click="addCharacter">
          <UiIcon name="plus" :size="13" />
          <span>添加角色</span>
        </button>
      </div>
      <div class="field-hint">可为不同章节配置不同向导角色；页面引导中通过「引导角色」下拉选择，最多 4 个额外角色。</div>
      <div v-if="g.guide.characters.length === 0" class="cfg-empty">还没有额外角色。未添加时页面引导使用上方的默认角色。</div>
      <div v-for="(character, index) in g.guide.characters" :key="character.id" class="char-card">
        <div class="char-head">
          <strong>角色 {{ index + 1 }}</strong>
          <button type="button" class="char-remove" title="删除角色" aria-label="删除角色" @click="removeCharacter(character.id)">
            <UiIcon name="trash" :size="13" />
          </button>
        </div>
        <GuideCharacterEditor :character="character" :target="character.id" />
      </div>
    </div>

    <!-- 气泡样式 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>气泡样式</span></div>
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>气泡背景</span></div>
          <ColorInput :model-value="g.guide.bubble.background" @update:model-value="(v) => patchBubble('修改气泡背景色', { background: v })" />
        </div>
        <div class="field">
          <div class="field-label"><span>文字颜色</span></div>
          <ColorInput :model-value="g.guide.bubble.color" @update:model-value="(v) => patchBubble('修改气泡文字色', { color: v })" />
        </div>
        <div class="field">
          <div class="field-label"><span>边框颜色</span></div>
          <ColorInput :model-value="g.guide.bubble.border" @update:model-value="(v) => patchBubble('修改气泡边框色', { border: v })" />
        </div>
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="g.guide.bubble.radius" :min="8" :max="32" :step="1" suffix="px" @update:model-value="(v) => patchBubble('修改气泡圆角', { radius: Math.max(8, Math.min(32, Math.round(v))) })" />
        </div>
        <div class="field">
          <div class="field-label"><span>最大宽度</span></div>
          <NumberInput :model-value="g.guide.bubble.maxWidth" :min="240" :max="720" :step="10" suffix="px" @update:model-value="(v) => patchBubble('修改气泡最大宽度', { maxWidth: Math.max(240, Math.min(720, Math.round(v))) })" />
        </div>
        <div class="field">
          <div class="field-label"><span>字号</span></div>
          <NumberInput :model-value="g.guide.bubble.fontSize" :min="14" :max="32" :step="1" suffix="px" @update:model-value="(v) => patchBubble('修改气泡字号', { fontSize: Math.max(14, Math.min(32, Math.round(v))) })" />
        </div>
      </div>
    </div>

    <!-- 显示与交互 -->
    <div class="cfg-sub">
      <div class="cfg-subtitle"><span>显示与交互</span></div>
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>打字机速度</span><em>{{ g.guide.typingSpeed === 0 ? '关闭逐字' : `${g.guide.typingSpeed} 字/秒` }}</em></div>
          <NumberInput :model-value="g.guide.typingSpeed" :min="0" :max="60" :step="2" suffix="字/秒" @update:model-value="(v) => patch('修改打字机速度', (game) => { game.guide.typingSpeed = Math.max(0, Math.min(60, Math.round(v))); })" />
        </div>
        <div class="field">
          <div class="field-label"><span>允许跳过引导</span></div>
          <ToggleInput :model-value="g.guide.skippable" label="切换引导可跳过" @update:model-value="(v) => patch('切换引导可跳过', (game) => { game.guide.skippable = v; }, false)" />
        </div>
      </div>
      <div class="field-hint">打字速度默认 28 字/秒；设为 0 时整句直接显示，适合低年级或阅读较慢的课堂。</div>
      <div class="field insp-row-space">
        <div class="field-label"><span>隐藏引导的页面（{{ g.guide.hideOnPages.length }}）</span></div>
        <div class="hide-pages">
          <button
            v-for="page in pages"
            :key="page.id"
            type="button"
            class="hide-chip"
            :class="{ 'is-active': g.guide.hideOnPages.includes(page.id) }"
            :aria-pressed="g.guide.hideOnPages.includes(page.id)"
            @click="toggleHidePage(page.id)"
          >
            {{ page.name }}
          </button>
          <span v-if="pages.length === 0" class="field-hint">项目暂无页面。</span>
        </div>
        <div class="field-hint">选中的页面不会显示全局引导；在「页面属性 › 本页引导」中单独配置的步骤仍会在该页生效。</div>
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
  margin-top: 10px;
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
.char-card {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
}
.char-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 12px;
  color: var(--text-2);
}
.char-remove {
  width: 26px;
  height: 26px;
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
.char-remove:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.hide-pages {
  display: flex;
  flex-wrap: wrap;
}
.hide-chip {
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
.hide-chip:hover {
  border-color: #bfcfc8;
  color: var(--text);
}
.hide-chip.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #fff;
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

/* 视觉增强：角色卡片与隐藏页面胶囊 */
.char-card {
  padding: 10px;
  border-color: rgba(29, 92, 84, 0.14);
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.04);
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.char-card:hover {
  border-color: rgba(29, 92, 84, 0.3);
  box-shadow: 0 4px 12px rgba(14, 27, 28, 0.07);
}
.hide-chip {
  background: linear-gradient(180deg, #ffffff, #fbfdfc);
  transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}
.hide-chip:hover {
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.06);
}
.hide-chip.is-active {
  background: linear-gradient(180deg, #174540, #0f2e2b);
  border-color: var(--pine);
  box-shadow: 0 2px 8px rgba(8, 22, 20, 0.22);
}

</style>
