"""运行 train_student.py 导出的 ONNX 图像增强学生模型。

用法：
    python run_student.py --model profiles/student-001/student.onnx --input in.png --output out.png

可直接配置为 image-enhance 的外部增强命令：
    command: python
    args: [run_student.py, --model, student.onnx, --input, "{input}", --output, "{output}"]
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image


def run_tile(session, tile: np.ndarray, overlap: int, tile_size: int) -> np.ndarray:
    height, width, _ = tile.shape
    if height <= tile_size and width <= tile_size:
        padded = pad_reflect(tile, 8)
        result = session.run(None, {"input": padded.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
        return result.transpose(1, 2, 0)[8:-8, 8:-8, :]
    output = np.zeros_like(tile, dtype=np.float32)
    weight = np.zeros((height, width, 1), dtype=np.float32)
    step = max(1, tile_size - 2 * overlap)
    for top in range(0, height, step):
        for left in range(0, width, step):
            bottom = min(height, top + tile_size)
            right = min(width, left + tile_size)
            top = max(0, bottom - tile_size)
            left = max(0, right - tile_size)
            piece = tile[top:bottom, left:right, :]
            enhanced = run_tile(session, piece, overlap, tile_size)
            ph, pw, _ = piece.shape
            window = np.ones((ph, pw, 1), dtype=np.float32)
            if overlap > 0:
                ramp = np.linspace(0.001, 1.0, overlap, dtype=np.float32)
                window[:overlap, :, 0] *= ramp[:, None]
                window[-overlap:, :, 0] *= ramp[::-1][:, None]
                window[:, :overlap, 0] *= ramp[None, :]
                window[:, -overlap:, 0] *= ramp[::-1][None, :]
            output[top:bottom, left:right, :] += enhanced * window
            weight[top:bottom, left:right, :] += window
            if right >= width:
                break
        if bottom >= height:
            break
    return np.clip(output / np.maximum(weight, 1e-6), 0.0, 1.0)


def pad_reflect(tile: np.ndarray, pad: int) -> np.ndarray:
    if pad <= 0:
        return tile
    return np.pad(tile, ((pad, pad), (pad, pad), (0, 0)), mode="reflect")


def main():
    parser = argparse.ArgumentParser(description="运行 ONNX 图像增强学生模型")
    parser.add_argument("--model", required=True)
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--tile", type=int, default=512)
    parser.add_argument("--overlap", type=int, default=32)
    args = parser.parse_args()

    import onnxruntime as ort

    session = ort.InferenceSession(args.model, providers=["CPUExecutionProvider"])
    image = Image.open(args.input).convert("RGB")
    pixels = np.asarray(image, dtype=np.float32) / 255.0
    # 模型内部含反射填充，按 8 像素倍数扩展输入后再裁回，避免边缘出现拼接痕迹。
    height, width, _ = pixels.shape
    padded_height = (height + 7) // 8 * 8
    padded_width = (width + 7) // 8 * 8
    padded = np.pad(pixels, ((0, padded_height - height), (0, padded_width - width), (0, 0)), mode="reflect") if (padded_height != height or padded_width != width) else pixels
    enhanced = run_tile(session, padded, args.overlap, args.tile)[:height, :width, :]
    output = Image.fromarray(np.clip(enhanced * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
    Path(args.output).parent.mkdir(parents=True, exist_ok=True)
    output.save(args.output, format="PNG")
    print(f"已生成增强图片：{args.output}")


if __name__ == "__main__":
    main()
