# 本地扩散推理脚本

本目录提供逐帧动漫工坊离线出图使用的 DreamShaper 8 ONNX 扩散脚本、Real-ESRGAN 4 倍超分脚本与模型清单，不依赖云端模型接口。

## 目录约定

模型目录默认识别顺序：

1. 环境变量 `ANIME_LOCAL_DIFFUSION_DIR` 指定的目录；
2. 页面「本地模型设置」保存到 `output/anime/local-diffusion/config.json` 的目录；
3. 项目目录或上级目录的 `.anime-onnx-cache`；
4. 程序运行目录下的 `local-diffusion`。

目录内结构：

```text
local-diffusion/
├── venv/Scripts/python.exe          # 可选，Python 虚拟环境
└── model/
    ├── Dreamshaper8-fp16_onnx/
    │   ├── unet/{model.onnx,weights.pb}
    │   ├── text_encoder/model.onnx
    │   ├── vae_decoder/{model.onnx,weights.pb}
    │   ├── vae_encoder/model.onnx
    │   └── tokenizer/{vocab.json,merges.txt}
    └── realesrgan/x4plus-fp16.onnx
```

Python 环境需要 `numpy`、`Pillow`、`onnxruntime-directml`（Windows DirectML）或 `onnxruntime`（CPU）。执行后端可选 `DmlExecutionProvider` 与 `CPUExecutionProvider`，未显式配置时优先 DirectML。

## 校验与推理

- `models.json` 记录每个模型文件的体积与 SHA-256，后端状态接口会检查文件完整性，深度校验接口会重新计算哈希。
- `gen.py` 支持文生图与图生图，默认 768x512、24 步、CFG 7，可通过 `ANIME_LOCAL_DIFFUSION_DIR`/`ANIME_SD_MODEL_DIR` 覆盖模型位置。
- `upscale.py` 对输入图片做 4 倍分块超分，可通过 `blend` 与普通 Lanczos 放大结果融合，减轻过度锐化感。
