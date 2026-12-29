import type { BuiltinEnhanceProfile } from "../types";

// 固化的通用厚涂成片渲染配置：由本地无头浏览器执行笔触、光影与调色，不依赖模型接口。
export const profile: BuiltinEnhanceProfile = {
  "id": "builtin-painterly",
  "label": "厚涂成片风格",
  "description": "厚涂笔触、逆光柔光、冷暖对比与胶片颗粒的成片渲染",
  "createdAt": "2026-12-24T04:20:13.501Z",
  "items": 0,
  "samples": 0,
  "lutSize": 17,
  "matrix": [
    [
      1,
      0,
      0
    ],
    [
      0,
      1,
      0
    ],
    [
      0,
      0,
      1
    ]
  ],
  "bias": [
    0,
    0,
    0
  ],
  "sharpen": 0,
  "denoise": 0,
  "renderer": "painterly",
  "cube": ""
};
