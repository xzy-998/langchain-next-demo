import type { AnimePromptTemplate } from "./anime.types";

// 内置故事模板覆盖横屏动画、竖屏短视频、漫画分镜与电影感片段，可在页面直接套用。
export const builtinPromptTemplates: AnimePromptTemplate[] = [
  { id: "builtin-anime-short", name: "日系动画短片", description: "横屏 12 帧，适合角色动作与日常片段。", prompt: "黄昏的校园天台上，少女抱着书包望向远处的云海，微风吹动裙摆和发梢。", style: "日系二维动画，清晰线稿，赛璐璐上色，柔和黄昏光影", frameCount: 12, fps: 8, size: "1536x864", script: "少女：今天的风，好像把夏天吹远了一点。", builtin: true },
  { id: "builtin-vertical-video", name: "竖屏短视频", description: "9:16 竖屏 8 帧，适合社交平台片段。", prompt: "雨后的街角咖啡店，少年推开玻璃门，门铃轻响，暖色灯光映在湿润路面上。", style: "日系动画电影感，细腻背景，温暖逆光，柔和景深", frameCount: 8, fps: 12, size: "864x1536", script: "旁白：雨停之后，故事才刚刚开始。", builtin: true },
  { id: "builtin-comic-four", name: "四格漫画分镜", description: "方形 4 帧，快速表达一个起承转合。", prompt: "一只橘猫偷偷跳上书桌，拨倒笔筒后装作若无其事地看向窗外。", style: "国漫四格漫画，粗线稿，明快配色，夸张表情", frameCount: 4, fps: 4, size: "1024x1024", script: "橘猫：不是我干的。", builtin: true },
  { id: "builtin-cinematic", name: "电影感长镜头", description: "24 帧横屏，适合缓慢推近的情绪段落。", prompt: "夜晚的老旧火车站，蒸汽缓缓升起，一位旅人提着皮箱走向亮着灯的站台。", style: "复古动画电影，胶片颗粒，冷暖对比光影，宽银幕构图", frameCount: 24, fps: 12, size: "1536x864", script: "旅人：最后一班车，应该会等我吧。", builtin: true },
];

