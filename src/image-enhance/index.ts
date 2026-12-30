// 可独立搬运的图像增强模块入口。
// 宿主只需复制整个 image-enhance 目录即可使用，不依赖任何动漫工坊代码。

export * from "./types";
export { presetSpecs, resolveEnhanceValues, buildFilterGraph } from "./presets";
export { resolveFfmpegPath, isPng, pngDimensions, assertPng, runTool, decodeRgbPixels } from "./process";
export { enhanceImage, enhanceImageFile, createOpenAiImageEditor } from "./pipeline";
export { runExternalEnhancer, createOpenAiImageEditor as createOpenAiTeacher } from "./providers";
export { analyzeRgbQuality, scoreImageBytes } from "./quality";
export { createHtmlTeacher, renderHtmlToPng, findEnhanceBrowser, vectorTeacherPrompt } from "./teacher-vector";
export { renderPainterlyStyle, painterlyRendererHtml } from "./painterly";
export { autoTrainEnhanceProfile } from "./auto-train";
export {
  listBuiltinEnhanceProfiles, findBuiltinEnhanceProfile, registerBuiltinEnhanceProfile, embedBuiltinEnhanceProfile,
} from "./builtin";
export {
  writeEnhanceDataset, trainEnhanceProfile, buildCubeLut, loadEnhanceProfile,
  listEnhanceProfiles, removeEnhanceProfile, updateEnhanceProfile, exportEnhanceProfile, importEnhanceProfile,
} from "./train-profile";
