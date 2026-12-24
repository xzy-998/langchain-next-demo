import type { ThemeConfig } from './types.ts';

export interface ThemePreset {
  name: string;
  theme: ThemeConfig;
}

// 工坊与编辑器共用的主题配色预设。
export const THEME_PRESETS: ThemePreset[] = [
  {
    name: '余烬熔金',
    theme: { accent: 0xf6c56a, accentBright: 0xffe2a1, ember: 0xff7a2f, emberBright: 0xffb347, teal: 0x5fe3d4, background: 0x05070f },
  },
  {
    name: '霜狱寒光',
    theme: { accent: 0x86dcff, accentBright: 0xd6f4ff, ember: 0x3f9dff, emberBright: 0x8fd4ff, teal: 0x7ef0d0, background: 0x060b14 },
  },
  {
    name: '血月赤潮',
    theme: { accent: 0xff8a7a, accentBright: 0xffd2c4, ember: 0xe23b3b, emberBright: 0xff8a6b, teal: 0xffb36b, background: 0x0e060a },
  },
  {
    name: '幽林碧焰',
    theme: { accent: 0x9be37a, accentBright: 0xe2ffc4, ember: 0x46d68b, emberBright: 0xa8ff8f, teal: 0x7ee8ff, background: 0x06100c },
  },
  {
    name: '深渊紫电',
    theme: { accent: 0xc39bff, accentBright: 0xead9ff, ember: 0x9b5cff, emberBright: 0xd08cff, teal: 0x7bdcff, background: 0x090714 },
  },
];
