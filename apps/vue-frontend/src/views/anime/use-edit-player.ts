import { onUnmounted, ref, watch, type Ref } from "vue";
import type { AudioClip, ClipColor, ClipKeyframe, EditClip, MediaAsset } from "./video-edit-types";

export type ClipSegment = { clip: EditClip; offset: number; length: number; transitionFrames: number };

// 剪辑专用播放器统一管理原画、视频原声与配乐，所有时间均从同一播放时钟推导。
export function useEditPlayer(canvas: Ref<HTMLCanvasElement | null>, count: Ref<number>, fps: Ref<number>, segments: Ref<ClipSegment[]>, assets: Ref<MediaAsset[]>, audio: Ref<AudioClip[]>, frameUrl: (id: string, index: number) => string, mediaUrl: (id: string) => string, revision: Ref<number>, background: Ref<"black" | "blur">, outputSize: Ref<{ width: number; height: number }>) {
  const currentFrame = ref(1); const playing = ref(false); const loading = ref(false); const previewError = ref(""); const loop = ref(false);
  const images = new Map<string, Promise<HTMLImageElement>>(); const videos = new Map<string, HTMLVideoElement>(); const sounds = new Map<string, HTMLAudioElement>();
  const pendingPlay = new Set<HTMLMediaElement>(); const lifetime = new AbortController();
  const mediaWaits = new Map<HTMLMediaElement, AbortController>();
  let animation = 0; let renderVersion = 0; let playVersion = 0; let disposed = false; let drawing = false; let anchorTime = 0; let anchorFrame = 1; let lastDrawn = -1;
  let baseCanvas: HTMLCanvasElement | undefined;

  // 等待真实媒体事件，销毁时中止监听，不用固定延时猜测加载完成。
  function waitFor(element: HTMLMediaElement, event: string) {
    return new Promise<void>((resolve, reject) => {
      // 每次等待只保留当前成功、失败和销毁监听。
      const mediaSignal = mediaWaits.get(element)!.signal;
      const cleanup = () => { element.removeEventListener(event, success); element.removeEventListener("error", failed); lifetime.signal.removeEventListener("abort", aborted); mediaSignal.removeEventListener("abort", aborted); };
      const success = () => { cleanup(); resolve(); }; const failed = () => { cleanup(); reject(new Error("媒体预览加载失败，请检查素材是否仍存在")); };
      const aborted = () => { cleanup(); reject(new Error("播放器已关闭")); };
      element.addEventListener(event, success, { once: true }); element.addEventListener("error", failed, { once: true }); lifetime.signal.addEventListener("abort", aborted, { once: true }); mediaSignal.addEventListener("abort", aborted, { once: true });
    });
  }

  // 单个素材离开缓存时取消其等待事件，避免旧解码器一直被全局销毁信号持有。
  function releaseMedia(element: HTMLMediaElement) { element.pause(); mediaWaits.get(element)?.abort(); mediaWaits.delete(element); pendingPlay.delete(element); element.removeAttribute("src"); element.load(); }

  // 图片缓存按真实地址去重并限制为十六张，变速重复帧不重复解码。
  function imageAt(url: string) {
    if (images.has(url)) return images.get(url)!;
    const image = new Image(); image.crossOrigin = "anonymous";
    const ready = new Promise<HTMLImageElement>((resolve, reject) => { image.onload = () => image.decode().then(() => resolve(image), reject); image.onerror = () => reject(new Error("原画预览加载失败")); });
    image.src = url; images.set(url, ready); if (images.size > 16) images.delete(images.keys().next().value!); return ready;
  }

  // 视频仅保留当前及相邻两个片段引用，离开的解码器及时释放。
  function videoAt(clip: EditClip) {
    let video = videos.get(clip.id);
    if (!video) {
      video = document.createElement("video"); mediaWaits.set(video, new AbortController()); video.preload = "auto"; video.crossOrigin = "anonymous"; video.playsInline = true; video.src = mediaUrl(clip.mediaId!); videos.set(clip.id, video);
      if (videos.size > 2) { const key = videos.keys().next().value!; releaseMedia(videos.get(key)!); videos.delete(key); }
    }
    return video;
  }

  // 配乐元素按轨道而非素材编号区分，允许同一音乐在多个位置独立播放。
  function soundAt(track: AudioClip) {
    let sound = sounds.get(track.id);
    if (!sound) { sound = new Audio(); mediaWaits.set(sound, new AbortController()); sound.preload = "auto"; sound.crossOrigin = "anonymous"; sound.src = mediaUrl(track.mediaId); sounds.set(track.id, sound); }
    return sound;
  }

  // 浏览器拒绝有声播放时明确显示错误，不把静音预览伪装成已成功混音。
  function playMedia(element: HTMLMediaElement) {
    if (!element.paused || pendingPlay.has(element)) return;
    pendingPlay.add(element);
    const version = playVersion;
    void element.play().catch((cause) => { if (!disposed && version === playVersion && playing.value) { previewError.value = cause instanceof Error ? cause.message : "浏览器无法播放音频，请再次点击播放"; stop(); } }).finally(() => pendingPlay.delete(element));
  }

  // 根据时间线位置同步配乐源区间、循环位置和淡入淡出包络。
  function syncSounds(time: number) {
    for (const track of audio.value) {
      const sound = soundAt(track); const elapsed = time - track.startTime;
      if (!playing.value || elapsed < 0 || elapsed >= track.duration) { sound.pause(); continue; }
      const sourceLength = track.sourceEnd - track.sourceStart;
      if (sourceLength <= 0 || !track.loop && elapsed >= sourceLength) { sound.pause(); continue; }
      if (sound.readyState < 1) continue;
      const target = track.sourceStart + (track.loop ? elapsed % sourceLength : elapsed);
      if (sound.paused || sound.currentTime < track.sourceStart || sound.currentTime >= track.sourceEnd || Math.abs(sound.currentTime - target) > 0.1) sound.currentTime = target;
      const fadeIn = track.fadeIn ? Math.min(1, elapsed / track.fadeIn) : 1; const fadeOut = track.fadeOut ? Math.min(1, (track.duration - elapsed) / track.fadeOut) : 1;
      sound.volume = Math.max(0, Math.min(1, track.volume * fadeIn * fadeOut)); playMedia(sound);
    }
  }

  // 定位某个片段在时间线帧上的源画面，视频按需精确 seek；非主画面片段静音并暂停。
  function sourceIndexFor(segment: ClipSegment, index: number) {
    return Math.min(segment.clip.endFrame, segment.clip.startFrame + Math.floor((index - 1 - segment.offset) * segment.clip.sourceFps * segment.clip.speed / fps.value));
  }
  async function frameAt(segment: ClipSegment, index: number, active: boolean, version: number) {
    const clip = segment.clip;
    const sourceIndex = sourceIndexFor(segment, index);
    if (clip.mediaId) {
      const video = videoAt(clip); if (video.readyState < 1) await waitFor(video, "loadedmetadata");
      if (disposed || version !== renderVersion) return undefined;
      const target = (sourceIndex - 1) / clip.sourceFps + 0.00001;
      if (Math.abs(video.currentTime - target) > (active && playing.value && !video.paused ? 0.08 : 0.001)) { const sought = waitFor(video, "seeked"); video.currentTime = target; await sought; }
      if (video.readyState < 2) await waitFor(video, "loadeddata");
      video.volume = active ? clip.volume ?? 1 : 0; video.playbackRate = clip.speed;
      // 变速时保留音高，与导出的 atempo 混音一致。
      video.preservesPitch = true;
      const insideSource = (index - 1 - segment.offset) / fps.value < (clip.endFrame - clip.startFrame + 1) / clip.sourceFps / clip.speed;
      if (active && playing.value && insideSource && version === renderVersion) playMedia(video); else video.pause();
      return { element: video as HTMLImageElement | HTMLVideoElement, segment };
    }
    const image = await imageAt(frameUrl(clip.projectId!, sourceIndex));
    return { element: image as HTMLImageElement | HTMLVideoElement, segment };
  }

  // 片段调色映射为画布滤镜，数值与后端 eq 参数对应。
  function colorFilter(color?: ClipColor) {
    if (!color) return "none";
    const parts: string[] = [];
    if (color.brightness !== undefined) parts.push(`brightness(${Math.max(0, 1 + color.brightness)})`);
    if (color.contrast !== undefined) parts.push(`contrast(${color.contrast})`);
    if (color.saturation !== undefined) parts.push(`saturate(${color.saturation})`);
    return parts.length ? parts.join(" ") : "none";
  }

  // 按输出帧索引对关键帧做线性插值，越界时沿用首尾关键帧。
  function keyframeValue(keyframes: ClipKeyframe[], key: "scale" | "x" | "y", localFrame: number, lastFrame: number) {
    const points = new Map<number, number>();
    for (const item of keyframes) points.set(Math.min(lastFrame, Math.max(0, Math.round(item.time * fps.value))), item[key]);
    const list = [...points.entries()].sort((a, b) => a[0] - b[0]).map(([frame, value]) => ({ frame, value }));
    if (!list.length) return key === "scale" ? 1 : 0.5;
    if (list[0].frame > 0) list.unshift({ frame: 0, value: list[0].value });
    if (list[list.length - 1].frame < lastFrame) list.push({ frame: lastFrame, value: list[list.length - 1].value });
    if (lastFrame === 0 || localFrame <= list[0].frame) return list[0].value;
    for (let index = 1; index < list.length; index++) {
      if (localFrame <= list[index].frame) {
        const start = list[index - 1]; const end = list[index];
        return end.frame === start.frame ? end.value : start.value + (end.value - start.value) * (localFrame - start.frame) / (end.frame - start.frame);
      }
    }
    return list[list.length - 1].value;
  }

  // 先把原始帧按画幅合成黑底或模糊背景，再统一应用镜头运动，坐标关系与导出滤镜一致。
  function composeLayer(element: HTMLImageElement | HTMLVideoElement, clip: EditClip, width: number, height: number) {
    const sourceWidth = element instanceof HTMLVideoElement ? element.videoWidth : element.naturalWidth;
    const sourceHeight = element instanceof HTMLVideoElement ? element.videoHeight : element.naturalHeight;
    if (!baseCanvas) baseCanvas = document.createElement("canvas");
    baseCanvas.width = width; baseCanvas.height = height;
    const context = baseCanvas.getContext("2d"); if (!context || !sourceWidth || !sourceHeight) return undefined;
    context.save(); context.globalAlpha = 1; context.filter = "none"; context.fillStyle = "#000"; context.fillRect(0, 0, width, height);
    if (background.value === "blur") {
      const cover = Math.max(width / sourceWidth, height / sourceHeight);
      const blurWidth = sourceWidth * cover; const blurHeight = sourceHeight * cover;
      context.filter = "blur(20px)";
      context.drawImage(element, (width - blurWidth) / 2, (height - blurHeight) / 2, blurWidth, blurHeight);
    }
    const contain = Math.min(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * contain; const drawHeight = sourceHeight * contain;
    context.filter = colorFilter(clip.color);
    context.drawImage(element, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    context.restore();
    return baseCanvas;
  }

  // 镜头关键帧优先于预设运动，源矩形裁切与导出的 zoompan 参数保持一致。
  function drawWithMotion(context: CanvasRenderingContext2D, element: CanvasImageSource, segment: ClipSegment, index: number, width: number, height: number, sourceWidth: number, sourceHeight: number) {
    if (!sourceWidth || !sourceHeight) return;
    const clip = segment.clip;
    const lastFrame = Math.max(0, segment.length - 1);
    const localFrame = Math.min(lastFrame, Math.max(0, index - 1 - segment.offset));
    const progress = segment.length > 1 ? localFrame / lastFrame : 0;
    let scale = 1; let x = 0.5; let y = 0.5;
    if (clip.keyframes?.length) {
      scale = keyframeValue(clip.keyframes, "scale", localFrame, lastFrame);
      x = keyframeValue(clip.keyframes, "x", localFrame, lastFrame);
      y = keyframeValue(clip.keyframes, "y", localFrame, lastFrame);
    } else if (clip.motion) {
      scale = clip.motion === "zoomIn" ? 1 + 0.15 * progress : clip.motion === "zoomOut" ? 1.15 - 0.15 * progress : 1.12;
      if (clip.motion === "panRight") x = progress;
      else if (clip.motion === "panLeft") x = 1 - progress;
    }
    if (scale === 1 && x === 0.5 && y === 0.5 && !clip.keyframes?.length && !clip.motion) { context.drawImage(element, 0, 0, sourceWidth, sourceHeight, 0, 0, width, height); return; }
    const cropWidth = sourceWidth / Math.max(1, scale); const cropHeight = sourceHeight / Math.max(1, scale);
    const sx = (sourceWidth - cropWidth) * Math.min(1, Math.max(0, x)); const sy = (sourceHeight - cropHeight) * Math.min(1, Math.max(0, y));
    context.drawImage(element, sx, sy, cropWidth, cropHeight, 0, 0, width, height);
  }

  // 绘制当前输出帧；叠化区间先画前一段再按进度叠加后一段；精确拖动时等待 seeked。
  async function draw(index: number) {
    const version = ++renderVersion; drawing = true; loading.value = true; previewError.value = "";
    try {
      const covering = segments.value.filter((item) => index > item.offset && index <= item.offset + item.length);
      const primary = covering[covering.length - 1];
      if (!primary) return;
      for (const [id, video] of videos) if (id !== primary.clip.id) video.pause();
      const primaryFrame = await frameAt(primary, index, true, version);
      if (!primaryFrame || disposed || version !== renderVersion || !canvas.value) return;
      const secondary = covering.length > 1 ? await frameAt(covering[covering.length - 2], index, false, version) : undefined;
      if (disposed || version !== renderVersion || !canvas.value) return;
      const width = outputSize.value.width; const height = outputSize.value.height;
      if (canvas.value.width !== width) canvas.value.width = width; if (canvas.value.height !== height) canvas.value.height = height;
      const context = canvas.value.getContext("2d"); if (!context) return;
      context.globalAlpha = 1; context.filter = "none";
      if (secondary) {
        const layer = composeLayer(secondary.element, secondary.segment.clip, width, height);
        if (layer) drawWithMotion(context, layer, secondary.segment, index, width, height, layer.width, layer.height);
      }
      // 后一段在叠化区间的透明度从 0 递增，与 xfade 的线性混合一致。
      context.globalAlpha = secondary ? Math.min(1, Math.max(0, (index - 1 - primary.offset) / Math.max(1, primary.transitionFrames))) : 1;
      const layer = composeLayer(primaryFrame.element, primary.clip, width, height);
      if (layer) drawWithMotion(context, layer, primary, index, width, height, layer.width, layer.height);
      context.globalAlpha = 1; context.filter = "none";
      lastDrawn = index;
      const clip = primary.clip;
      if (!clip.mediaId) { const sourceIndex = sourceIndexFor(primary, index); for (let next = sourceIndex + 1; next <= Math.min(clip.endFrame, sourceIndex + 3); next++) void imageAt(frameUrl(clip.projectId!, next)).catch(() => {}); }
    } catch (cause) { if (!disposed && version === renderVersion) { previewError.value = cause instanceof Error ? cause.message : "预览失败"; stop(); } }
    finally { if (version === renderVersion) { drawing = false; loading.value = false; } }
  }

  // 暂停所有媒体与动画，切换视图不会继续在隐藏区域播放声音。
  function stop() { playVersion++; playing.value = false; cancelAnimationFrame(animation); for (const video of videos.values()) video.pause(); for (const sound of sounds.values()) sound.pause(); }

  // 时间由同一屏幕时钟推进，配乐淡化不依赖低帧率画面的刷新次数。
  function tick(now: number) {
    if (!playing.value || !count.value) return;
    let time = (anchorFrame - 1) / fps.value + (now - anchorTime) / 1000; let index = Math.floor(time * fps.value) + 1;
    if (index > count.value) {
      if (!loop.value) { stop(); currentFrame.value = count.value; void draw(count.value); return; }
      time %= count.value / fps.value; index = Math.floor(time * fps.value) + 1; anchorFrame = index; anchorTime = now;
    }
    currentFrame.value = index; syncSounds(time);
    const covering = segments.value.filter((item) => index > item.offset && index <= item.offset + item.length);
    const primary = covering[covering.length - 1];
    for (const [id, video] of videos) {
      if (id !== primary?.clip.id) video.pause();
      else if (primary && time - primary.offset / fps.value >= (primary.clip.endFrame - primary.clip.startFrame + 1) / primary.clip.sourceFps / primary.clip.speed) { video.pause(); video.volume = 0; }
    }
    if (!drawing && lastDrawn !== index) void draw(index);
    animation = requestAnimationFrame(tick);
  }

  // 先等待当前画面及配乐元数据可用，再启动统一时钟，避免首次缓冲造成声画错位。
  async function toggle() {
    if (playing.value) { stop(); return; }
    if (!count.value || !Number.isInteger(fps.value) || fps.value < 1 || fps.value > 240) return;
    if (currentFrame.value >= count.value) currentFrame.value = 1;
    const version = ++playVersion; playing.value = true;
    try {
      await Promise.all(audio.value.map(async (track) => { const sound = soundAt(track); if (sound.readyState < 1) await waitFor(sound, "loadedmetadata"); }));
      await draw(currentFrame.value);
      if (disposed || version !== playVersion || !playing.value || previewError.value) return;
      anchorFrame = currentFrame.value; anchorTime = performance.now(); syncSounds((currentFrame.value - 1) / fps.value); animation = requestAnimationFrame(tick);
    } catch (cause) { if (!disposed && version === playVersion) { previewError.value = cause instanceof Error ? cause.message : "音频加载失败"; stop(); } }
  }

  // 精确定位会暂停所有声音，并按输出帧对应的真实源帧绘制。
  function seek(index: number) { stop(); currentFrame.value = Math.max(1, Math.min(count.value, index)); if (count.value) void draw(currentFrame.value); }

  // 编辑来源、轨道或画幅后释放旧媒体，迟到的解码结果不能覆盖新时间线。
  watch([count, revision, canvas, assets, background, outputSize], () => { stop(); renderVersion++; drawing = false; lastDrawn = -1; images.clear(); for (const video of videos.values()) releaseMedia(video); videos.clear(); for (const sound of sounds.values()) releaseMedia(sound); sounds.clear(); currentFrame.value = Math.max(1, Math.min(currentFrame.value, count.value)); if (count.value && canvas.value) void draw(currentFrame.value); }, { flush: "post" });
  // 组件销毁时中止等待事件并关闭所有解码器。
  onUnmounted(() => { disposed = true; stop(); lifetime.abort(); renderVersion++; images.clear(); for (const element of [...videos.values(), ...sounds.values()]) releaseMedia(element); videos.clear(); sounds.clear(); });
  return { currentFrame, playing, loading, previewError, loop, toggle, seek, stop };
}
