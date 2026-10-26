// 用户改过的页面构建命令在重新识别时保留，未改过则采用最新识别结果。
export function resolveMergedBuildCommand(current: string, previousDetected: string, nextDetected: string) {
  return String(current || "") !== String(previousDetected || "")
    ? String(current || "")
    : String(nextDetected || "");
}
