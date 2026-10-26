<script setup lang="ts">
import { ref } from "vue";

const storageKey = "electron-workbench-guide-done";
const visible = ref(false);
const step = ref(0);
const steps = [
  { title: "打开的必须是这个窗口", text: "标题栏应显示「桌面模式」。浏览器只能看界面，不能选项目、打包或发布。" },
  { title: "选择示例项目", text: "左侧「项目工作区」打开后会直接带出 vue-userList，以及以前添加且目录还在的项目，不用等仓库扫描。第一次先不要选自己的业务项目；要接自己的项目再点「添加项目」，或把文件夹拖进来。" },
  { title: "先体检再打包", text: "打开「环境体检」。全是正常或只有警告后，再进「构建与打包」。默认皮肤即可，点「生成安装包」。也可以用「一键流水线」的「运行到校验」。要打 Windows 7 包，走左侧「Win7 一键流水线」。" },
  { title: "看产物并自己装一次", text: "成功后会进入产物中心。打开目录，双击 .exe 安装，确认窗口能打开。完整步骤见 apps/electron/README.md。" },
  { title: "允许工作台启动 PowerShell", text: "底部交互终端会启动 PowerShell。火绒「系统加固」可能弹出「隐藏执行 PowerShell」——请点「允许」，并勾选「记住本次操作」。若已点「阻止」，到火绒防护记录里把 electron-visual-workbench 改为允许。" },
];

function maybeOpen() {
  if (localStorage.getItem(storageKey) === "1") return;
  visible.value = true;
  step.value = 0;
}

function finish() {
  localStorage.setItem(storageKey, "1");
  visible.value = false;
}

function next() {
  if (step.value >= steps.length - 1) finish();
  else step.value += 1;
}

defineExpose({ maybeOpen });
</script>

<template>
  <el-dialog v-model="visible" title="第一次使用" width="480px" :close-on-click-modal="false" :close-on-press-escape="false" @closed="finish">
    <p class="kicker">第 {{ step + 1 }} / {{ steps.length }} 步</p>
    <h2 class="guide-title">{{ steps[step].title }}</h2>
    <p class="guide-text">{{ steps[step].text }}</p>
    <template #footer>
      <el-button @click="finish">跳过</el-button>
      <el-button type="primary" @click="next">{{ step >= steps.length - 1 ? "开始使用" : "下一步" }}</el-button>
    </template>
  </el-dialog>
</template>
