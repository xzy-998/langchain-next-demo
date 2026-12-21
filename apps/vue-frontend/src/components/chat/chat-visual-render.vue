<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  VISUAL_CHANNEL,
  VISUAL_DEFAULT_HEIGHT,
  VISUAL_MAX_SOURCE_LENGTH,
  VISUAL_SOURCE_PREVIEW_LENGTH,
  buildVisualSrcdoc,
  clampVisualHeight,
  openExternalUrl,
} from "../../lib/visual-html";

const props = withDefaults(
  defineProps<{
    source: string;
    state?: "ready" | "generating" | "incomplete";
    theme?: "light" | "dark";
  }>(),
  {
    state: "ready",
    theme: "light",
  },
);

// 上报内容高度变化，供时间线在读者停留底部时跟随滚动。
const emit = defineEmits<{
  (event: "height-change", height: number): void;
}>();

// 组件根元素引用：用于在展开全屏时查找需要设为 inert 的宿主背景区域。
const rootRef = ref<HTMLElement | null>(null);
// iframe 引用：用于发送消息、核对消息来源。
const frameRef = ref<HTMLIFrameElement | null>(null);
// 当前 iframe 高度，由文档内的引导脚本上报后更新。
const height = ref(VISUAL_DEFAULT_HEIGHT);
// 是否处于全屏展开状态。
const expanded = ref(false);
// 复制按钮当前文案。
const copyLabel = ref("复制源码");
// 是否检测到 iframe 尝试跳转到其他页面（浏览器环境的兜底防护）。
const navigationBlocked = ref(false);
// iframe 加载次数：首次加载为正常 srcdoc，后续加载视为发生了页面跳转。
const loadCount = ref(0);
// iframe 重建键：重新加载被阻止的交互视图时递增。
const frameKey = ref(0);
// 展开全屏时被设为 inert 的宿主背景元素，收起或卸载时逐个恢复。
const inertElements: HTMLElement[] = [];
// 复制反馈文案的恢复定时器。
let copyTimer: number | undefined;

// 生成当前 iframe 的随机校验令牌：引导脚本用它在消息中签名，用户脚本无法从 DOM 读取。
function createFrameToken(): string {
  try {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  } catch {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

// 当前组件实例的校验令牌，同一条消息的 srcdoc 与宿主校验共用。
const frameToken = createFrameToken();

// 交给 iframe srcdoc 的完整文档；仅依赖源码，主题切换不重建文档以免交互状态丢失。
const srcdoc = computed(() => buildVisualSrcdoc(props.source, frameToken));

// iframe 名称携带初始主题，引导脚本从 window.name 读取。
const frameName = computed(() => "visual-theme:" + props.theme);

// 内容为空或超过体积上限时的降级提示。
const errorText = computed(() => {
  if (props.state !== "ready") return "";
  if (!props.source.trim()) return "交互视图内容为空";
  if (props.source.length > VISUAL_MAX_SOURCE_LENGTH) return "交互视图内容过大，已跳过渲染（上限 400,000 字符）";
  return "";
});

// 生成中或回复中断时的占位提示。
const placeholderText = computed(() => {
  if (props.state === "generating") return "正在生成交互视图…";
  if (props.state === "incomplete") return "交互视图未完成（回复已中断或代码块未闭合）";
  return "";
});

// 错误提示中展示的源码预览：超长源码只截取开头一段，避免把数 MB 文本整段挂载到页面。
const sourcePreview = computed(() => {
  if (props.source.length <= VISUAL_SOURCE_PREVIEW_LENGTH) {
    return { text: props.source, truncated: false };
  }
  return { text: props.source.slice(0, VISUAL_SOURCE_PREVIEW_LENGTH), truncated: true };
});

// 非展开时按上报高度撑开 iframe，展开时由 CSS 填满容器。
const frameStyle = computed<{ height: string } | undefined>(() => {
  if (expanded.value) return undefined;
  return { height: height.value + "px" };
});

// 判断当前是否存在用户激活：加载期脚本自动发出的外链请求（无用户手势）直接忽略，防止自动拉起浏览器。
function hasUserActivation(): boolean {
  if (typeof navigator === "undefined") return false;
  const activation = (navigator as Navigator & { userActivation?: { isActive?: boolean } }).userActivation;
  if (activation && typeof activation.isActive === "boolean") return activation.isActive;
  return true;
}

// 接收 iframe 消息：同步高度、转发全屏退出，或在用户点击外部链接时由宿主打开。
function handleMessage(event: MessageEvent): void {
  if (event.source !== frameRef.value?.contentWindow) return;
  const data: unknown = event.data;
  if (!data || typeof data !== "object") return;
  const payload = data as Record<string, unknown>;
  if (payload.channel !== VISUAL_CHANNEL) return;
  if (payload.token !== frameToken) return;
  if (payload.type === "height") {
    // 展开全屏时 iframe 视口高度不参与内容测量，忽略上报以免退出全屏后高度停在最大值。
    if (expanded.value) return;
    const next = clampVisualHeight(Number(payload.height));
    if (Math.abs(next - height.value) > 1) {
      height.value = next;
      emit("height-change", next);
    }
  } else if (payload.type === "escape") {
    if (expanded.value) setExpanded(false);
  } else if (payload.type === "open" && typeof payload.url === "string") {
    if (props.state !== "ready") return;
    if (!hasUserActivation()) return;
    openExternalUrl(payload.url);
  }
}

// 通知 iframe 当前主题。
function sendTheme(): void {
  frameRef.value?.contentWindow?.postMessage(
    { channel: VISUAL_CHANNEL, type: "theme", theme: props.theme },
    "*",
  );
}

// 请求 iframe 重新上报当前内容高度（收起全屏后恢复内容高度）。
function requestMeasure(): void {
  frameRef.value?.contentWindow?.postMessage({ channel: VISUAL_CHANNEL, type: "measure" }, "*");
}

// iframe 加载完成：首次加载后发送主题兜底；后续加载视为文档内脚本发起了页面跳转，卸载 iframe 并提示已阻止。
function onFrameLoad(): void {
  loadCount.value += 1;
  if (loadCount.value > 1) {
    navigationBlocked.value = true;
    return;
  }
  sendTheme();
}

// 展开全屏时把宿主页面上与当前消息同级的其他区域设为 inert，阻止背后元素获得键盘焦点；收起或卸载时恢复。
function applyBackgroundInert(active: boolean): void {
  if (!active) {
    for (const element of inertElements) element.removeAttribute("inert");
    inertElements.length = 0;
    return;
  }
  if (inertElements.length > 0) return;
  let node: HTMLElement | null = rootRef.value?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const parent = node.parentElement;
    if (!parent) break;
    for (const sibling of Array.from(parent.children)) {
      if (sibling === node || !(sibling instanceof HTMLElement)) continue;
      // 标题栏属于窗口控制区，展开全屏时保持可操作（拖拽、最小化、关闭）。
      if (sibling.classList.contains("title-bar")) continue;
      if (sibling.hasAttribute("inert")) continue;
      sibling.setAttribute("inert", "");
      inertElements.push(sibling);
    }
    node = parent;
  }
}

// 统一切换全屏展开状态：同步宿主背景 inert 与根元素展开标记（抬高查找条层级），并在收起后请求 iframe 重新测量高度。
function setExpanded(next: boolean): void {
  if (expanded.value === next) return;
  expanded.value = next;
  applyBackgroundInert(next);
  document.documentElement.classList.toggle("visual-render-expanded", next);
  if (!next) requestMeasure();
}

// 复制源码到剪贴板，并短暂展示复制结果。
async function copySource(): Promise<void> {
  let nextLabel = "已复制";
  try {
    await navigator.clipboard.writeText(props.source);
  } catch {
    nextLabel = "复制失败";
  }
  copyLabel.value = nextLabel;
  if (copyTimer !== undefined) window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copyLabel.value = "复制源码";
    copyTimer = undefined;
  }, 1200);
}

// 切换全屏展开状态；只改样式，不销毁或移动 iframe 以保留交互状态。
function toggleExpand(): void {
  setExpanded(!expanded.value);
}

// 重新加载被阻止跳转的交互视图：清空加载计数并更换 key 重建 iframe。
function reloadFrame(): void {
  navigationBlocked.value = false;
  loadCount.value = 0;
  frameKey.value += 1;
}

// 全屏时按 Escape 收起；已被查找条等上层组件处理的 Escape 不重复响应。
function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented) return;
  if (event.key === "Escape" && expanded.value) setExpanded(false);
}

// 挂载时注册消息与键盘监听。
onMounted(() => {
  window.addEventListener("message", handleMessage);
  window.addEventListener("keydown", onKeydown);
});

// 卸载时移除监听、恢复宿主背景与根元素标记并清理定时器。
onBeforeUnmount(() => {
  window.removeEventListener("message", handleMessage);
  window.removeEventListener("keydown", onKeydown);
  applyBackgroundInert(false);
  document.documentElement.classList.remove("visual-render-expanded");
  if (copyTimer !== undefined) {
    window.clearTimeout(copyTimer);
    copyTimer = undefined;
  }
});

// 主题切换时通知 iframe 更新，不重建 srcdoc。
watch(
  () => props.theme,
  () => sendTheme(),
);

// 源码变化会重建 srcdoc 并触发一次正常加载，重置加载计数与阻止状态。
watch(srcdoc, () => {
  loadCount.value = 0;
  navigationBlocked.value = false;
});
</script>

<template>
  <section ref="rootRef" class="visual-render" :class="{ 'is-expanded': expanded, 'is-pending': state !== 'ready' }" aria-label="交互视图">
    <!-- 顶栏：视图标识、运行环境说明与操作按钮 -->
    <div class="visual-render-bar">
      <span class="visual-render-badge">交互视图</span>
      <span class="visual-render-meta">HTML · 沙箱内运行</span>
      <!-- 操作区：复制源码与全屏切换 -->
      <div class="visual-render-actions">
        <button v-if="state === 'ready' && !errorText" type="button" class="visual-render-btn" :aria-label="copyLabel" @click="copySource">{{ copyLabel }}</button>
        <button v-if="state === 'ready' && !errorText && !navigationBlocked" type="button" class="visual-render-btn" :aria-pressed="expanded" @click="toggleExpand">{{ expanded ? '退出全屏' : '全屏' }}</button>
      </div>
    </div>
    <!-- 生成中/中断占位 -->
    <div v-if="state !== 'ready'" class="visual-render-placeholder" role="status">{{ placeholderText }}</div>
    <!-- 内容为空或超过体积上限时的降级提示 -->
    <div v-else-if="errorText" class="visual-render-error" role="status">
      {{ errorText }}
      <details v-if="sourcePreview.text" class="visual-render-source">
        <summary>查看源码</summary>
        <pre>{{ sourcePreview.text }}</pre>
        <p v-if="sourcePreview.truncated" class="visual-render-note">
          仅展示前 {{ VISUAL_SOURCE_PREVIEW_LENGTH }} 个字符，共 {{ source.length }} 字符
        </p>
      </details>
    </div>
    <!-- 浏览器环境兜底：检测到 iframe 被脚本带去其他页面后卸载并提示 -->
    <div v-else-if="navigationBlocked" class="visual-render-error visual-render-blocked" role="status">
      交互视图尝试跳转到其他页面，已阻止。
      <button type="button" class="visual-render-btn" @click="reloadFrame">重新加载</button>
    </div>
    <!-- 沙箱 iframe：仅允许脚本，禁用同源与导航；srcdoc 由 buildVisualSrcdoc 注入 CSP 与引导脚本 -->
    <iframe v-else :key="frameKey" ref="frameRef" class="visual-render-frame" :name="frameName" :srcdoc="srcdoc" :style="frameStyle" sandbox="allow-scripts" referrerpolicy="no-referrer" title="交互视图" @load="onFrameLoad"></iframe>
  </section>
</template>
