<script setup lang="ts">
/**
 * 引导角色编辑子表单：编辑名称、头衔、头像类型（表情 / 内置图标 / 图片素材）、头像值、
 * 强调色、站位、尺寸与默认表情；通过 store.updateGameSettings 写入默认角色或指定角色。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import IconPickerField from '@/components/editor/inspector/IconPickerField.vue';
import type { GuideCharacter } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{
  /** 待编辑角色对象（响应式引用自 store） */
  character: GuideCharacter;
  /** 编辑目标：'default' 表示默认角色，其余为 characters 列表中的角色 ID */
  target: string;
}>();

const store = useEditorStore();

/** 角色站位选项 */
const positionOptions = [
  { value: 'left', label: '左侧' },
  { value: 'right', label: '右侧' },
  { value: 'top', label: '顶部' },
  { value: 'bottom', label: '底部' },
];

/** 默认表情选项 */
const expressionOptions = [
  { value: 'neutral', label: '平静' },
  { value: 'happy', label: '开心' },
  { value: 'thinking', label: '思考' },
  { value: 'cheer', label: '欢呼' },
];

/** 项目内图片素材选项（头像类型为图片时使用） */
const imageOptions = computed(() => {
  const images = (store.project?.assets ?? []).filter((asset) => asset.kind === 'image');
  return [{ value: '', label: images.length > 0 ? '选择图片素材' : '暂无图片，请先在「素材」上传' }, ...images.map((asset) => ({ value: asset.id, label: asset.name }))];
});

/** 修改角色字段并写入撤销历史 */
function patch(label: string, fn: (c: GuideCharacter) => void, coalesce = true): void {
  const target = props.target;
  store.updateGameSettings(label, (game) => {
    const character = target === 'default' ? game.guide.defaultCharacter : game.guide.characters.find((item) => item.id === target);
    if (character) fn(character);
  }, { coalesce });
}

/** 切换头像类型并给出合理的默认头像值 */
function setAvatarKind(kind: GuideCharacter['avatarKind']): void {
  patch('修改头像类型', (c) => {
    c.avatarKind = kind;
    if (kind === 'emoji') c.avatar = '🧭';
    else if (kind === 'icon') c.avatar = 'star';
    else if (!imageOptions.value.some((option) => option.value && option.value === c.avatar)) c.avatar = '';
  }, false);
}
</script>

<template>
  <div class="char-editor">
    <div class="field-grid">
      <div class="field">
        <div class="field-label"><span>角色名称</span><em>{{ props.character.name.length }}/8</em></div>
        <TextInput :model-value="props.character.name" placeholder="如 小帧" :maxlength="8" @update:model-value="(v) => patch('修改角色名称', (c) => { c.name = v.slice(0, 8); })" />
      </div>
      <div class="field">
        <div class="field-label"><span>头衔（可选）</span><em>{{ props.character.title.length }}/12</em></div>
        <TextInput :model-value="props.character.title" placeholder="如 学习向导" :maxlength="12" @update:model-value="(v) => patch('修改角色头衔', (c) => { c.title = v.slice(0, 12); })" />
      </div>
    </div>
    <div class="field insp-row-space">
      <div class="field-label"><span>头像类型</span></div>
      <SegInput
        :model-value="props.character.avatarKind"
        :options="[
          { value: 'emoji', label: '表情' },
          { value: 'icon', label: '内置图标' },
          { value: 'image', label: '图片素材' },
        ]"
        @update:model-value="(v) => setAvatarKind(v as GuideCharacter['avatarKind'])"
      />
    </div>
    <div class="field insp-row-space">
      <div class="field-label"><span>头像内容</span></div>
      <TextInput v-if="props.character.avatarKind === 'emoji'" :model-value="props.character.avatar" placeholder="输入一个表情，如 🧭" :maxlength="8" @update:model-value="(v) => patch('修改头像表情', (c) => { c.avatar = v.slice(0, 8); })" />
      <IconPickerField v-else-if="props.character.avatarKind === 'icon'" :model-value="props.character.avatar" placeholder="选择内置图标" @update:model-value="(v) => patch('更换头像图标', (c) => { c.avatar = v; }, false)" />
      <SelectInput v-else :model-value="props.character.avatar" :options="imageOptions" @update:model-value="(v) => patch('选择头像图片', (c) => { c.avatar = String(v); }, false)" />
    </div>
    <div class="field-grid insp-row-space">
      <div class="field">
        <div class="field-label"><span>强调色</span></div>
        <ColorInput :model-value="props.character.accent" @update:model-value="(v) => patch('修改角色强调色', (c) => { c.accent = v; })" />
      </div>
      <div class="field">
        <div class="field-label"><span>站位</span></div>
        <SelectInput :model-value="props.character.position" :options="positionOptions" @update:model-value="(v) => patch('修改角色站位', (c) => { c.position = v as GuideCharacter['position']; }, false)" />
      </div>
      <div class="field">
        <div class="field-label"><span>角色尺寸</span></div>
        <NumberInput :model-value="props.character.size" :min="48" :max="200" :step="4" suffix="px" @update:model-value="(v) => patch('修改角色尺寸', (c) => { c.size = Math.max(48, Math.min(200, Math.round(v))); })" />
      </div>
      <div class="field">
        <div class="field-label"><span>默认表情</span></div>
        <SelectInput :model-value="props.character.expression" :options="expressionOptions" @update:model-value="(v) => patch('修改角色表情', (c) => { c.expression = v as GuideCharacter['expression']; }, false)" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
