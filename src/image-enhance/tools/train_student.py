"""从配对数据集训练轻量图像增强学生模型，并导出 ONNX。

数据集由 image-enhance 的 writeEnhanceDataset 生成：
    dataset/manifest.json
    dataset/low/*.png   原始画面（学生输入）
    dataset/high/*.png  教师模型输出（教师目标）

用法：
    python train_student.py --dataset dataset-001 --output profiles/student-001 --epochs 40
导出后可用 run_student.py 推理，并在宿主中配置为外部增强命令。
"""

import argparse
import json
import os
import random
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image


class ResidualBlock(nn.Module):
    def __init__(self, channels: int):
        super().__init__()
        self.conv1 = nn.Conv2d(channels, channels, 3, padding=1)
        self.conv2 = nn.Conv2d(channels, channels, 3, padding=1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.conv2(F.relu(self.conv1(x)))


class EnhanceStudent(nn.Module):
    """学习原图到教师画面的残差增强，保持输入分辨率不变。"""

    def __init__(self, channels: int = 32, blocks: int = 6):
        super().__init__()
        self.head = nn.Conv2d(3, channels, 3, padding=1)
        self.body = nn.Sequential(*[ResidualBlock(channels) for _ in range(blocks)])
        self.tail = nn.Conv2d(channels, 3, 3, padding=1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        residual = self.tail(self.body(self.head(x)))
        return torch.clamp(x + residual, 0.0, 1.0)


def load_manifest(dataset: Path):
    manifest = json.loads((dataset / "manifest.json").read_text(encoding="utf-8"))
    items = manifest.get("items") or []
    if not items:
        raise SystemExit("配对数据集为空：manifest.json 中没有 items")
    return manifest, [(dataset / item["low"], dataset / item["high"]) for item in items]


def random_pair(pair, patch: int):
    low_path, high_path = pair
    low = Image.open(low_path).convert("RGB")
    high = Image.open(high_path).convert("RGB")
    if high.size != low.size:
        high = high.resize(low.size, Image.LANCZOS)
    width, height = low.size
    size = min(patch, width, height)
    left = random.randint(0, max(0, width - size))
    top = random.randint(0, max(0, height - size))
    box = (left, top, left + size, top + size)
    low_crop = np.asarray(low.crop(box), dtype=np.float32) / 255.0
    high_crop = np.asarray(high.crop(box), dtype=np.float32) / 255.0
    if random.random() < 0.5:
        low_crop = low_crop[:, ::-1, :]
        high_crop = high_crop[:, ::-1, :]
    if random.random() < 0.5:
        low_crop = low_crop[::-1, :, :]
        high_crop = high_crop[::-1, :, :]
    low_tensor = torch.from_numpy(np.ascontiguousarray(low_crop.transpose(2, 0, 1)))
    high_tensor = torch.from_numpy(np.ascontiguousarray(high_crop.transpose(2, 0, 1)))
    return low_tensor, high_tensor


def edge_loss(prediction: torch.Tensor, target: torch.Tensor) -> torch.Tensor:
    def gradient(x):
        dx = x[:, :, :, 1:] - x[:, :, :, :-1]
        dy = x[:, :, 1:, :] - x[:, :, :-1, :]
        return dx, dy
    pred_dx, pred_dy = gradient(prediction)
    target_dx, target_dy = gradient(target)
    return F.l1_loss(pred_dx, target_dx) + F.l1_loss(pred_dy, target_dy)


def main():
    parser = argparse.ArgumentParser(description="图像增强学生模型训练")
    parser.add_argument("--dataset", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--epochs", type=int, default=40)
    parser.add_argument("--steps", type=int, default=200, help="每轮随机裁剪训练步数")
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--patch", type=int, default=64)
    parser.add_argument("--channels", type=int, default=32)
    parser.add_argument("--blocks", type=int, default=6)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--device", default="auto", choices=["auto", "cpu", "cuda"])
    args = parser.parse_args()

    device = torch.device("cuda" if args.device == "auto" and torch.cuda.is_available() else "cpu" if args.device == "auto" else args.device)
    dataset = Path(args.dataset).resolve()
    output = Path(args.output).resolve()
    output.mkdir(parents=True, exist_ok=True)
    manifest, pairs = load_manifest(dataset)

    model = EnhanceStudent(args.channels, args.blocks).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=max(1, args.epochs))

    for epoch in range(args.epochs):
        model.train()
        total = 0.0
        for _ in range(args.steps):
            batch = [random_pair(random.choice(pairs), args.patch) for _ in range(args.batch_size)]
            low = torch.stack([item[0] for item in batch]).to(device)
            high = torch.stack([item[1] for item in batch]).to(device)
            prediction = model(low)
            # 教师监督损失：像素 L1 逼近教师输出 + 边缘结构约束 + 低强度恒等约束防止过度偏移。
            loss = F.l1_loss(prediction, high) + 0.5 * edge_loss(prediction, high) + 0.05 * F.l1_loss(prediction, low)
            optimizer.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            total += float(loss.detach())
        scheduler.step()
        print(f"epoch {epoch + 1}/{args.epochs} loss={total / max(1, args.steps):.5f}")

    model.eval()
    torch.save(model.state_dict(), output / "student.pt")
    example = torch.zeros(1, 3, 64, 64, device=device)
    torch.onnx.export(
        model, example, str(output / "student.onnx"), input_names=["input"], output_names=["output"],
        dynamic_axes={"input": {0: "batch", 2: "height", 3: "width"}, "output": {0: "batch", 2: "height", 3: "width"}},
        opset_version=17,
    )
    info = {
        "version": 1,
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "channels": args.channels,
        "blocks": args.blocks,
        "epochs": args.epochs,
        "dataset": str(dataset),
        "items": len(manifest.get("items", [])),
        "model": "student.onnx",
    }
    (output / "student.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"已导出学生模型：{output / 'student.onnx'}")


if __name__ == "__main__":
    main()
