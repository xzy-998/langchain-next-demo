export function isCancelledBuildStatus(status?: string) {
  return status === "cancelled";
}

export function isCancelledError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const item = error as { code?: string; message?: string };
  return item.code === "build-cancelled" || item.message === "构建已取消";
}

export function createCancelledError() {
  const error = new Error("构建已取消") as Error & { code: string };
  error.code = "build-cancelled";
  return error;
}
