# 本地 DirectML 扩散推理脚本（DreamShaper8 fp16 ONNX）：支持文生图与图生图，输出 PNG。
import os, sys, json, re, time, argparse
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get("ANIME_SD_MODEL_DIR") or os.environ.get("ANIME_LOCAL_DIFFUSION_DIR") and os.path.join(os.environ["ANIME_LOCAL_DIFFUSION_DIR"], "model", "Dreamshaper8-fp16_onnx") or os.path.join(ROOT, "model", "Dreamshaper8-fp16_onnx")


def bytes_to_unicode():
    bs = list(range(ord("!"), ord("~") + 1)) + list(range(ord("¡"), ord("¬") + 1)) + list(range(ord("®"), ord("ÿ") + 1))
    cs = bs[:]
    n = 0
    for b in range(256):
        if b not in bs:
            bs.append(b); cs.append(256 + n); n += 1
    return dict(zip(bs, [chr(c) for c in cs]))


class ClipTokenizer:
    def __init__(self, folder):
        self.vocab = json.load(open(os.path.join(folder, "vocab.json"), encoding="utf-8"))
        merges = open(os.path.join(folder, "merges.txt"), encoding="utf-8").read().splitlines()[1:]
        self.ranks = {tuple(m.split()): i for i, m in enumerate(merges) if m.strip()}
        self.byte_encoder = bytes_to_unicode()
        self.bos = self.vocab["<|startoftext|>"]
        self.eos = self.vocab["<|endoftext|>"]
        self.cache = {}
        self.pat = re.compile(r"<\|startoftext\|>|<\|endoftext\|>|'s|'t|'re|'ve|'m|'ll|'d|[a-z]+|[0-9]|[^\sa-z0-9]+", re.I)

    def bpe(self, token):
        if token in self.cache:
            return self.cache[token]
        word = tuple(token[:-1]) + (token[-1] + "</w>",)
        while len(word) > 1:
            pairs = {(word[i], word[i + 1]) for i in range(len(word) - 1)}
            best = min(pairs, key=lambda p: self.ranks.get(p, 10**9))
            if best not in self.ranks:
                break
            a, b = best
            out, i = [], 0
            while i < len(word):
                if i < len(word) - 1 and word[i] == a and word[i + 1] == b:
                    out.append(a + b); i += 2
                else:
                    out.append(word[i]); i += 1
            word = tuple(out)
        res = " ".join(word)
        self.cache[token] = res
        return res

    def encode(self, text, length=77):
        text = re.sub(r"\s+", " ", text.strip().lower())
        ids = []
        for tok in self.pat.findall(text):
            tok = "".join(self.byte_encoder[b] for b in tok.encode("utf-8"))
            for piece in self.bpe(tok).split(" "):
                if piece in self.vocab:
                    ids.append(self.vocab[piece])
        ids = ids[: length - 2]
        return [self.bos] + ids + [self.eos] * (length - 1 - len(ids))


def make_session(path, ep=None):
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.enable_mem_pattern = False
    so.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
    providers = [ep or "DmlExecutionProvider", "CPUExecutionProvider"]
    return ort.InferenceSession(path, sess_options=so, providers=providers)


def describe(sess, name):
    print(f"[{name}] providers={sess.get_providers()}")
    for i in sess.get_inputs():
        print("  in ", i.name, i.shape, i.type)
    for o in sess.get_outputs():
        print("  out", o.name, o.shape, o.type)


def alphas_cumprod():
    betas = np.linspace(0.00085 ** 0.5, 0.012 ** 0.5, 1000, dtype=np.float64) ** 2
    return np.cumprod(1.0 - betas).astype(np.float32)


def ddim_generate(unet, te, tok, prompt, negative, steps, seed, width, height, init_latent=None, strength=1.0, cfg=7.0, verbose=True):
    a = alphas_cumprod()
    rng = np.random.RandomState(seed)
    timesteps = np.linspace(0, 999, steps + 1).round()[::-1][:-1].astype(np.int64)
    latent_shape = (1, 4, height // 8, width // 8)
    if init_latent is None:
        lat = rng.randn(*latent_shape).astype(np.float32)
        ts = timesteps
    else:
        start = max(0, min(steps - 1, int(steps * (1.0 - strength)))) if strength < 1.0 else 0
        lat = init_latent.astype(np.float32)
        if strength >= 1.0:
            lat = rng.randn(*latent_shape).astype(np.float32)
            ts = timesteps
        else:
            t0 = timesteps[start]
            noise = rng.randn(*latent_shape).astype(np.float32)
            lat = np.sqrt(a[t0]) * lat + np.sqrt(1 - a[t0]) * noise
            ts = timesteps[start:]

    def embed(text):
        ids = np.array([tok.encode(text)], dtype=np.int64)
        ins = {i.name: ids.astype(np.int32 if "int32" in i.type else np.int64) for i in te.get_inputs() if i.name in ("input_ids", "input_ids")}
        out = te.run(None, ins)
        return out[0].astype(np.float32)

    emb_u = embed(prompt)
    do_cfg = cfg > 1.0 and negative is not None
    emb_n = embed(negative) if do_cfg else None
    unet_in = {i.name: i for i in unet.get_inputs()}
    tname = next(n for n in unet_in if "timestep" in n.lower())

    for idx, t in enumerate(ts):
        a_t = float(a[int(t)])
        x_in = np.concatenate([lat, lat], axis=0) if do_cfg else lat
        if do_cfg:
            emb = np.concatenate([emb_n, emb_u], axis=0)
        else:
            emb = emb_u
        # 根据 UNet 输入类型转换精度
        sample_dtype = np.float16 if "float16" in unet_in["sample"].type else np.float32
        emb_dtype = np.float16 if "float16" in unet_in[[n for n in unet_in if "encoder" in n.lower()][0]].type else np.float32
        feed = {"sample": x_in.astype(sample_dtype)}
        tinfo = unet_in[tname]
        if "float16" in tinfo.type:
            feed[tname] = np.array([t], dtype=np.float16)
        elif "int" in tinfo.type:
            feed[tname] = np.array([t], dtype=np.int32 if "int32" in tinfo.type else np.int64)
        else:
            feed[tname] = np.array([t], dtype=np.float32)
        for n in unet_in:
            if "encoder" in n.lower():
                feed[n] = emb.astype(emb_dtype)
        if len(tinfo.shape) == 0:
            feed[tname] = feed[tname].reshape(())
        eps = unet.run(None, feed)[0].astype(np.float32)
        if do_cfg:
            eps_u, eps_n = eps[1:2], eps[0:1]
            eps = eps_n + cfg * (eps_u - eps_n)
        a_next = float(a[int(ts[idx + 1])]) if idx + 1 < len(ts) else 1.0
        x0 = (lat - np.sqrt(1 - a_t) * eps) / np.sqrt(a_t)
        x0 = np.clip(x0, -8.0, 8.0)
        lat = np.sqrt(a_next) * x0 + np.sqrt(1 - a_next) * eps
        if verbose and (idx % 2 == 0 or idx == len(ts) - 1):
            print(f"  step {idx+1}/{len(ts)} t={int(t)} eps_std={float(eps.std()):.3f} lat_std={float(lat.std()):.3f}", flush=True)
    return lat.astype(np.float32)


def encode_image(vae_enc, img, width, height, verbose=True, tile=512, overlap=128):
    img = img.convert("RGB").resize((width, height), Image.LANCZOS)
    x = np.asarray(img).astype(np.float32) / 127.5 - 1.0
    x = np.ascontiguousarray(x.transpose(2, 0, 1)[None])
    ins = vae_enc.get_inputs()[0]
    dtype = np.float16 if "float16" in ins.type else np.float32

    def starts(length):
        if length <= tile:
            return [0]
        step = tile - overlap
        res = list(range(0, length - tile, step))
        res.append(length - tile)
        return res

    ys, xs = starts(height), starts(width)
    scale, ov = 8, overlap // 8
    lh, lw = height // scale, width // scale
    out_lat = np.zeros((1, 4, lh, lw), dtype=np.float32)
    wsum = np.zeros((1, 1, lh, lw), dtype=np.float32)
    for y0 in ys:
        for x0 in xs:
            piece = np.ascontiguousarray(x[:, :, y0:y0 + tile, x0:x0 + tile]).astype(dtype)
            out = vae_enc.run(None, {ins.name: piece})[0].astype(np.float32)
            if out.ndim == 4 and out.shape[1] != 4:
                out = out.transpose(0, 3, 1, 2)
            out = out[:, :4]
            th, tw = out.shape[2], out.shape[3]
            ly, lx = y0 // scale, x0 // scale
            th = min(th, lh - ly); tw = min(tw, lw - lx)
            out = out[:, :, :th, :tw]
            wy = np.ones(th, dtype=np.float32)
            wx = np.ones(tw, dtype=np.float32)
            if y0 > ys[0]:
                wy[:ov] = np.linspace(0, 1, ov, dtype=np.float32)
            if y0 < ys[-1]:
                wy[-ov:] = np.linspace(1, 0, ov, dtype=np.float32)
            if x0 > xs[0]:
                wx[:ov] = np.linspace(0, 1, ov, dtype=np.float32)
            if x0 < xs[-1]:
                wx[-ov:] = np.linspace(1, 0, ov, dtype=np.float32)
            w = (wy[None, None, :, None] * wx[None, None, None, :]).astype(np.float32)
            out_lat[:, :, ly:ly + th, lx:lx + tw] += out * w
            wsum[:, :, ly:ly + th, lx:lx + tw] += w
            print(f"  encoded tile y={y0} x={x0}", flush=True)
    lat = out_lat / np.maximum(wsum, 1e-6)
    return lat * 0.18215


def decode_latent(vae_dec, lat, verbose=True, tile=64, overlap=16):
    lat = (lat / 0.18215).astype(np.float32)
    _, _, lh, lw = lat.shape
    ins = vae_dec.get_inputs()[0]
    x = lat.astype(np.float16) if "float16" in ins.type else lat
    if lh <= tile and lw <= tile:
        out = vae_dec.run(None, {ins.name: x})[0].astype(np.float32)
        if out.ndim == 4 and out.shape[1] == 3:
            out = out.transpose(0, 2, 3, 1)
        return Image.fromarray(np.clip((out[0] + 1.0) * 127.5, 0, 255).astype(np.uint8))
    # 大尺寸时按潜空间分块解码，边缘用线性羽化混合，避免单次解码显存峰值过高
    def starts(length):
        if length <= tile:
            return [0]
        step = tile - overlap
        res = list(range(0, length - tile, step))
        res.append(length - tile)
        return res
    ys, xs = starts(lh), starts(lw)
    scale = 8
    out_img = np.zeros((lh * scale, lw * scale, 3), dtype=np.float32)
    wsum = np.zeros((lh * scale, lw * scale, 1), dtype=np.float32)
    for y0 in ys:
        for x0 in xs:
            piece = np.ascontiguousarray(x[:, :, y0:y0 + tile, x0:x0 + tile])
            if piece.shape[2] < tile or piece.shape[3] < tile:
                pad = np.zeros((1, 4, tile, tile), dtype=piece.dtype)
                pad[:, :, :piece.shape[2], :piece.shape[3]] = piece
                piece = pad
            out = vae_dec.run(None, {ins.name: piece})[0].astype(np.float32)
            if out.ndim == 4 and out.shape[1] == 3:
                out = out.transpose(0, 2, 3, 1)
            rgb = np.clip((out[0] + 1.0) * 127.5, 0, 255)
            ph, pw = min(tile * scale, lh * scale - y0 * scale), min(tile * scale, lw * scale - x0 * scale)
            rgb = rgb[:ph, :pw]
            # 构建二维羽化权重：位于分块内部接缝处按重叠宽度线性过渡
            wy = np.ones(ph, dtype=np.float32)
            wx = np.ones(pw, dtype=np.float32)
            ov = overlap * scale
            if y0 > ys[0]:
                wy[:ov] = np.linspace(0, 1, ov, dtype=np.float32)
            if y0 < ys[-1]:
                wy[-ov:] = np.linspace(1, 0, ov, dtype=np.float32)
            if x0 > xs[0]:
                wx[:ov] = np.linspace(0, 1, ov, dtype=np.float32)
            if x0 < xs[-1]:
                wx[-ov:] = np.linspace(1, 0, ov, dtype=np.float32)
            w = (wy[:, None] * wx[None, :])[..., None].astype(np.float32)
            sy, sx = y0 * scale, x0 * scale
            out_img[sy:sy + ph, sx:sx + pw] += rgb * w
            wsum[sy:sy + ph, sx:sx + pw] += w
            print(f"  decoded tile y={y0} x={x0}", flush=True)
    img = out_img / np.maximum(wsum, 1e-6)
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--negative", default="lowres, bad anatomy, worst quality, low quality, blurry, watermark, text, signature, extra limbs, extra fingers, missing limbs, fused fingers, deformed, disfigured")
    ap.add_argument("--steps", type=int, default=24)
    ap.add_argument("--cfg", type=float, default=7.0)
    ap.add_argument("--seed", type=int, default=1234)
    ap.add_argument("--width", type=int, default=768)
    ap.add_argument("--height", type=int, default=512)
    ap.add_argument("--init", default="")
    ap.add_argument("--strength", type=float, default=0.6)
    ap.add_argument("--out", required=True)
    ap.add_argument("--ep", default="DmlExecutionProvider")
    ap.add_argument("--vae_ep", default="CPUExecutionProvider")
    ap.add_argument("--info", action="store_true")
    args = ap.parse_args()

    t0 = time.time()
    tok = ClipTokenizer(os.path.join(MODEL, "tokenizer"))
    te = make_session(os.path.join(MODEL, "text_encoder", "model.onnx"), args.ep)
    unet = make_session(os.path.join(MODEL, "unet", "model.onnx"), args.ep)
    vae_dec = make_session(os.path.join(MODEL, "vae_decoder", "model.onnx"), args.vae_ep)
    print(f"loaded text/unet/vae {time.time()-t0:.1f}s", flush=True)
    if args.info:
        describe(te, "text_encoder"); describe(unet, "unet"); describe(vae_dec, "vae_decoder")
        te.run(None, {i.name: np.array([tok.encode("a cat")], dtype=np.int32 if "int32" in i.type else np.int64) for i in te.get_inputs() if i.name == "input_ids"})
        return

    init_latent = None
    if args.init:
        vae_enc = make_session(os.path.join(MODEL, "vae_encoder", "model.onnx"), args.ep)
        if args.info:
            describe(vae_enc, "vae_encoder")
        img = Image.open(args.init).convert("RGB")
        init_latent = encode_image(vae_enc, img, args.width, args.height)
        print(f"encoded init {init_latent.shape} in {time.time()-t0:.1f}s", flush=True)

    lat = ddim_generate(unet, te, tok, args.prompt, args.negative, args.steps, args.seed, args.width, args.height, init_latent, args.strength if args.init else 1.0, args.cfg)
    img = decode_latent(vae_dec, lat)
    out_dir = os.path.dirname(os.path.abspath(args.out))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    img.save(args.out)
    print(f"SAVED {args.out} {img.size} in {time.time()-t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
