/**
 * 播放运行时注入的样式：舞台容器、底部控制条、目录、备注、旁白按钮与加载提示。
 * 样式统一限定在 .plc-root 作用域内，避免影响编辑器与宿主页面；布局间距使用 margin / padding。
 */

export const PLAYER_STYLE_ID = 'pixi-lowcode-player-style';

export const PLAYER_STYLES = `
.plc-root {
  position: absolute;
  inset: 0;
  overflow: hidden;
  outline: none;
  background: #0b1415;
  color: #eaf2ef;
  font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}
.plc-root * { box-sizing: border-box; }
.plc-stage { position: absolute; inset: 0; }
.plc-stage canvas { display: block; outline: none; position: relative; z-index: 1; }
.plc-input-layer {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  overflow: hidden;
}
.plc-progress {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.08);
  z-index: 20;
  pointer-events: none;
}
.plc-progress-bar {
  height: 100%;
  width: 0;
  background: linear-gradient(90deg, #f4b740, #ff8a5c);
  transition: width 0.35s ease;
  border-radius: 0 2px 2px 0;
}
.plc-controls {
  position: absolute;
  left: 50%;
  bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(8, 16, 17, 0.82);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.13);
  box-shadow: 0 14px 38px rgba(0, 0, 0, 0.38);
  z-index: 40;
  transition: opacity 0.25s ease, transform 0.25s ease;
  user-select: none;
  max-width: calc(100vw - 16px);
}
.plc-root.plc-idle:not(.plc-keep-ui) .plc-controls {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
  pointer-events: none;
}
.plc-root.plc-idle:not(.plc-keep-ui) { cursor: none; }
.plc-root.plc-idle:not(.plc-keep-ui):focus-within:not(:focus) .plc-controls {
  opacity: 1;
  transform: translateX(-50%);
  pointer-events: auto;
}
.plc-root.plc-idle:not(.plc-keep-ui):focus-within:not(:focus) { cursor: default; }
.plc-btn {
  width: 36px;
  height: 36px;
  margin: 0 1px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #dce9e5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, transform 0.16s ease;
}
.plc-btn:hover { background: rgba(255, 255, 255, 0.1); color: #f4b740; }
.plc-btn:active { transform: scale(0.94); }
.plc-btn:focus-visible { outline: 2px solid #f4b740; outline-offset: 1px; }
.plc-root button:focus-visible { outline: 2px solid #f4b740; outline-offset: 2px; }
.plc-btn:disabled { opacity: 0.28; cursor: default; background: transparent; color: #dce9e5; transform: none; }
.plc-btn.plc-btn-primary { background: #f4b740; color: #14201f; }
.plc-btn.plc-btn-primary:hover { background: #ffc95e; color: #14201f; }
.plc-btn.plc-btn-active { background: rgba(244, 183, 64, 0.18); color: #f4b740; }
.plc-page-btn {
  height: 36px;
  margin: 0 2px;
  padding: 0 13px;
  border: 0;
  border-radius: 18px;
  background: transparent;
  color: #dce9e5;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}
.plc-page-btn:hover { background: rgba(255, 255, 255, 0.1); color: #f4b740; }
.plc-page-btn:focus-visible { outline: 2px solid #f4b740; outline-offset: 1px; }
.plc-divider { width: 1px; height: 18px; margin: 0 6px; background: rgba(255, 255, 255, 0.14); }
.plc-preview-exit {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 46;
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 14px 0 10px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(8, 16, 17, 0.8);
  backdrop-filter: blur(14px);
  color: #eaf2ef;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.plc-preview-exit:hover { background: rgba(244, 183, 64, 0.2); border-color: rgba(244, 183, 64, 0.55); color: #ffd37a; }
.plc-preview-exit svg { margin-right: 6px; }
.plc-narration {
  position: absolute;
  left: 20px;
  bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  z-index: 39;
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 14px 0 10px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(8, 16, 17, 0.82);
  backdrop-filter: blur(14px);
  color: #eaf2ef;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.plc-narration:hover { background: rgba(255, 255, 255, 0.12); }
.plc-narration.plc-narration-blocked { border-color: rgba(244, 183, 64, 0.7); color: #ffd37a; animation: plc-pulse 1.8s ease-in-out infinite; }
.plc-narration svg { margin-right: 7px; }
@keyframes plc-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(244, 183, 64, 0.35); }
  50% { box-shadow: 0 0 0 8px rgba(244, 183, 64, 0); }
}
.plc-notes {
  position: absolute;
  left: 20px;
  bottom: 72px;
  width: min(380px, calc(100% - 40px));
  max-height: 46%;
  overflow: auto;
  z-index: 37;
  padding: 14px 16px 16px;
  border-radius: 16px;
  background: rgba(8, 16, 17, 0.88);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.13);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
}
.plc-notes-title {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #f4b740;
}
.plc-notes-body {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: #d6e4e0;
  white-space: pre-wrap;
  word-break: break-word;
}
.plc-stage .plc-annot-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 30;
  pointer-events: none;
  touch-action: none;
}
.plc-stage .plc-annot-canvas.is-pen {
  pointer-events: auto;
  cursor: crosshair;
  touch-action: none;
}
.plc-stage .plc-annot-canvas.is-laser { pointer-events: auto; cursor: none; touch-action: none; }
.plc-stage .plc-annot-canvas.plc-hidden { display: none; }
.plc-root.plc-blank-active .plc-annot-canvas { visibility: hidden; }
.plc-root.plc-blank-active .plc-annot-toolbar { display: none; }
.plc-annot-toolbar {
  position: absolute;
  right: 18px;
  bottom: 78px;
  z-index: 45;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  max-width: calc(100% - 36px);
  padding: 5px 7px;
  border-radius: 20px;
  background: rgba(8, 16, 17, 0.9);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 14px 38px rgba(0, 0, 0, 0.38);
  user-select: none;
}
.plc-annot-toolbar.plc-hidden { display: none; }
.plc-annot-btn {
  width: 32px;
  height: 32px;
  margin: 0 2px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #dce9e5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, transform 0.16s ease;
}
.plc-annot-btn:hover { background: rgba(255, 255, 255, 0.1); color: #f4b740; }
.plc-annot-btn:active { transform: scale(0.94); }
.plc-annot-btn:disabled { opacity: 0.32; cursor: default; background: transparent; color: #dce9e5; transform: none; }
.plc-annot-btn.is-active { background: rgba(244, 183, 64, 0.2); color: #f4b740; }
.plc-annot-divider {
  width: 1px;
  height: 18px;
  margin: 0 5px;
  background: rgba(255, 255, 255, 0.14);
}
.plc-annot-color {
  width: 20px;
  height: 20px;
  margin: 0 3px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.36);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
.plc-annot-color:hover { transform: scale(1.12); }
.plc-annot-color.is-active {
  border-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(244, 183, 64, 0.42);
}
.plc-blank {
  position: absolute;
  inset: 0;
  z-index: 58;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.plc-blank.plc-hidden { display: none; }
.plc-blank-black { background: #000000; }
.plc-blank-white { background: #ffffff; }
.plc-blank-hint {
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  pointer-events: none;
  animation: plc-blank-hint-fade 3.4s ease forwards;
}
@keyframes plc-blank-hint-fade {
  0%, 62% { opacity: 1; }
  100% { opacity: 0; }
}
.plc-root.plc-blank-active .plc-controls,
.plc-root.plc-blank-active .plc-narration,
.plc-root.plc-blank-active .plc-preview-exit,
.plc-root.plc-blank-active .plc-notes {
  visibility: hidden;
  pointer-events: none;
}
.plc-blank-black .plc-blank-hint { color: rgba(255, 255, 255, 0.58); background: rgba(255, 255, 255, 0.08); }
.plc-blank-white .plc-blank-hint { color: rgba(0, 0, 0, 0.52); background: rgba(0, 0, 0, 0.06); }
.plc-presenter-hint {
  position: absolute;
  left: 50%;
  bottom: 86px;
  transform: translateX(-50%);
  z-index: 55;
  max-width: calc(100% - 32px);
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(8, 16, 17, 0.92);
  border: 1px solid rgba(244, 183, 64, 0.55);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
  color: #ffd37a;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  pointer-events: none;
}
.plc-presenter-hint.plc-hidden { display: none; }
.plc-context-overlay {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(4, 10, 11, 0.86);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.plc-ended {
  position: absolute;
  inset: 0;
  z-index: 65;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(6, 16, 17, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.plc-ended.plc-hidden { display: none; }
.plc-ended-card {
  width: min(380px, 100%);
  padding: 28px 26px 24px;
  border-radius: 18px;
  background: #122223;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  text-align: center;
  color: #eaf2ef;
}
.plc-ended-badge {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background: rgba(244, 183, 64, 0.16);
  color: #f4b740;
  display: flex;
  align-items: center;
  justify-content: center;
}
.plc-ended-title { font-size: 18px; font-weight: 700; letter-spacing: 0.02em; }
.plc-ended-desc {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.75;
  color: #b9cbc7;
}
.plc-ended-restart {
  margin-top: 18px;
  height: 38px;
  padding: 0 20px;
  border: 0;
  border-radius: 19px;
  background: #f4b740;
  color: #14201f;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.plc-ended-restart:hover { background: #ffc95e; }
.plc-ended-restart:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.plc-context-overlay.plc-hidden { display: none; }
.plc-context-card {
  width: min(460px, 100%);
  padding: 24px 26px;
  border-radius: 18px;
  background: #122223;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
  text-align: center;
}
.plc-context-title {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 700;
  color: #f1f7f5;
}
.plc-context-desc {
  margin-bottom: 18px;
  font-size: 13px;
  line-height: 1.7;
  color: #9fb8b3;
}
.plc-context-refresh {
  height: 36px;
  padding: 0 18px;
  border: 0;
  border-radius: 18px;
  background: #f4b740;
  color: #14201f;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.plc-context-refresh:hover { background: #ffc95e; }
.plc-sr-only {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
.plc-overlay {
  position: absolute;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(4, 10, 11, 0.74);
  backdrop-filter: blur(10px);
}
.plc-overlay.plc-hidden { display: none; }
.plc-dir-panel {
  width: min(880px, 100%);
  max-height: 84%;
  display: flex;
  flex-direction: column;
  padding: 22px 22px 18px;
  border-radius: 22px;
  background: #122223;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
}
.plc-dir-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.plc-dir-title { margin: 0; font-size: 18px; font-weight: 700; color: #f1f7f5; }
.plc-dir-sub { margin: 4px 0 0; font-size: 12px; color: #93a9a4; }
.plc-dir-grid {
  display: flex;
  flex-wrap: wrap;
  margin: -6px;
  overflow: auto;
  padding: 2px;
}
.plc-dir-item {
  width: calc(33.333% - 12px);
  margin: 6px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: #dce9e5;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
}
.plc-dir-item:hover { background: rgba(255, 255, 255, 0.09); border-color: rgba(244, 183, 64, 0.45); transform: translateY(-1px); }
.plc-dir-item.plc-dir-current { border-color: #f4b740; background: rgba(244, 183, 64, 0.12); }
.plc-dir-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-right: 12px;
  flex: none;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.08);
  color: #f4b740;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.plc-dir-name { font-size: 14px; font-weight: 600; line-height: 1.4; word-break: break-word; }
.plc-hidden { display: none !important; }
@media (max-width: 760px) {
  .plc-controls {
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    padding: 5px 7px;
    max-width: calc(100vw - 12px);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .plc-controls::-webkit-scrollbar { display: none; }
  .plc-btn { width: 40px; height: 40px; flex: none; }
  .plc-page-btn { height: 40px; padding: 0 10px; font-size: 12px; flex: none; }
  .plc-divider { margin: 0 3px; flex: none; }
  .plc-narration { left: 12px; bottom: calc(62px + env(safe-area-inset-bottom, 0px)); }
  .plc-notes { left: 12px; bottom: calc(108px + env(safe-area-inset-bottom, 0px)); }
  .plc-dir-item { width: calc(50% - 12px); }
  .plc-preview-exit { top: calc(10px + env(safe-area-inset-top, 0px)); right: 10px; }
  .plc-annot-toolbar { right: 10px; bottom: calc(66px + env(safe-area-inset-bottom, 0px)); max-width: calc(100% - 20px); padding: 4px 5px; }
  .plc-annot-btn { width: 36px; height: 36px; }
  .plc-annot-color { width: 24px; height: 24px; }
  .plc-presenter-hint { bottom: calc(72px + env(safe-area-inset-bottom, 0px)); }
}
@media (max-width: 480px) {
  .plc-dir-item { width: calc(100% - 12px); }
  .plc-annot-toolbar { border-radius: 16px; }
  .plc-btn { width: 42px; height: 42px; }
  .plc-page-btn { height: 42px; }
}
@media (prefers-reduced-motion: reduce) {
  .plc-root *,
  .plc-root *::before,
  .plc-root *::after {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
}
`;

/** 向文档注入一次播放器样式，已存在时跳过 */
export function injectPlayerStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(PLAYER_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = PLAYER_STYLE_ID;
  style.textContent = PLAYER_STYLES;
  document.head.appendChild(style);
}

/** 内置控制条 SVG 图标路径 */
export const PLAYER_ICONS: Record<string, string> = {
  prev: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  restart: '<path d="M20 11a8 8 0 0 0-14.5-4L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4L20 15"/><path d="M20 20v-5h-5"/>',
  fullscreen: '<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>',
  note: '<path d="M5 4h14v16H5z"/><path d="M8.5 9h7"/><path d="M8.5 13h7"/><path d="M8.5 17h4"/>',
  volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  play: '<path d="M8 5v14l11-7L8 5Z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  presenter: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/><path d="M7.5 8.5h9"/><path d="M7.5 12h5"/>',
  pen: '<path d="M4 20l4.2-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m13.8 7.8 2.4 2.4"/>',
  laser: '<path d="M4.5 19.5 10 14"/><circle cx="14.5" cy="9.5" r="4.5"/><circle cx="14.5" cy="9.5" r="1.1" fill="currentColor" stroke="none"/><path d="m18.8 5.2 1.4-1.4"/><path d="M19.5 9.5h2"/><path d="M14.5 4.5V2.5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 1 1 0 12h-3"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};

/** 生成控制条使用的内联 SVG 字符串 */
export function playerIcon(name: string, size = 18): string {
  const body = PLAYER_ICONS[name] ?? '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
