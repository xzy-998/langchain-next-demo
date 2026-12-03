import { onUnmounted, ref, watch, type Ref } from "vue";

// 使用屏幕刷新回调和经过时间定位图片，播放速度不依赖定时器累计次数。
export function useFramePlayer(canvas: Ref<HTMLCanvasElement | null>, projectId: Ref<string>, count: Ref<number>, fps: Ref<number>, frameUrl: (index: number) => string, revision: Ref<number>) {
  const currentFrame = ref(1);
  const playing = ref(false);
  const loading = ref(false);
  const previewError = ref("");
  const loop = ref(false);
  const cache = new Map<number, { image: HTMLImageElement; ready: Promise<HTMLImageElement> }>();
  let animation = 0;
  let renderVersion = 0;
  let startedAt = 0;
  let startingFrame = 1;
  let disposed = false;
  let drawing = false;
  let playbackVersion = 0;

  // 限定解码缓存数量，长片段不把全部高清原图同时加载进内存。
  function imageAt(index: number) {
    const existing = cache.get(index);
    if (existing) return existing.ready;
    const image = new Image();
    const ready = new Promise<HTMLImageElement>((resolve, reject) => {
      // 图片解码完成后才允许绘制，失败时提供明确提示。
      image.onload = () => image.decode().then(() => resolve(image), reject);
      image.onerror = () => reject(new Error(`第 ${index} 帧加载失败，可重新选择该帧重试`));
    });
    image.src = frameUrl(index);
    cache.set(index, { image, ready });
    if (cache.size > 16) cache.delete(cache.keys().next().value!);
    return ready;
  }

  // 只绘制最近一次请求的图片，迟到的解码结果不能覆盖当前帧。
  async function draw(index: number) {
    const version = ++renderVersion;
    drawing = true;
    loading.value = true;
    previewError.value = "";
    try {
      const image = await imageAt(index);
      if (disposed || version !== renderVersion || !canvas.value) return;
      if (canvas.value.width !== image.naturalWidth) canvas.value.width = image.naturalWidth;
      if (canvas.value.height !== image.naturalHeight) canvas.value.height = image.naturalHeight;
      canvas.value.getContext("2d")?.drawImage(image, 0, 0);
      // 预取有限的后续帧，失败仍由实际播放到该帧时报告。
      for (let next = index + 1; next <= Math.min(count.value, index + 4); next++) void imageAt(next).catch(() => {});
    } catch (error) {
      if (version !== renderVersion || disposed) return;
      cache.delete(index);
      previewError.value = error instanceof Error ? error.message : "图片预览失败";
      stop();
    } finally { if (version === renderVersion) { loading.value = false; drawing = false; } }
  }

  // 停止预览并取消后续刷新回调。
  function stop() { playbackVersion++; playing.value = false; cancelAnimationFrame(animation); }

  // 按真实经过时间映射到目标帧，高帧率预览受屏幕刷新率限制。
  function tick(now: number) {
    if (!playing.value) return;
    let index = startingFrame + Math.floor((now - startedAt) * fps.value / 1000);
    if (index > count.value) {
      if (loop.value) { index = ((index - 1) % count.value) + 1; startingFrame = index; startedAt = now; }
      else { currentFrame.value = count.value; void draw(count.value); stop(); return; }
    }
    currentFrame.value = index;
    if (!drawing) void draw(index);
    animation = requestAnimationFrame(tick);
  }

  // 从选中帧开始播放，到达末尾后再次播放从首帧开始。
  async function toggle() {
    if (playing.value) { stop(); return; }
    if (!count.value) return;
    if (!Number.isInteger(fps.value) || fps.value < 1 || fps.value > 240) { previewError.value = "播放帧率须为 1–240 的整数"; return; }
    if (currentFrame.value >= count.value) currentFrame.value = 1;
    const version = ++playbackVersion;
    playing.value = true;
    await draw(currentFrame.value);
    if (disposed || previewError.value || version !== playbackVersion || !playing.value) return;
    startingFrame = currentFrame.value; startedAt = performance.now();
    animation = requestAnimationFrame(tick);
  }

  // 手动定位时暂停动画，便于检查相邻图片的连续性。
  function seek(index: number) {
    stop(); currentFrame.value = Math.max(1, Math.min(count.value, index));
    if (count.value) void draw(currentFrame.value);
  }

  // 切换任务或重绘成功后清空旧缓存；重绘保留当前定位，新任务回到首帧。
  watch([projectId, count, canvas, revision], ([id, length, , version], [previousId, previousLength, , previousVersion]) => {
    const changed = id !== previousId || version !== previousVersion;
    if (changed) {
      stop(); renderVersion++; drawing = false; cache.clear(); previewError.value = "";
      // 进行中的旧解码不再负责复位 loading，切到无原画片段时不能残留“正在解码”提示。
      loading.value = false;
      if (id !== previousId) currentFrame.value = 1;
    }
    if (length && canvas.value && (changed || !previousLength)) void draw(currentFrame.value);
  }, { flush: "post" });

  // 调整帧率时暂停，避免把旧时间基准用于新帧率。
  watch(fps, stop);

  // 离开页面取消播放并释放本页面持有的图片引用。
  onUnmounted(() => { disposed = true; stop(); renderVersion++; cache.clear(); });
  return { currentFrame, playing, loading, previewError, loop, toggle, seek, stop };
}
