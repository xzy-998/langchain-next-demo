import { ElMessageBox, type ElMessageBoxShortcutMethod } from "element-plus";

/** 禁止点击蒙层或按 Esc 关闭确认框、输入框。 */
function disableOverlayAndEscape(method: ElMessageBoxShortcutMethod): ElMessageBoxShortcutMethod {
  return ((message, title, options, appContext) => {
    if (title && typeof title === "object") {
      return method(message, {
        ...title,
        closeOnClickModal: false,
        closeOnPressEscape: false,
      }, options);
    }
    return method(message, title, {
      ...(options && typeof options === "object" ? options : {}),
      closeOnClickModal: false,
      closeOnPressEscape: false,
    }, appContext);
  }) as ElMessageBoxShortcutMethod;
}

ElMessageBox.alert = disableOverlayAndEscape(ElMessageBox.alert);
ElMessageBox.confirm = disableOverlayAndEscape(ElMessageBox.confirm);
ElMessageBox.prompt = disableOverlayAndEscape(ElMessageBox.prompt);
