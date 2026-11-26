import { ElMessage, ElMessageBox } from "element-plus";
import type { App } from "vue";
import { formatErrorMessage } from "./log-search";

// 显示不会自动消失的错误说明，供用户阅读原因、修复建议并复制原始错误。
export function showWorkbenchError(error: unknown, action = "") {
  return ElMessage.error({
    message: `${action ? `操作：${action}\n` : ""}${formatErrorMessage(error)}`,
    duration: 0,
    showClose: true,
    grouping: true,
    customClass: "workbench-error-message",
  });
}

// 用弹窗说明构建为何被拦截，确认或关闭后均结束本次操作。
export async function showBuildWorkspaceBlocked(error: unknown) {
  const message = error instanceof Error ? error.message : "无法检查 Git 工作区，请重新打开工作台后重试。";
  await ElMessageBox.alert(message, "已阻止构建", {
    type: "warning",
    confirmButtonText: "知道了",
    closeOnClickModal: false,
  }).catch(() => {});
}

// 接管 Vue、浏览器脚本和未处理 Promise 异常，让遗漏的错误也进入统一提示。
export function installErrorFeedback(app: App) {
  // Vue 生命周期、渲染和事件处理异常保留控制台堆栈，同时提示用户。
  app.config.errorHandler = (error, instance, info) => {
    console.error("工作台页面异常:", info, error);
    showWorkbenchError(error);
  };
  // 捕获 Vue 之外的脚本异常，保留浏览器默认错误记录。
  window.addEventListener("error", (event: Event) => {
    if (event instanceof ErrorEvent) {
      showWorkbenchError(event.error || event.message);
      return;
    }
    const target = event.target;
    if (target instanceof HTMLScriptElement || target instanceof HTMLImageElement) showWorkbenchError(`页面资源加载失败：${target.src}`);
    else if (target instanceof HTMLLinkElement) showWorkbenchError(`页面资源加载失败：${target.href}`);
  }, true);
  // 用户取消确认框属于正常交互，其他未处理拒绝显示完整错误说明。
  window.addEventListener("unhandledrejection", (event) => {
    if (event.reason === "cancel" || event.reason === "close") return;
    showWorkbenchError(event.reason);
  });
}
