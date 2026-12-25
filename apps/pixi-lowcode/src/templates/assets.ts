/**
 * 模板内嵌素材工厂：在运行时生成 SVG 图示与 WAV 提示音的 base64 data URL，
 * 避免模板源码中堆叠大段 base64 文本，同时保证导出的离线 HTML 自带全部资源。
 */

import type { Asset } from '@/shared/types';

/** 把文本按 UTF-8 编码后转为 base64，浏览器与 Node 环境通用 */
export function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x4000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

/** 把二进制字节转为 base64，用于内嵌生成的 WAV 音频 */
function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x4000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

/** 计算字符串按 UTF-8 编码后的字节数，用于记录素材体积 */
function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export interface SvgAssetInput {
  /** 素材 ID，模板内唯一，供图片节点与页面背景引用 */
  id: string;
  /** 素材名称，显示在编辑器素材库中，建议带 .svg 后缀 */
  name: string;
  /** 完整的 SVG 文本，需带 xmlns 与 viewBox */
  svg: string;
  /** 原始宽高，未传入时从 viewBox 解析，默认 560×560 */
  width?: number;
  height?: number;
}

/** 解析 SVG 的 viewBox 宽高，失败时回退到默认尺寸 */
function parseSvgSize(svg: string): { width: number; height: number } {
  const match = svg.match(/viewBox\s*=\s*["']\s*[-+\d.]+\s+[-+\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (match) {
    const width = Number(match[1]);
    const height = Number(match[2]);
    if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) {
      return { width, height };
    }
  }
  return { width: 560, height: 560 };
}

/** 由 SVG 文本生成内嵌图片素材（data:image/svg+xml;base64,...） */
export function svgAsset(input: SvgAssetInput): Asset {
  const svg = input.svg.trim();
  const parsed = parseSvgSize(svg);
  const width = input.width && input.width > 0 ? input.width : parsed.width;
  const height = input.height && input.height > 0 ? input.height : parsed.height;
  const dataUrl = `data:image/svg+xml;base64,${utf8ToBase64(svg)}`;
  return {
    id: input.id,
    name: input.name,
    kind: 'image',
    mime: 'image/svg+xml',
    dataUrl,
    width,
    height,
    size: utf8ByteLength(svg),
  };
}

/** 内置提示音变体：不同场景用不同音色与音高区分反馈 */
export type ChimeVariant = 'chime' | 'success' | 'alert' | 'click' | 'sparkle' | 'gong';

interface ToneSpec {
  freq: number;
  start: number;
  duration: number;
  gain: number;
}

interface ChimeSpec {
  tones: ToneSpec[];
  total: number;
  decay: number;
  waveform: 'sine' | 'triangle';
}

/** 各变体的音高序列、总时长与衰减速度（采样率 11025Hz 单声道 16 位） */
const CHIME_SPECS: Record<ChimeVariant, ChimeSpec> = {
  chime: {
    total: 0.62,
    decay: 6.2,
    waveform: 'sine',
    tones: [
      { freq: 783.99, start: 0, duration: 0.56, gain: 0.5 },
      { freq: 1046.5, start: 0.12, duration: 0.5, gain: 0.34 },
    ],
  },
  success: {
    total: 0.56,
    decay: 5.4,
    waveform: 'triangle',
    tones: [
      { freq: 523.25, start: 0, duration: 0.36, gain: 0.42 },
      { freq: 659.25, start: 0.09, duration: 0.36, gain: 0.42 },
      { freq: 783.99, start: 0.18, duration: 0.38, gain: 0.5 },
    ],
  },
  alert: {
    total: 0.44,
    decay: 7.5,
    waveform: 'sine',
    tones: [
      { freq: 880, start: 0, duration: 0.17, gain: 0.48 },
      { freq: 660, start: 0.2, duration: 0.22, gain: 0.48 },
    ],
  },
  click: {
    total: 0.16,
    decay: 14,
    waveform: 'triangle',
    tones: [{ freq: 1320, start: 0, duration: 0.14, gain: 0.5 }],
  },
  sparkle: {
    total: 0.58,
    decay: 6,
    waveform: 'sine',
    tones: [
      { freq: 1046.5, start: 0, duration: 0.32, gain: 0.34 },
      { freq: 1318.5, start: 0.08, duration: 0.32, gain: 0.34 },
      { freq: 1568, start: 0.16, duration: 0.4, gain: 0.42 },
    ],
  },
  gong: {
    total: 0.72,
    decay: 3.8,
    waveform: 'sine',
    tones: [
      { freq: 261.63, start: 0, duration: 0.7, gain: 0.52 },
      { freq: 392, start: 0.01, duration: 0.66, gain: 0.26 },
      { freq: 523.25, start: 0.02, duration: 0.6, gain: 0.16 },
    ],
  },
};

/** 生成 16 位 PCM 单声道 WAV 字节数据 */
function buildWavBytes(spec: ChimeSpec, sampleRate = 11025): Uint8Array {
  const sampleCount = Math.ceil(spec.total * sampleRate);
  const dataSize = sampleCount * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeAscii = (offset: number, text: string): void => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < sampleCount; i += 1) {
    const time = i / sampleRate;
    let sample = 0;
    for (const tone of spec.tones) {
      if (time < tone.start || time > tone.start + tone.duration) continue;
      const local = time - tone.start;
      const attack = Math.min(1, local / 0.008);
      const release = Math.min(1, (tone.duration - local) / 0.03);
      const envelope = attack * release * Math.exp(-local * spec.decay);
      const phase = 2 * Math.PI * tone.freq * local;
      let wave: number;
      if (spec.waveform === 'triangle') {
        wave = (2 / Math.PI) * Math.asin(Math.sin(phase));
      } else {
        wave = Math.sin(phase) + 0.18 * Math.sin(phase * 2) + 0.06 * Math.sin(phase * 3);
      }
      sample += wave * tone.gain * envelope;
    }
    const clamped = Math.max(-0.92, Math.min(0.92, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }
  return new Uint8Array(buffer);
}

/** 按变体缓存已生成的 WAV data URL，避免重复计算 */
const chimeCache = new Map<ChimeVariant, string>();

/** 获取提示音 data URL（data:audio/wav;base64,...） */
export function chimeDataUrl(variant: ChimeVariant = 'chime'): string {
  const cached = chimeCache.get(variant);
  if (cached) return cached;
  const url = `data:audio/wav;base64,${bytesToBase64(buildWavBytes(CHIME_SPECS[variant]))}`;
  chimeCache.set(variant, url);
  return url;
}

export interface ChimeAssetInput {
  /** 素材 ID，模板内唯一，供 playAudio 动作引用 */
  id: string;
  /** 素材名称，建议带 .wav 后缀 */
  name: string;
  /** 音色变体，默认 chime（双音铃声） */
  variant?: ChimeVariant;
}

/** 生成内嵌 WAV 提示音素材，用于按钮点击、答对反馈与课堂提示 */
export function chimeAsset(input: ChimeAssetInput): Asset {
  const variant = input.variant ?? 'chime';
  const dataUrl = chimeDataUrl(variant);
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const size = Math.floor((base64.length * 3) / 4) - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);
  return {
    id: input.id,
    name: input.name,
    kind: 'audio',
    mime: 'audio/wav',
    dataUrl,
    size,
  };
}
