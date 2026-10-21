<script setup lang="ts">
import { computed } from "vue";
import { Close, FolderOpened, Minus } from "@element-plus/icons-vue";

type backgroundKey = "welcomeBackground" | "directoryBackground" | "finishBackground" | "uninstallBackground";
const props = defineProps<{ config: nsisConfig; images: string[]; version: number; loading?: boolean }>();
const pages: Array<{ key: string; title: string; background: backgroundKey; imageIndex: number }> = [
  { key: "welcome", title: "安装首页", background: "welcomeBackground", imageIndex: 0 },
  { key: "directory", title: "安装目录", background: "directoryBackground", imageIndex: 0 },
  { key: "installing", title: "正在安装", background: "welcomeBackground", imageIndex: 0 },
  { key: "finish", title: "安装完成", background: "finishBackground", imageIndex: 2 },
  { key: "uninstall", title: "卸载页面", background: "uninstallBackground", imageIndex: 3 },
];

// 返回安装程序中展示的默认安装路径。
const installPath = computed(() => props.config.defaultSetupPath || "系统默认安装目录");

// 返回页面顶部 480×250 横幅图，安装目录页与正在安装页共用首页图。
function getImage(page: (typeof pages)[number]) {
  return props.images[page.imageIndex] || props.images[0] || "";
}
</script>

<template>
  <section class="preview-section" v-loading="Boolean(loading)" element-loading-text="正在读取预览图…">
    <div class="preview-heading"><div><h2>安装界面预览</h2><p>按实际 480×390 窗口预览：上图 480×250，下半白底控件。</p></div><el-tag effect="plain">{{ config.template === "demo1" ? "Demo 1" : "Demo 2" }}</el-tag></div>
    <el-carousel class="preview-carousel" height="520px" indicator-position="outside" arrow="always">
      <el-carousel-item v-for="page in pages" :key="page.key">
        <div class="preview-stage">
          <div class="installer-window" :class="[`template-${config.template}`, `page-${page.key}`]">
            <div class="installer-media">
              <!-- 未读取到背景时不生成空图片请求，避免浏览器预览反复弹出资源错误。 -->
              <img v-if="getImage(page)" :key="`${version}-${page.key}`" :src="getImage(page)" :alt="`${page.title}背景`" />
              <div class="installer-window-actions"><el-icon><Minus /></el-icon><el-icon><Close /></el-icon></div>
              <div class="installer-title-bar">{{ config.productName || "产品名称" }}</div>
              <div v-if="page.key === 'welcome' || page.key === 'installing'" class="installer-product-overlay">
                <strong>{{ config.productName || "产品名称" }}</strong>
                <span>版本 {{ config.version || "1.0.0" }}</span>
              </div>
            </div>
            <div class="installer-body">
              <div v-if="page.key === 'directory'" class="directory-panel"><span>安装路径：</span><div><strong>{{ installPath }}</strong><el-icon><FolderOpened /></el-icon></div><small>所需空间：50M　剩余空间：30.624GB</small></div>
              <div v-if="page.key === 'welcome' || page.key === 'directory'" class="install-controls"><label><input type="checkbox" checked disabled /> 我已经阅读并认可 <em>{{ config.licenseAgreementText }}</em></label><button type="button">一键安装</button></div>
              <div v-else-if="page.key === 'installing'" class="installing-panel"><div class="installing-bar"><span /></div><div class="installing-meta"><span>正在安装</span><strong>100%</strong></div></div>
              <div v-else-if="page.key === 'finish'" class="finish-controls"><button type="button">{{ config.template === "demo1" ? "安装完成" : "开始使用" }}</button></div>
              <div v-else class="uninstall-controls"><strong>确定要卸载 {{ config.productName || "产品名称" }}？</strong><div><label><input type="checkbox" checked disabled /> 保留我的数据</label><button type="button">确定</button><button type="button">取消</button></div></div>
            </div>
          </div>
        </div>
        <div class="preview-meta"><span>{{ page.title }}</span><strong>{{ config[page.background] || "模板默认背景" }}</strong></div>
      </el-carousel-item>
    </el-carousel>
  </section>
</template>
