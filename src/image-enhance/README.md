# image-enhance · 可搬运的图像增强模块

一个与业务完全解耦的图片增强工具包，只依赖 Node.js（18+）与 FFmpeg（可用 `ffmpeg-static` 或系统命令）。
把整个 `src/image-enhance` 目录复制到任意项目即可使用，删除该目录不会影响宿主项目原有功能。

## 能力

- **本地画质增强**：按预设生成 FFmpeg 滤镜链（降噪、对比/饱和/自然饱和度、锐化、CAS、胶片颗粒、超分缩放），
  支持 `anime`（动画电影）、`realistic`（自然写实）、`comic`（国漫质感）、`custom` 四种预设与 0–100 强度。
- **教师模型重绘**：把任意“原图 Buffer → 增强后 PNG Buffer”的模型函数作为教师接入，
  内置 OpenAI 兼容的图片编辑适配器（`images/edits`、OpenRouter `/images`、Responses `image_generation`）；
  对未开启图片生成权限但支持视觉理解的模型，提供 `createHtmlTeacher`：先附带内置画风参考图与待重绘原画，让模型输出精细 HTML（内联 SVG 或 canvas 脚本载入 `__INPUT_IMAGE__` 原画做厚涂、光影与调色重绘），再由本机无头浏览器渲染为高画质 PNG（需本机 Chrome / Edge，可用 `IMAGE_ENHANCE_BROWSER_PATH` 指定）。
- **自动训练入口**：`autoTrainEnhanceProfile` 接收一组原画与教师配置，自动生成配对数据、训练增强配置并返回 LUT；
  `embedBuiltinEnhanceProfile` 将结果写成 TypeScript 源码放入 `models/`，运行时直接可用，无需再调用模型接口。
- **内置训练配置**：`models/` 中随代码分发的配置会出现在 `listBuiltinEnhanceProfiles` 中，`enhanceImage` 传入配置编号即可应用其色彩映射 LUT、锐化与降噪参数。
- **厚涂成片渲染**：`renderPainterlyStyle` 使用随模块分发的 canvas 页面模板（`painterly.ts`），通过本机无头浏览器对任意 PNG 原画执行自适应厚涂笔触、逆光柔光、冷暖对比与胶片颗粒渲染；内置配置 `builtin:builtin-painterly`（厚涂成片风格）会自动在管线中执行该阶段，可与教师模型重绘叠加使用。需要本机 Chrome / Edge，可用 `IMAGE_ENHANCE_BROWSER_PATH` 指定。
- **自训练增强配置**：保存教师模型产生的低/高配对数据集，最小二乘拟合 RGB 像素的二次多项式色彩映射与锐化强度，
  输出 `profile.json` + `profile.cube`，运行时直接作为 `profile` 传入即可生效。
- **外部增强器**：通过命令模板接入 Real-ESRGAN、Real-CUGAN、waifu2x、自训练 ONNX 学生模型等任意命令行工具。
- **画质评分与迭代重绘**：`scoreImageBytes` / `analyzeRgbQuality` 按锐度、对比度、色彩、曝光与裁切给出 0–100 分；
  教师模式支持 `iterations` 与 `targetScore`，未达到目标分数时把上一轮结果继续交给教师模型重绘，直到达标或轮数用尽。
- **神经网络训练脚本**：`tools/train_student.py` 提供 PyTorch 教师输出训练与 ONNX 导出，
  `tools/run_student.py` 提供 ONNX 推理命令行，可直接配成外部增强命令。

## 快速使用

```ts
import { enhanceImage } from "./image-enhance";

const result = await enhanceImage(inputPngBuffer, {
  preset: "anime",
  strength: 75,
  profile: "path/to/profiles/xxx", // 可选，训练得到的 LUT 配置
  // teacher: async (input, request) => yourModelEdit(input, request.prompt), // 可选
  // iterations: 3, targetScore: 85, // 可选，未达到目标分数时继续将上一轮结果交给教师重绘
  // command: { command: "realesrgan-ncnn-vulkan", args: ["-i", "{input}", "-o", "{output}", "-s", "2"] }, // 可选
});
await writeFile("output.png", result.bytes);
```

文件入口：

```ts
import { enhanceImageFile } from "./image-enhance";
await enhanceImageFile("in.png", "out.png", { preset: "comic", strength: 80 });
```

## 配对数据与增强训练

```ts
import { writeEnhanceDataset, trainEnhanceProfile } from "./image-enhance";

// 1. 调用教师模型生成高质量目标图并保存配对数据集
await writeEnhanceDataset({
  images: [{ bytes: lowPng }, { bytes: lowPng2 }],
  teacher: async (input, request) => editor(input, request.prompt),
  outputDir: "dataset-001",
});

// 2. 训练本地增强配置（色彩 LUT + 锐化参数）
const profile = await trainEnhanceProfile("dataset-001", "profiles/profile-001");

// 3. 运行时应用
await enhanceImage(lowPng, { preset: "anime", profile: profile.directory });
```

需要神经网络学生模型时：

```powershell
pip install -r src/image-enhance/tools/requirements.txt
python src/image-enhance/tools/train_student.py --dataset dataset-001 --output profiles/student-001 --epochs 40
python src/image-enhance/tools/run_student.py --model profiles/student-001/student.onnx --input in.png --output out.png
```

## 配置项

| 字段 | 说明 |
| --- | --- |
| `preset` | `anime` / `realistic` / `comic` / `custom`，默认 `anime` |
| `strength` | 0–100，按比例缩放预设滤镜强度，默认 70 |
| `denoise` `sharpen` `cas` `contrast` `saturation` `vibrance` `gamma` `grain` | 覆盖预设的具体参数 |
| `upscale` | 1–4 倍 Lanczos 超分 |
| `width` `height` | 输出目标尺寸，等比缩放后黑色补边 |
| `profile` | 训练目录、`profile.json` 或 `.cube` LUT 路径 |
| `teacher` | `(input: Buffer, request) => Promise<Buffer>` 教师模型 |
| `iterations` | 教师重绘最大轮数 1–8，默认 1 |
| `targetScore` | 目标画质分数 0–100；未达标时继续将上一轮结果交给教师重绘，默认不限制 |
| `command` | `{ command, args }` 外部增强命令，`args` 支持 `{input}` `{output}` `{width}` `{height}` `{scale}` `{preset}` |
| `ffmpegPath` | 显式 FFmpeg 路径；否则读取 `IMAGE_ENHANCE_FFMPEG`、`ffmpeg-static`、系统 PATH |

## 目录结构

- `types.ts`：公共类型与教师模型接口
- `presets.ts`：预设参数、归一化与 FFmpeg 滤镜链生成
- `process.ts`：FFmpeg 定位、无 shell 外部进程执行、PNG 校验与像素解码
- `providers.ts`：外部命令增强器与 OpenAI 兼容教师模型适配器
- `pipeline.ts`：增强主编排入口
- `train-profile.ts`：配对数据集、配置训练、3D LUT 生成与配置列表
- `teacher-vector.ts`：视觉模型看图重绘 HTML/SVG 与无头浏览器渲染
- `auto-train.ts`：自动训练入口（生成数据、训练配置）
- `models/`：随代码分发的内置训练配置与注册表
- `tools/`：神经网络学生模型训练与 ONNX 推理脚本
