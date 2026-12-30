# Real-ESRGAN x4plus 分块超分脚本（DirectML）：将输入图片放大 4 倍，分块羽化消除接缝。
import os, sys, time, argparse
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get("ANIME_ESRGAN_MODEL") or os.environ.get("ANIME_LOCAL_DIFFUSION_DIR") and os.path.join(os.environ["ANIME_LOCAL_DIFFUSION_DIR"], "model", "realesrgan", "x4plus-fp16.onnx") or os.path.join(ROOT, "model", "realesrgan", "x4plus-fp16.onnx")


def upscale(img, tile=192, overlap=16, ep="DmlExecutionProvider", blend=1.0):
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.enable_mem_pattern = False
    so.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
    sess = ort.InferenceSession(MODEL, sess_options=so, providers=[ep, "CPUExecutionProvider"])
    ins = sess.get_inputs()[0]
    out_info = sess.get_outputs()[0]
    if os.environ.get("UPSCALE_INFO"):
        print("in", ins.name, ins.shape, ins.type, "out", out_info.name, out_info.shape, out_info.type, flush=True)
    arr = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    h, w = arr.shape[:2]
    scale = 4

    def starts(length):
        if length <= tile:
            return [0]
        step = tile - overlap
        res = list(range(0, length - tile, step))
        res.append(length - tile)
        return res

    ys, xs = starts(h), starts(w)
    out = np.zeros((h * scale, w * scale, 3), dtype=np.float32)
    wsum = np.zeros((h * scale, w * scale, 1), dtype=np.float32)
    ov = overlap * scale
    t0 = time.time()
    count = 0
    for y0 in ys:
        for x0 in xs:
            th = min(tile, h - y0); tw = min(tile, w - x0)
            piece = arr[y0:y0 + th, x0:x0 + tw]
            # 输入补零到 tile 大小（固定形状可能对 DML 更友好），输出后裁回
            pad = np.zeros((tile, tile, 3), dtype=np.float32)
            pad[:th, :tw] = piece
            x = np.ascontiguousarray(pad.transpose(2, 0, 1)[None])
            if "float16" in ins.type:
                x = x.astype(np.float16)
            res = sess.run(None, {ins.name: x})[0].astype(np.float32)
            if res.ndim == 4 and res.shape[1] == 3:
                res = res[0].transpose(1, 2, 0)
            else:
                res = res[0]
            res = np.clip(res, 0.0, 1.0) * 255.0
            oh, ow = th * scale, tw * scale
            rgb = res[:oh, :ow]
            wy = np.ones(oh, dtype=np.float32); wx = np.ones(ow, dtype=np.float32)
            if y0 > ys[0]:
                k = min(ov, oh); wy[:k] = np.linspace(0, 1, k, dtype=np.float32)
            if y0 < ys[-1]:
                k = min(ov, oh); wy[-k:] = np.linspace(1, 0, k, dtype=np.float32)
            if x0 > xs[0]:
                k = min(ov, ow); wx[:k] = np.linspace(0, 1, k, dtype=np.float32)
            if x0 < xs[-1]:
                k = min(ov, ow); wx[-k:] = np.linspace(1, 0, k, dtype=np.float32)
            w2 = (wy[:, None] * wx[None, :])[..., None]
            sy, sx = y0 * scale, x0 * scale
            out[sy:sy + oh, sx:sx + ow] += rgb * w2
            wsum[sy:sy + oh, sx:sx + ow] += w2
            count += 1
    out = out / np.maximum(wsum, 1e-6)
    out_img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    if blend < 0.999:
        # 与普通 Lanczos 放大结果按比例混合，削弱超分模型带来的塑料锐化感。
        soft = img.convert("RGB").resize((w * scale, h * scale), Image.LANCZOS)
        out_img = Image.blend(soft, out_img, max(0.0, min(1.0, blend)))
    return out_img, count, time.time() - t0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--inp", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--tile", type=int, default=192)
    ap.add_argument("--ep", default="DmlExecutionProvider")
    ap.add_argument("--blend", type=float, default=1.0)
    args = ap.parse_args()
    img = Image.open(args.inp)
    res, count, dt = upscale(img, args.tile, ep=args.ep, blend=args.blend)
    out_dir = os.path.dirname(os.path.abspath(args.out))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    res.save(args.out)
    print(f"UPSCALED {args.inp} {img.size} -> {res.size} tiles={count} {dt:.1f}s", flush=True)
