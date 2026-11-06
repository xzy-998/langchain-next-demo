# 逐帧动漫工坊扩展计划

目标：沿用 Vue 3、NestJS 和现有界面，补充分镜复用、局部重绘与原画检查，形成可反复修改的制作流程。

约束：在 `codex/anime-frame-studio` 的独立工作区开发；不改原目录的未提交内容；不提交、不推送；不增加业务依赖；不使用 CSS gap；对象使用 ref；新增方法加中文作用注释；仅匹配协议定义的字段。

设计：
- 导入现有 `storyboard.json` 或复制当前分镜，直接建立可编辑的新任务，不调用文字或图片模型。导入仅接受 prompt、style、frameCount、fps、size、title、consistency、frames，不复制密钥、原图路径、旧任务状态。旧清单没有 style 时使用空字符串。
- 重绘选中的已完成帧，允许调整该帧提示词，沿用原图片模型和接口，以首帧、上一帧和当前原图为参考。每次操作只发一次模型请求。新图通过尺寸与重复检查后原子替换，失败或暂停保留旧图及提示词；成功使旧视频失效，并递增该帧版本以刷新预览。
- 保留现有时间轴分页和播放帧率，补充当前帧详情、单张原图下载、键盘空格播放和方向键逐帧检查。输入框内快捷键不生效。

实施与验收：
- [x] 在 `src/anime/anime.test.ts` 增加清单导入、分镜复制、非法清单、重绘成功/失败/暂停/重复图片测试，先运行确认失败。
- [x] 在 `anime.types.ts`、`anime.dto.ts`、`anime.service.ts`、`anime.controller.ts` 实现严格导入、分镜复制和单帧原子重绘，复用原有图片请求协议。
- [x] 在 `apps/vue-frontend/src/views/anime/index.vue` 和 `use-frame-player.ts` 接入导入、复制、帧检查、重绘、版本缓存及快捷键，保留现有主题和窄屏样式。
- [x] 更新 `docs/anime-studio.md`，运行动漫集成测试、后端和前端类型检查，并在浏览器检查新建、导入、复制、帧操作及窄屏布局。

验证命令：`node -r ts-node/register --test src/anime/anime.test.ts`、`node node_modules/typescript/bin/tsc --noEmit --incremental false`、前端目录下 `node node_modules/vue-tsc/bin/vue-tsc.js --noEmit`。FFmpeg 使用本机已有程序或独立测试工具，不写入项目依赖。浏览器使用本地模拟模型，验证时不调用付费服务。

验收结果：6 项测试和前后端类型检查通过。浏览器实测导入、编辑后复制、完整生图、视频合成、单帧重绘、缓存更新、失败保图、单帧下载、快捷键及刷新恢复；1440 × 1000 和 390 × 844 视口无横向溢出。只读审查发现的替换期间暂停、归档并发和终态重绘标记问题已修复，均有确定事件边界的回归覆盖。真实模型效果未验证，未打包、提交或推送。
