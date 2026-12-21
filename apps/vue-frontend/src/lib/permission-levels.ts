import { ElMessageBox } from "element-plus";
import type { PermissionMode } from "./chat-types";

export type PermissionTone = "ok" | "warn" | "danger";
export type PermissionLevelValue = Extract<PermissionMode, "request" | "autoEdits" | "full">;

export type PermissionLevel = {
  value: PermissionLevelValue;
  label: string;
  hint: string;
  tone: PermissionTone;
  badge: string;
};

// 输入区与设置页共用的三级执行权限：询问 → 自动编辑 → 完全访问。
export const PERMISSION_LEVELS: PermissionLevel[] = [
  { value: "request", label: "询问", hint: "写入文件与执行命令前逐次确认", tone: "ok", badge: "推荐" },
  { value: "autoEdits", label: "自动编辑", hint: "文件写入自动放行，执行命令与 Git 变更前仍确认", tone: "warn", badge: "平衡" },
  { value: "full", label: "完全访问", hint: "不询问地读写文件并执行命令，风险最高", tone: "danger", badge: "高风险" },
];

// 持久化的旧 automatic 档与完全访问放行策略一致，展示时归入最高档。
export function permissionLevelOf(mode: PermissionMode): PermissionLevel {
  if (mode === "autoEdits") return PERMISSION_LEVELS[1];
  if (mode === "automatic" || mode === "full") return PERMISSION_LEVELS[2];
  return PERMISSION_LEVELS[0];
}

// 当前权限在三级列表中的序号，供滑块与档位高亮定位。
export function permissionLevelIndex(mode: PermissionMode) {
  return PERMISSION_LEVELS.indexOf(permissionLevelOf(mode));
}

// 切换到完全访问前的二次确认；取消或关闭弹窗返回 false。
export async function confirmFullAccess() {
  try {
    await ElMessageBox.confirm(
      "完全访问会跳过所有确认：智能体可不询问地读写文件、执行命令和操作 Git，可能改动或删除工作区内容。",
      "开启完全访问",
      { confirmButtonText: "仍要开启", cancelButtonText: "取消", type: "warning", confirmButtonClass: "el-button--danger" },
    );
    return true;
  } catch {
    return false;
  }
}
