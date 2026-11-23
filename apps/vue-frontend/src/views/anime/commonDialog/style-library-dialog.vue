<script setup lang="ts">
import { ref } from "vue";

const emit = defineEmits<{ select: [text: string] }>();
const visible = ref(false);

// 每条预设都提供可直接填入画面风格的完整描述。
const presets = [
  { name: "日系二维动画", text: "日系二维动画，清晰线稿，赛璐璐上色" },
  { name: "水彩手绘", text: "水彩手绘，淡彩晕染，纸张纹理，柔和轮廓" },
  { name: "国风水墨", text: "国风水墨动画，干湿笔触交替，淡墨层次与留白，少量朱砂点色" },
  { name: "像素动画", text: "复古像素动画，有限色板，硬边轮廓，颗粒化阴影" },
  { name: "黏土定格", text: "黏土定格动画，手工塑形纹理，微缩布景，柔和的棚拍光线" },
  { name: "扁平插画", text: "扁平矢量插画，简洁几何造型，清晰色块，轻量阴影" },
];

// 页面拿到弹窗实例后打开文本库。
function open() {
  visible.value = true;
}

// 将选中的整段文本交给页面，完成选择后关闭弹窗。
function selectPreset(text: string) {
  emit("select", text);
  visible.value = false;
}

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" class="style-library-dialog" title="文本库" width="520px" align-center append-to-body>
    <!-- 画面风格预设列表 -->
    <ul class="style-preset-list" role="list" aria-label="画面风格预设">
      <li v-for="preset in presets" :key="preset.name">
        <button type="button" class="style-preset-button" @click="selectPreset(preset.text)">
          <strong>{{ preset.name }}</strong>
          <span>{{ preset.text }}</span>
        </button>
      </li>
    </ul>
  </el-dialog>
</template>

<style scoped>
:global(.style-library-dialog) {
  display: flex;
  max-width: calc(100% - 28px);
  max-height: calc(100vh - 28px);
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: var(--shadow);
}
:global(.style-library-dialog .el-dialog__header) { flex: 0 0 auto; }
:global(.style-library-dialog .el-dialog__title) { color: var(--ink); }
:global(.style-library-dialog .el-dialog__headerbtn .el-dialog__close) { color: var(--ink); }
:global(.style-library-dialog .el-dialog__body) { min-height: 0; overflow-y: auto; padding: 2px; }
.style-preset-list { margin: 0; padding: 0; list-style: none; }
.style-preset-list li + li { margin-top: 8px; }
.style-preset-button {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: 9px 12px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink);
  text-align: left;
}
.style-preset-button:hover { border-color: var(--accent); background: var(--surface-2); }
.style-preset-button:focus-visible { outline-offset: -2px; }
.style-preset-button strong { display: block; margin-bottom: 4px; color: var(--accent); font-size: 14px; }
.style-preset-button span { display: block; font-size: 13px; line-height: 1.6; }
</style>
