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
  background: color-mix(in srgb, var(--plc-text, #FFFFFF) 12%, transparent);
  z-index: 20;
  pointer-events: none;
}
.plc-progress-bar {
  height: 100%;
  width: 0;
  background-color: #f4b740;
  background-image: linear-gradient(90deg, var(--plc-chrome-accent, #f4b740), #ff8a5c);
  box-shadow: 0 0 10px rgba(244, 183, 64, 0.5);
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
  background-color: rgba(8, 16, 17, 0.84);
  background-image: linear-gradient(180deg, rgba(30, 50, 52, 0.92), rgba(8, 16, 17, 0.88));
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 16px 40px rgba(0, 0, 0, 0.42);
  z-index: 40;
  transition: opacity 0.25s ease, transform 0.25s ease;
  user-select: none;
  max-width: calc(100vw - 16px);
}
.plc-controls.is-collapsed {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateX(-50%) translateY(14px) scale(0.96);
}
/* 角落切换小按钮：44px 点击热区、内部 24px 淡色圆点，默认低调显示 */
.plc-controls-toggle {
  position: absolute;
  right: calc(4px + env(safe-area-inset-right, 0px));
  bottom: calc(4px + env(safe-area-inset-bottom, 0px));
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background-color: rgba(8, 16, 17, 0.3);
  background-clip: content-box;
  color: rgba(234, 242, 239, 0.58);
  cursor: pointer;
  z-index: 41;
  transition: opacity 0.22s ease, color 0.22s ease, background-color 0.22s ease, transform 0.22s ease;
}
.plc-controls-toggle:hover {
  background-color: rgba(8, 16, 17, 0.56);
  color: var(--plc-chrome-accent, #f4b740);
}
.plc-controls-toggle.is-open {
  background-color: rgba(8, 16, 17, 0.56);
  color: var(--plc-chrome-accent, #f4b740);
}
.plc-controls-toggle:active { transform: scale(0.92); }
.plc-controls-toggle:focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: -4px; }
.plc-root.plc-idle:not(.plc-keep-ui) .plc-controls-toggle {
  opacity: 0;
  pointer-events: none;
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
  width: 44px;
  height: 44px;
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
.plc-btn:hover { background: rgba(255, 255, 255, 0.12); color: var(--plc-chrome-accent, #f4b740); transform: translateY(-1px); }
.plc-btn:active { transform: scale(0.94); }
.plc-btn:focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: 1px; }
.plc-root button:focus-visible,
.plc-root :is(a[href], input, select, textarea, [tabindex]):focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: 2px; }
.plc-btn:disabled { opacity: 0.28; cursor: default; background: transparent; color: #dce9e5; transform: none; }
.plc-btn.plc-btn-primary {
  background-color: #f4b740;
  background-color: var(--plc-chrome-accent, #f4b740);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.38), transparent 55%);
  color: #14201f;
  color: var(--plc-chrome-on-accent, #14201f);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 4px 12px rgba(0, 0, 0, 0.28);
}
.plc-btn.plc-btn-primary:hover {
  background-color: #ffc95e;
  background-color: var(--plc-chrome-accent, #ffc95e);
  color: #14201f;
  color: var(--plc-chrome-on-accent, #14201f);
  filter: brightness(1.06);
}
.plc-btn.plc-btn-active { background: rgba(244, 183, 64, 0.18); background: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 22%, transparent); color: #f4b740; color: var(--plc-chrome-accent, #f4b740); }
.plc-page-btn {
  height: 44px;
  margin: 0 2px;
  padding: 0 14px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #f1f7f5;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}
.plc-page-btn:hover { background: rgba(255, 255, 255, 0.12); border-color: rgba(255, 255, 255, 0.22); color: var(--plc-chrome-accent, #f4b740); }
.plc-page-btn:focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: 1px; }
.plc-divider { width: 1px; height: 22px; margin: 0 6px; background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.24), transparent); }
.plc-preview-exit {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 46;
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 14px 0 10px;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background-color: rgba(8, 16, 17, 0.82);
  background-image: linear-gradient(180deg, rgba(30, 50, 52, 0.9), rgba(8, 16, 17, 0.86));
  backdrop-filter: blur(14px);
  color: #eaf2ef;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.plc-preview-exit:hover { background-color: rgba(244, 183, 64, 0.2); border-color: rgba(244, 183, 64, 0.55); color: var(--plc-chrome-accent, #ffd37a); }
.plc-preview-exit svg { margin-right: 6px; }
.plc-narration {
  position: absolute;
  left: 20px;
  bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  z-index: 39;
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 14px 0 10px;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background-color: rgba(8, 16, 17, 0.82);
  background-image: linear-gradient(180deg, rgba(30, 50, 52, 0.9), rgba(8, 16, 17, 0.86));
  backdrop-filter: blur(14px);
  color: #eaf2ef;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.plc-narration:hover { background-color: rgba(255, 255, 255, 0.12); color: var(--plc-chrome-accent, #eaf2ef); }
.plc-narration.plc-narration-blocked { border-color: rgba(244, 183, 64, 0.7); border-color: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 70%, transparent); color: #ffd37a; color: var(--plc-chrome-accent, #ffd37a); animation: plc-pulse 1.8s ease-in-out infinite; }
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
  background-color: rgba(8, 16, 17, 0.88);
  background-image: linear-gradient(180deg, rgba(30, 50, 52, 0.9), rgba(8, 16, 17, 0.88));
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 16px 40px rgba(0, 0, 0, 0.35);
}
.plc-notes-title {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--plc-chrome-accent, #f4b740);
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
  background-color: rgba(8, 16, 17, 0.9);
  background-image: linear-gradient(180deg, rgba(30, 50, 52, 0.92), rgba(8, 16, 17, 0.9));
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 16px 40px rgba(0, 0, 0, 0.42);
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
.plc-annot-btn:hover { background: rgba(255, 255, 255, 0.1); color: var(--plc-chrome-accent, #f4b740); }
.plc-annot-btn:active { transform: scale(0.94); }
.plc-annot-btn:disabled { opacity: 0.32; cursor: default; background: transparent; color: #dce9e5; transform: none; }
.plc-annot-btn.is-active { background: rgba(244, 183, 64, 0.2); background: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 22%, transparent); color: #f4b740; color: var(--plc-chrome-accent, #f4b740); }
.plc-annot-divider {
  width: 1px;
  height: 18px;
  margin: 0 5px;
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.22), transparent);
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
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 45%, transparent);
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
/* 「找一找」探索进度徽标：仅当前页存在找目标热点时显示，pointer-events 关闭避免遮挡舞台操作 */
.plc-find-chip {
  position: absolute;
  top: 14px;
  right: 16px;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(10, 22, 22, 0.86);
  border: 1px solid rgba(244, 183, 64, 0.55);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.32);
  color: #fff6e0;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.02em;
  pointer-events: none;
}
.plc-find-chip b { margin: 0 2px 0 4px; color: #ffd37a; font-size: 16px; font-weight: 800; }
.plc-find-chip .plc-find-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-right: 6px;
  border-radius: 50%;
  background: rgba(244, 183, 64, 0.2);
  color: #ffd37a;
  font-size: 12px;
  line-height: 1;
}
.plc-find-chip.plc-find-complete {
  background: rgba(14, 66, 50, 0.92);
  border-color: rgba(95, 211, 196, 0.85);
  color: #e9fff8;
}
.plc-find-chip.plc-find-complete b { color: #8ff2dd; }
.plc-find-chip.plc-find-complete .plc-find-dot { background: rgba(95, 211, 196, 0.24); color: #8ff2dd; }
.plc-find-chip.plc-find-pop { animation: plc-find-pop 240ms ease-out; }
@keyframes plc-find-pop {
  0% { transform: scale(1); }
  40% { transform: scale(1.14); }
  100% { transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .plc-find-chip.plc-find-pop { animation: none; }
}
.plc-root.plc-blank-active .plc-find-chip,
.plc-root.plc-results-open .plc-find-chip { display: none; }
/* 词卡填空：空位上方预留词卡条，容器不拦截事件，词卡按钮可点选/键盘聚焦 */
.plc-word-bank {
  position: absolute;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-content: center;
  overflow-y: auto;
  pointer-events: none;
  z-index: 2;
  scrollbar-width: none;
}
.plc-word-bank::-webkit-scrollbar { display: none; }
.plc-word-chip {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0 8px 6px 0;
  padding: 0 12px;
  border: 1.5px solid #6f8f88;
  background: #ffffff;
  color: #16211f;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  pointer-events: auto;
  box-shadow: 0 1px 0 rgba(22, 33, 31, 0.1), 0 2px 8px rgba(22, 33, 31, 0.16);
  transition: transform 0.12s ease, background 0.12s ease, opacity 0.12s ease, border-color 0.12s ease;
}
.plc-word-chip:hover:not(:disabled) { background: #f1f8f6; border-color: #1d5c54; transform: translateY(-1px); }
.plc-word-chip:active:not(:disabled) { transform: translateY(1px) scale(0.97); }
.plc-word-chip:focus-visible { outline: 2px solid #2457f5; outline-offset: 2px; }
.plc-word-chip.is-used,
.plc-word-chip:disabled { opacity: 0.34; cursor: default; box-shadow: none; background: #eef3f2; border-style: dashed; }
.plc-word-chip.is-active { background: #eaf2ef; border-color: #1d5c54; }
@media (prefers-reduced-motion: reduce) {
  .plc-word-chip { transition: none; }
  .plc-word-chip:hover:not(:disabled) { transform: none; }
}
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
  background-color: #122223;
  background-image: linear-gradient(180deg, rgba(32, 56, 58, 0.92), rgba(12, 27, 29, 0.96));
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 24px 60px rgba(0, 0, 0, 0.45);
  text-align: center;
  color: #eaf2ef;
}
.plc-ended-badge {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background: rgba(244, 183, 64, 0.16);
  background: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 18%, transparent);
  color: #f4b740;
  color: var(--plc-chrome-accent, #f4b740);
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
  background-color: #f4b740;
  background-color: var(--plc-chrome-accent, #f4b740);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.32), transparent 55%);
  color: #14201f;
  color: var(--plc-chrome-on-accent, #14201f);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.plc-ended-restart:hover { filter: brightness(1.06); }
.plc-ended-restart:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.plc-context-overlay.plc-hidden { display: none; }
.plc-context-card {
  width: min(460px, 100%);
  padding: 24px 26px;
  border-radius: 18px;
  background-color: #122223;
  background-image: linear-gradient(180deg, rgba(32, 56, 58, 0.92), rgba(12, 27, 29, 0.96));
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 30px 80px rgba(0, 0, 0, 0.5);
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
  background-color: #f4b740;
  background-color: var(--plc-chrome-accent, #f4b740);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.32), transparent 55%);
  color: #14201f;
  color: var(--plc-chrome-on-accent, #14201f);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.plc-context-refresh:hover { filter: brightness(1.06); }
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
  background-color: #122223;
  background-image: linear-gradient(180deg, rgba(30, 54, 56, 0.94), rgba(12, 27, 29, 0.98));
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 30px 80px rgba(0, 0, 0, 0.5);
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
.plc-dir-item:hover { background: rgba(255, 255, 255, 0.09); border-color: rgba(244, 183, 64, 0.45); border-color: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 48%, transparent); transform: translateY(-1px); }
.plc-dir-item.plc-dir-current { border-color: #f4b740; border-color: var(--plc-chrome-accent, #f4b740); background: rgba(244, 183, 64, 0.12); background: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 14%, transparent); }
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
  color: var(--plc-chrome-accent, #f4b740);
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
  .plc-controls-toggle.is-open { bottom: calc(72px + env(safe-area-inset-bottom, 0px)); }
  .plc-btn { width: 44px; height: 44px; flex: none; }
  .plc-page-btn { height: 44px; padding: 0 10px; font-size: 12px; flex: none; }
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
  .plc-btn { width: 44px; height: 44px; }
  .plc-page-btn { height: 44px; }
}
/* ---------------- 游戏化 HUD ---------------- */
.plc-hud {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: calc(16px + env(safe-area-inset-left, 0px));
  z-index: 30;
  display: flex;
  align-items: center;
  pointer-events: none;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  color: var(--plc-text, #16211F);
  transform-origin: top left;
  transform: scale(calc(var(--plc-hud-scale, 1) * var(--plc-hud-user-scale, 1)));
}
.plc-hud-top-center { left: 50%; transform-origin: top center; transform: translateX(-50%) scale(calc(var(--plc-hud-scale, 1) * var(--plc-hud-user-scale, 1))); }
.plc-hud-top-right { left: auto; right: calc(16px + env(safe-area-inset-right, 0px)); transform-origin: top right; }
.plc-hud-xp {
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid rgba(22, 33, 31, 0.1);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 12%, transparent);
  background: var(--plc-surface, #FFFFFF);
  box-shadow: 0 10px 28px rgba(4, 16, 15, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.45);
}
.plc-hud[data-hud-style="card"] .plc-hud-xp { border-radius: var(--plc-hud-radius, 14px); }
.plc-hud[data-hud-style="minimal"] .plc-hud-xp { box-shadow: none; background: transparent; border-color: transparent; padding: 0 8px; }
.plc-hud-level {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 40px;
  padding: 0 10px;
  margin-right: 12px;
  border-radius: 999px;
  background-color: var(--plc-accent, #1D5C54);
  background-image: linear-gradient(160deg, rgba(255, 255, 255, 0.22), transparent 55%), linear-gradient(160deg, var(--plc-accent, #1D5C54), color-mix(in srgb, var(--plc-accent, #1D5C54) 78%, #000));
  color: var(--plc-on-accent, #FFFFFF);
  font-size: 20px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 0 0 2px color-mix(in srgb, var(--plc-accent2, #F4B740) 55%, transparent), 0 4px 12px rgba(4, 16, 15, 0.2);
}
.plc-hud-level.plc-hud-pop { animation: plc-hud-pop 240ms ease-out; }
@keyframes plc-hud-pop {
  0% { transform: scale(1); }
  45% { transform: scale(1.16); }
  100% { transform: scale(1); }
}
.plc-hud-levelup .plc-hud-bar { animation: plc-hud-bar-flash 280ms ease-out; }
@keyframes plc-hud-bar-flash {
  0% { box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12), 0 0 0 0 rgba(244, 183, 64, 0.55); filter: brightness(1); }
  45% { box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12), 0 0 0 5px rgba(244, 183, 64, 0.28); filter: brightness(1.18); }
  100% { box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12), 0 0 0 9px rgba(244, 183, 64, 0); filter: brightness(1); }
}
.plc-hud-bar {
  position: relative;
  width: clamp(140px, 22vw, 300px);
  height: 18px;
  margin-right: 12px;
  border-radius: 999px;
  background-color: rgba(22, 33, 31, 0.12);
  background-color: color-mix(in srgb, var(--plc-text, #16211F) 14%, transparent);
  background-image: repeating-linear-gradient(90deg, transparent 0, transparent calc(25% - 1px), color-mix(in srgb, var(--plc-text, #16211F) 16%, transparent) calc(25% - 1px), color-mix(in srgb, var(--plc-text, #16211F) 16%, transparent) 25%);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}
.plc-hud-bar-fill {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background-color: var(--plc-accent, #1D5C54);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.24), transparent 55%), linear-gradient(90deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.38);
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform 320ms cubic-bezier(0.22, 0.8, 0.26, 1);
}
.plc-hud-xp-num { font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
.plc-hud-combo,
.plc-hud-score {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
  padding: 8px 16px;
  border-radius: 999px;
  background-color: var(--plc-accent2, #F4B740);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.28), transparent 55%);
  color: #1B1B1B;
  font-size: 20px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 6px 18px rgba(4, 16, 15, 0.16);
  white-space: nowrap;
}
.plc-hud-combo[data-tier="2"] {
  background-color: #FF9F45;
  background-image: linear-gradient(135deg, var(--plc-accent2, #F4B740), #FF8A3D);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 6px 22px rgba(255, 138, 61, 0.36);
}
.plc-hud-combo[data-tier="3"] {
  background-color: #FF7A45;
  background-image: linear-gradient(135deg, #FFB347, #FF6A3D);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 6px 24px rgba(255, 106, 61, 0.48);
}
.plc-hud-combo-flame {
  border: 1px solid rgba(255, 255, 255, 0.35);
  background-color: #FF8A3D;
  background-image: linear-gradient(135deg, var(--plc-accent2, #F4B740) 0%, #FF8A3C 48%, #FF5F3D 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 6px 22px rgba(255, 106, 61, 0.4);
  animation: plc-flame-glow 1.5s ease-in-out infinite alternate;
}
@keyframes plc-flame-glow {
  from { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 6px 18px rgba(255, 106, 61, 0.34); }
  to { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 8px 28px rgba(255, 106, 61, 0.6); }
}
.plc-hud-combo.plc-hud-bump,
.plc-hud-score.plc-hud-bump { animation: plc-hud-bump 220ms cubic-bezier(0.22, 1.3, 0.36, 1); }
@keyframes plc-hud-bump {
  0% { transform: scale(1); }
  45% { transform: scale(1.13); }
  100% { transform: scale(1); }
}
.plc-hud-score { background-color: var(--plc-surface, #FFFFFF); background-image: none; color: var(--plc-text, #16211F); }
.plc-hud-score::before {
  content: "";
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 8px;
  border-radius: 50%;
  background: var(--plc-accent, #1D5C54);
  background-image: linear-gradient(160deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740));
  flex: none;
}
.plc-hud-path {
  display: flex;
  align-items: center;
  margin-left: 10px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid rgba(22, 33, 31, 0.1);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 12%, transparent);
  background: var(--plc-surface, #FFFFFF);
  box-shadow: 0 6px 18px rgba(4, 16, 15, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.45);
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}
.plc-hud-dot {
  position: relative;
  width: 14px;
  height: 14px;
  margin-right: 20px;
  border-radius: 50%;
  background: rgba(22, 33, 31, 0.18);
  background: color-mix(in srgb, var(--plc-text, #16211F) 22%, transparent);
  transition: background 0.2s ease, box-shadow 0.2s ease;
}
.plc-hud-dot:last-child { margin-right: 0; }
.plc-hud-dot + .plc-hud-dot::before {
  content: "";
  position: absolute;
  right: 14px;
  top: 50%;
  width: 20px;
  height: 3px;
  margin-top: -1.5px;
  border-radius: 2px;
  background: rgba(22, 33, 31, 0.14);
  background: color-mix(in srgb, var(--plc-text, #16211F) 16%, transparent);
}
.plc-hud-dot.plc-done { background: var(--plc-accent, #1D5C54); }
.plc-hud-dot.plc-done + .plc-hud-dot::before { background: var(--plc-accent, #1D5C54); }
.plc-hud-dot.plc-done::after {
  content: "";
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 7px;
  border: solid var(--plc-on-accent, #FFFFFF);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.plc-hud-dot.plc-current {
  background: var(--plc-accent2, #F4B740);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--plc-accent2, #F4B740) 55%, transparent);
  animation: plc-dot-pulse 1.6s ease-in-out infinite;
}
@keyframes plc-dot-pulse {
  0%, 100% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--plc-accent2, #F4B740) 55%, transparent); }
  50% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--plc-accent2, #F4B740) 0%, transparent); }
}
.plc-hud-dot-label {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 8px);
  transform: translateX(-50%);
  padding: 3px 8px;
  border-radius: 8px;
  border: 1px solid rgba(22, 33, 31, 0.1);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 12%, transparent);
  background: var(--plc-surface, #FFFFFF);
  color: var(--plc-text, #16211F);
  font-size: 14px;
  box-shadow: 0 4px 12px rgba(4, 16, 15, 0.14);
  white-space: nowrap;
}
.plc-hud-toast {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  padding: 9px 16px 9px 14px;
  border-radius: 12px;
  border-left: 4px solid #F4B740;
  background-color: rgba(14, 27, 28, 0.92);
  background-image: linear-gradient(180deg, rgba(32, 54, 56, 0.94), rgba(12, 24, 25, 0.94));
  color: #FFFFFF;
  font-size: 18px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 10px 26px rgba(4, 16, 15, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}
.plc-hud-toast[data-kind="combo"] { border-left-color: #F4B740; }
.plc-hud-toast[data-kind="levelUp"] { border-left-color: #5FD3C4; }
.plc-hud-toast[data-kind="badge"] { border-left-color: #C4A7FF; }
.plc-hud-toast[data-kind="path"] { border-left-color: #7CF0C4; }
.plc-hud-toast:not(.plc-hidden) { animation: plc-toast-in 220ms cubic-bezier(0.22, 1.25, 0.36, 1) both; }
@keyframes plc-toast-in {
  from { opacity: 0; translate: 0 -8px; scale: 0.94; }
  to { opacity: 1; translate: 0 0; scale: 1; }
}
.plc-hud-top-right .plc-hud-toast { left: auto; right: 0; }
.plc-hud-top-center .plc-hud-toast { left: 50%; transform: translateX(-50%); }
.plc-hud-settings {
  display: flex;
  align-items: center;
  height: 56px;
  margin-left: 10px;
  padding: 0 6px;
  border-radius: 999px;
  border: 1px solid rgba(22, 33, 31, 0.1);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 12%, transparent);
  background: var(--plc-surface, #FFFFFF);
  box-shadow: 0 10px 28px rgba(4, 16, 15, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.45);
}
.plc-hud[data-hud-style="card"] .plc-hud-settings { border-radius: var(--plc-hud-radius, 14px); }
.plc-hud-btn {
  pointer-events: auto;
  min-width: 44px;
  height: 44px;
  padding: 0 12px;
  margin: 0 2px;
  border-radius: 999px;
  border: 0;
  background: transparent;
  color: var(--plc-text, #16211F);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.16s ease, filter 0.16s ease;
}
.plc-hud-btn:hover { background: rgba(22, 33, 31, 0.08); background: color-mix(in srgb, var(--plc-text, #16211F) 9%, transparent); }
.plc-hud-btn:active { transform: scale(0.95); }
.plc-hud-btn.plc-btn-active { background: var(--plc-accent, #1D5C54); color: var(--plc-on-accent, #FFFFFF); }
.plc-hud-btn.plc-hud-results {
  background-color: var(--plc-accent, #1D5C54);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.24), transparent 55%);
  color: var(--plc-on-accent, #FFFFFF);
  font-weight: 700;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 12px rgba(4, 16, 15, 0.16);
}
.plc-hud-btn.plc-hud-results:hover { filter: brightness(1.08); background-color: var(--plc-accent, #1D5C54); }
/* HUD 音量滑块：触控高度 44px，轨道 6px 用主题强调色着色已选区间，把手 24px 带外环光晕 */
.plc-hud-vol {
  pointer-events: auto;
  -webkit-appearance: none;
  appearance: none;
  width: 96px;
  height: 44px;
  margin: 0 2px 0 6px;
  padding: 0;
  background: transparent;
  cursor: pointer;
  accent-color: var(--plc-accent, #1D5C54);
}
.plc-hud-vol::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(22, 33, 31, 0.2);
  background: linear-gradient(90deg, var(--plc-accent, #1D5C54) 0 var(--plc-vol, 60%), color-mix(in srgb, var(--plc-text, #16211F) 22%, var(--plc-surface, #FFFFFF)) var(--plc-vol, 60%) 100%);
}
.plc-hud-vol::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  margin-top: -9px;
  border-radius: 50%;
  border: 2px solid var(--plc-surface, #FFFFFF);
  background: var(--plc-accent, #1D5C54);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--plc-accent, #1D5C54) 22%, transparent), 0 3px 8px rgba(4, 16, 15, 0.28);
}
.plc-hud-vol::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(22, 33, 31, 0.2);
  background: color-mix(in srgb, var(--plc-text, #16211F) 22%, transparent);
}
.plc-hud-vol::-moz-range-progress {
  height: 6px;
  border-radius: 999px;
  background: var(--plc-accent, #1D5C54);
}
.plc-hud-vol::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid var(--plc-surface, #FFFFFF);
  background: var(--plc-accent, #1D5C54);
}
.plc-hud-vol:focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: 2px; border-radius: 999px; }
/* 右下角音量坞：位于控制条「更多」圆钮左侧，收起时只保留一枚低透明小喇叭图标，悬浮 / 聚焦时向左展开音量滑块 */
.plc-sound-dock {
  position: absolute;
  right: calc(52px + env(safe-area-inset-right, 0px));
  bottom: calc(4px + env(safe-area-inset-bottom, 0px));
  z-index: 31;
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  pointer-events: none;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}
.plc-sound-btn {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 50%;
  background-color: rgba(8, 16, 17, 0.3);
  color: rgba(234, 242, 239, 0.58);
  cursor: pointer;
  transition: color 0.22s ease, background-color 0.22s ease, transform 0.16s ease;
}
.plc-sound-btn:hover,
.plc-sound-dock:hover .plc-sound-btn,
.plc-sound-btn:focus-visible,
.plc-sound-dock:has(:focus-visible) .plc-sound-btn {
  background-color: rgba(8, 16, 17, 0.56);
  color: var(--plc-chrome-accent, #f4b740);
}
.plc-sound-btn:active { transform: scale(0.92); }
.plc-sound-btn:focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: 2px; }
.plc-sound-btn.is-muted { color: var(--plc-chrome-accent, #f4b740); }
.plc-sound-icon { display: inline-flex; align-items: center; justify-content: center; }
.plc-sound-icon svg { display: block; }
.plc-sound-dock .plc-hud-vol {
  width: 0;
  margin: 0;
  padding: 0;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: width 0.2s ease, margin 0.2s ease, opacity 0.16s ease;
}
.plc-sound-dock:hover .plc-hud-vol,
.plc-sound-dock:has(:focus-visible) .plc-hud-vol {
  width: 88px;
  margin-right: 4px;
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}
/* 无悬浮能力的触屏设备：直接显示滑块，保证音量可调 */
@media (hover: none) {
  .plc-sound-dock .plc-hud-vol { width: 84px; margin-right: 4px; opacity: 1; visibility: visible; pointer-events: auto; }
}
.plc-hud-goal {
  position: absolute;
  top: calc(100% + 14px);
  left: 0;
  width: min(420px, 80vw);
  padding: 22px 22px 18px;
  border-radius: 20px;
  border: 1px solid rgba(22, 33, 31, 0.1);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 12%, transparent);
  background-color: var(--plc-surface, #FFFFFF);
  background-image: linear-gradient(180deg, color-mix(in srgb, var(--plc-accent, #1D5C54) 8%, transparent), transparent 42%);
  color: var(--plc-text, #16211F);
  box-shadow: 0 20px 50px rgba(4, 16, 15, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.4);
  overflow: hidden;
  pointer-events: auto;
}
.plc-hud-top-center .plc-hud-goal { left: 50%; transform: translateX(-50%); }
.plc-hud-top-right .plc-hud-goal { left: auto; right: 0; }
.plc-hud-goal::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 5px;
  background: linear-gradient(90deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740));
}
.plc-hud-goal:not(.plc-hidden) { animation: plc-goal-in 240ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes plc-goal-in {
  from { opacity: 0; translate: 0 -8px; scale: 0.97; }
  to { opacity: 1; translate: 0 0; scale: 1; }
}
.plc-hud-goal-title {
  position: relative;
  margin-bottom: 10px;
  padding-left: 14px;
  font-size: 20px;
  font-weight: 800;
}
.plc-hud-goal-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.22em;
  width: 4px;
  height: 0.95em;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740));
}
.plc-hud-goal-list { margin: 0 0 12px; padding: 0; list-style: none; counter-reset: plcgoal; font-size: 16px; line-height: 1.6; }
.plc-hud-goal-list li { position: relative; padding-left: 30px; margin-bottom: 5px; counter-increment: plcgoal; }
.plc-hud-goal-list li::before {
  content: counter(plcgoal);
  position: absolute;
  left: 0;
  top: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(22, 33, 31, 0.08);
  background: color-mix(in srgb, var(--plc-accent, #1D5C54) 14%, transparent);
  color: var(--plc-accent, #1D5C54);
  font-size: 12px;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}
.plc-hud-goal-meta {
  display: inline-block;
  margin-bottom: 14px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(22, 33, 31, 0.06);
  background: color-mix(in srgb, var(--plc-text, #16211F) 8%, transparent);
  font-size: 14px;
  opacity: 0.86;
}
.plc-hud-goal-start {
  display: block;
  width: 100%;
  height: 44px;
  padding: 0 22px;
  border-radius: 12px;
  border: none;
  background-color: var(--plc-accent, #1D5C54);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.24), transparent 55%);
  color: var(--plc-on-accent, #FFFFFF);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 6px 16px color-mix(in srgb, var(--plc-accent, #1D5C54) 35%, transparent);
  transition: filter 0.16s ease, transform 0.16s ease;
}
.plc-hud-goal-start:hover { filter: brightness(1.07); }
.plc-hud-goal-start:active { transform: scale(0.985); }
.plc-root.plc-blank-active .plc-hud { display: none !important; }
/* 全屏边缘光脉冲层：位于画布之上、HUD 之下，只动画 opacity */
.plc-feedback-edge {
  position: absolute;
  inset: 0;
  z-index: 28;
  pointer-events: none;
  opacity: 0;
  border-radius: 0;
}
.plc-feedback-edge.plc-edge-wrong {
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 50%, rgba(224, 82, 82, 0.5) 100%);
  animation: plc-edge-pulse 420ms ease-out;
}
.plc-feedback-edge.plc-edge-hit {
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 52%, rgba(244, 183, 64, 0.4) 100%);
  animation: plc-edge-pulse 380ms ease-out;
}
@keyframes plc-edge-pulse {
  0% { opacity: 0; }
  18% { opacity: 1; }
  100% { opacity: 0; }
}
.plc-root[data-motion="calm"] .plc-hud-bar-fill,
.plc-root[data-motion="off"] .plc-hud-bar-fill,
.plc-root[data-motion="calm"] .plc-hud-goal-start,
.plc-root[data-motion="off"] .plc-hud-goal-start { transition: none; }
.plc-root:is([data-motion="calm"], [data-motion="off"]) :is(.plc-hud-combo-flame, .plc-hud-dot.plc-current, .plc-hud-bump, .plc-hud-level.plc-hud-pop, .plc-hud-levelup .plc-hud-bar, .plc-hud-goal, .plc-hud-toast, .plc-feedback-edge) { animation: none; }
/* ---------------- 结算四幕 ---------------- */
.plc-results {
  position: absolute;
  inset: 0;
  z-index: 68;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}
.plc-results-scrim { position: absolute; inset: 0; z-index: 68; background: rgba(4, 10, 11, 0.82); }
/* 结算彩纸层（DOM）：高于面板，仅 transform / opacity 合成动画，不拦截点击 */
.plc-results-confetti { position: absolute; inset: 0; z-index: 71; overflow: hidden; pointer-events: none; }
.plc-confetti {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 9px;
  height: 14px;
  border-radius: 2px;
  background: var(--c, #F4B740);
  opacity: 0;
  will-change: transform, opacity;
  animation: plc-confetti-fly var(--dur, 1s) cubic-bezier(0.15, 0.75, 0.3, 1) var(--delay, 0ms) both;
}
@keyframes plc-confetti-fly {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.4) rotate(0deg); }
  12% { opacity: 1; }
  70% { opacity: 1; transform: translate(calc(-50% + var(--cx, 0px)), calc(-50% + var(--cy, 0px))) rotate(calc(var(--rot, 360deg) * 0.8)); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--cx, 0px) + var(--dx, 0px)), calc(-50% + var(--cy, 0px) + 260px)) rotate(var(--rot, 360deg)); }
}
.plc-results-panel {
  position: relative;
  z-index: 70;
  width: min(760px, 94%);
  max-height: 92%;
  overflow: auto;
  padding: 34px 38px 30px;
  border-radius: 24px;
  background-color: #FFFFFF;
  background-color: var(--plc-surface, #FFFFFF);
  background-image: linear-gradient(90deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740));
  background-size: 100% 6px;
  background-repeat: no-repeat;
  background-position: top left;
  color: #16211F;
  color: var(--plc-text, #16211F);
  box-sizing: border-box;
  box-shadow: 0 26px 76px rgba(0, 0, 0, 0.46);
  outline: none;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}
.plc-results:not(.plc-hidden) .plc-results-panel { animation: plc-results-panel-in 260ms cubic-bezier(0.22, 1.15, 0.36, 1) both; }
@keyframes plc-results-panel-in {
  from { opacity: 0; transform: translateY(18px) scale(0.965); }
  to { opacity: 1; transform: none; }
}
.plc-results-act { display: none; }
.plc-results-act.plc-results-act-active { display: block; animation: plc-results-in 240ms ease-out; }
@keyframes plc-results-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
.plc-results-title {
  display: flex;
  align-items: center;
  margin: 0 0 20px;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 0.01em;
}
.plc-results-title::before {
  content: "";
  width: 6px;
  height: 28px;
  margin-right: 12px;
  border-radius: 3px;
  background: linear-gradient(180deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740));
  flex: none;
}
.plc-results-stats { display: flex; flex-wrap: wrap; margin: -6px; }
.plc-results-stat {
  flex: 1 1 112px;
  min-width: 0;
  margin: 6px;
  padding: 16px 12px;
  border-radius: 16px;
  border: 1px solid rgba(22, 33, 31, 0.07);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 9%, transparent);
  background: #F2F6F4;
  background: color-mix(in srgb, var(--plc-text, #16211F) 6%, var(--plc-surface, #FFFFFF));
  display: flex;
  flex-direction: column;
  align-items: center;
}
.plc-results-stat:first-child {
  background: color-mix(in srgb, var(--plc-accent, #1D5C54) 10%, var(--plc-surface, #FFFFFF));
  border-color: color-mix(in srgb, var(--plc-accent, #1D5C54) 28%, transparent);
}
.plc-stat-num { font-size: 32px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--plc-accent, #1D5C54); }
.plc-stat-label { margin-top: 6px; font-size: 15px; opacity: 0.72; }
.plc-results-wrong { margin-top: 22px; }
.plc-results-wrong-title { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
.plc-results-wrong-list { margin: 0; padding: 0; list-style: none; }
.plc-results-wrong-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(22, 33, 31, 0.06);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 8%, transparent);
  background: #F7FAF9;
  background: color-mix(in srgb, var(--plc-text, #16211F) 4%, var(--plc-surface, #FFFFFF));
  font-size: 16px;
}
.plc-wrong-title { font-weight: 600; }
.plc-results-wrong-item:nth-child(n + 6) { display: none; }
.plc-results-wrong.plc-results-wrong-expanded .plc-results-wrong-item:nth-child(n + 6) { display: flex; }
.plc-wrong-answer { font-size: 14px; opacity: 0.75; margin-top: 4px; }
.plc-wrong-cause { display: inline-block; margin-top: 4px; padding: 2px 8px; border-radius: 999px; background: rgba(180, 67, 47, 0.1); color: #a53222; font-size: 12px; font-weight: 700; }
.plc-wrong-explanation { font-size: 13px; opacity: 0.7; margin-top: 4px; line-height: 1.5; }
/* 错题项可点击回跳原题 */
.plc-results-wrong-jumpable { padding: 0; }
.plc-wrong-jump {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.plc-wrong-jump:hover { background: rgba(29, 92, 84, 0.08); }
.plc-wrong-jump:focus-visible { outline: 3px solid #f4b740; outline-offset: 2px; }
.plc-wrong-jump-hint { margin-top: 4px; font-size: 12px; font-weight: 700; color: #1d5c54; }
.plc-results-more {
  margin-top: 6px;
  min-height: 44px;
  min-width: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(22, 33, 31, 0.16);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 18%, transparent);
  background: transparent;
  color: inherit;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.plc-results-more:hover { border-color: var(--plc-accent, #1D5C54); background: color-mix(in srgb, var(--plc-accent, #1D5C54) 8%, transparent); }
.plc-results-stars {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 4px 0 2px;
  padding: 14px 0 6px;
  border-radius: 24px;
  background: radial-gradient(closest-side, rgba(244, 183, 64, 0.16), transparent 72%);
  background: radial-gradient(closest-side, color-mix(in srgb, #F4B740 18%, transparent), transparent 72%);
}
.plc-results-star {
  position: relative;
  display: inline-block;
  margin: 0 12px;
  font-size: 84px;
  line-height: 1;
  color: rgba(22, 33, 31, 0.14);
  color: color-mix(in srgb, var(--plc-text, #16211F) 18%, transparent);
  transform: scale(0.84);
  transform-origin: center 60%;
}
.plc-results-star.plc-star-earned { color: rgba(244, 183, 64, 0.3); }
.plc-results-star.plc-star-earned.plc-on {
  color: #F4B740;
  background-image: linear-gradient(180deg, #FFE18A 0%, #F4B740 55%, #D99A1E 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 6px 14px rgba(244, 183, 64, 0.45));
  animation: plc-star-pop 260ms cubic-bezier(0.22, 1.4, 0.36, 1) both;
}
.plc-results-star.plc-star-earned.plc-on::after {
  content: "";
  position: absolute;
  inset: -6px;
  border: 3px solid rgba(244, 183, 64, 0.55);
  border-radius: 50%;
  pointer-events: none;
  animation: plc-star-ring 340ms ease-out both;
}
@keyframes plc-star-pop {
  0% { transform: scale(0.4); opacity: 0.2; }
  70% { transform: scale(1.18); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes plc-star-ring {
  from { transform: scale(0.5); opacity: 1; }
  to { transform: scale(1.35); opacity: 0; }
}
.plc-results-stars-num { text-align: center; font-size: 22px; font-weight: 800; letter-spacing: 0.02em; margin-bottom: 18px; color: var(--plc-accent, #1D5C54); }
.plc-results-badges-title { font-size: 18px; font-weight: 700; margin-bottom: 10px; }
.plc-results-badges { display: flex; flex-wrap: wrap; margin: -5px; }
.plc-results-badge {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1 1 240px;
  min-width: 0;
  margin: 5px;
  padding: 12px 14px 12px 58px;
  border-radius: 14px;
  border: 1px solid rgba(22, 33, 31, 0.07);
  border-color: color-mix(in srgb, var(--plc-text, #16211F) 9%, transparent);
  background: #F2F6F4;
  background: color-mix(in srgb, var(--plc-text, #16211F) 5%, var(--plc-surface, #FFFFFF));
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 240ms ease, transform 240ms ease;
}
.plc-results-badge::before {
  content: "";
  position: absolute;
  left: 14px;
  top: 50%;
  width: 32px;
  height: 32px;
  margin-top: -16px;
  border-radius: 50%;
  background: linear-gradient(145deg, #FFE08A, #F4B740 55%, #D7991E);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 3px 8px rgba(217, 153, 30, 0.35);
}
.plc-results-badge::after {
  content: "";
  position: absolute;
  left: 23px;
  top: 50%;
  width: 14px;
  height: 14px;
  margin-top: -7px;
  background: #7A4A00;
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
}
.plc-results-badge.plc-on { opacity: 1; transform: none; }
.plc-badge-name { font-size: 17px; font-weight: 700; line-height: 1.35; }
.plc-badge-desc { font-size: 13px; line-height: 1.45; opacity: 0.72; margin-top: 2px; }
.plc-results-badges-empty,
.plc-results-wrong-empty { font-size: 16px; opacity: 0.7; }
.plc-results-xp-title { font-size: 18px; font-weight: 700; text-align: center; }
.plc-results-xp-num { text-align: center; font-size: 64px; font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1.1; margin: 6px 0; color: var(--plc-accent, #1D5C54); }
.plc-xp-unit { font-size: 24px; opacity: 0.72; }
.plc-results-xp-level { text-align: center; font-size: 20px; font-weight: 700; margin-bottom: 14px; }
.plc-xp-progress-text { font-size: 15px; font-weight: 500; opacity: 0.7; }
.plc-results-xp-bar { height: 20px; border-radius: 999px; background: rgba(22, 33, 31, 0.12); background: color-mix(in srgb, var(--plc-text, #16211F) 14%, transparent); box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12); overflow: hidden; }
.plc-results-xp-fill { position: relative; height: 100%; border-radius: 999px; background-color: var(--plc-accent, #1D5C54); background-image: linear-gradient(90deg, var(--plc-accent, #1D5C54), var(--plc-accent2, #F4B740)); transform-origin: left center; transform: scaleX(0); overflow: hidden; }
.plc-results-xp-fill::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(105deg, transparent 25%, rgba(255, 255, 255, 0.55) 50%, transparent 75%);
  transform: translateX(-100%);
}
.plc-results-act-active .plc-results-xp-fill::after { animation: plc-xp-shine 900ms ease-out 250ms both; }
@keyframes plc-xp-shine {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}
.plc-results-cta {
  display: block;
  width: 100%;
  min-height: 56px;
  border: none;
  border-radius: 16px;
  background-color: #1D5C54;
  background-color: var(--plc-cta-bg, #1D5C54);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.18), transparent 55%);
  color: #FFFFFF;
  color: var(--plc-cta-fg, #FFFFFF);
  font-size: 22px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 10px 22px rgba(4, 16, 15, 0.2);
  transition: transform 0.16s ease, filter 0.16s ease, box-shadow 0.16s ease;
}
.plc-results-cta:hover { filter: brightness(1.08); transform: translateY(-1px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 14px 28px rgba(4, 16, 15, 0.26); }
.plc-results-cta:active { transform: translateY(0) scale(0.99); }
.plc-results-cta:focus-visible { outline: 3px solid #F4B740; outline-offset: 2px; }
.plc-results-cta-sub { text-align: center; font-size: 14px; opacity: 0.65; margin-top: 10px; }
.plc-results-hint { text-align: center; font-size: 14px; opacity: 0.6; margin-top: 16px; }
.plc-root[data-motion="calm"] .plc-results-act.plc-results-act-active,
.plc-root[data-motion="off"] .plc-results-act.plc-results-act-active,
.plc-root[data-motion="calm"] .plc-results-star.plc-star-earned.plc-on,
.plc-root[data-motion="off"] .plc-results-star.plc-star-earned.plc-on,
.plc-root[data-motion="calm"] .plc-results-star.plc-star-earned.plc-on::after,
.plc-root[data-motion="off"] .plc-results-star.plc-star-earned.plc-on::after,
.plc-root[data-motion="calm"] .plc-results-act-active .plc-results-xp-fill::after,
.plc-root[data-motion="off"] .plc-results-act-active .plc-results-xp-fill::after,
.plc-root[data-motion="calm"] .plc-results-confetti,
.plc-root[data-motion="off"] .plc-results-confetti,
.plc-root[data-motion="calm"] .plc-hud-level.plc-hud-pop,
.plc-root[data-motion="off"] .plc-hud-level.plc-hud-pop { animation: none; }
.plc-root[data-motion="calm"] .plc-results-panel,
.plc-root[data-motion="off"] .plc-results-panel { animation: none !important; }
.plc-root[data-motion="calm"] .plc-results-badge,
.plc-root[data-motion="off"] .plc-results-badge,
.plc-root[data-motion="calm"] .plc-results-cta,
.plc-root[data-motion="off"] .plc-results-cta,
.plc-root[data-motion="calm"] .plc-results-more,
.plc-root[data-motion="off"] .plc-results-more { transition: none; }
/* ---------------- 性能调试面板（?debug=perf） ---------------- */
.plc-perf-hud {
  position: absolute;
  right: 10px;
  top: 64px;
  z-index: 72;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(4, 10, 11, 0.82);
  color: #B7F0E4;
  font-family: Consolas, "Courier New", monospace;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre;
  pointer-events: none;
}
/* ---------------- 章节过场卡与转场跳过按钮 ---------------- */
.plc-chapter {
  position: absolute;
  inset: 0;
  z-index: 46;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: rgba(4, 10, 11, 0.72);
  background-image: radial-gradient(ellipse at 50% 42%, rgba(14, 34, 36, 0.42) 0%, rgba(4, 10, 11, 0.88) 74%);
  opacity: 0;
  cursor: pointer;
  will-change: opacity;
}
.plc-chapter-static { opacity: 1; }
.plc-chapter-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: min(720px, 100%);
  padding: 34px 48px 30px;
  border-radius: 22px;
  overflow: hidden;
  background-color: rgba(12, 28, 30, 0.88);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 46%);
  border: 1px solid rgba(244, 183, 64, 0.5);
  border-color: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 58%, transparent);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 26px 70px rgba(0, 0, 0, 0.5);
  will-change: transform;
}
/* 卡片顶部居中主题色强调条 + 右下巨型章节号水印 */
.plc-chapter-card::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  width: 84px;
  height: 4px;
  margin-left: -42px;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(90deg, transparent, var(--plc-chrome-accent, #f4b740), transparent);
}
.plc-chapter-card::after {
  content: attr(data-index);
  position: absolute;
  right: -10px;
  bottom: -32px;
  z-index: 0;
  font-size: clamp(120px, 18vw, 220px);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--plc-chrome-accent, #f4b740);
  opacity: 0.09;
  pointer-events: none;
}
.plc-chapter-static .plc-chapter-card { transform: none; }
.plc-chapter-index,
.plc-chapter-title,
.plc-chapter-subtitle { position: relative; z-index: 1; }
.plc-chapter-index {
  padding: 5px 14px;
  border-radius: 999px;
  border: 1px solid rgba(244, 183, 64, 0.45);
  border-color: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 50%, transparent);
  background: rgba(244, 183, 64, 0.12);
  background: color-mix(in srgb, var(--plc-chrome-accent, #f4b740) 14%, transparent);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: #f4b740;
  color: var(--plc-chrome-accent, #f4b740);
  margin-bottom: 14px;
}
.plc-chapter-title {
  font-size: clamp(32px, 4.2vw, 52px);
  line-height: 1.2;
  font-weight: 800;
  color: #ffffff;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.45);
  margin-bottom: 8px;
}
.plc-chapter-subtitle {
  font-size: clamp(16px, 1.6vw, 20px);
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.84);
}
/* 入场子元素错峰上浮：只作用于卡内文本，不碰卡片本体的内联 transform */
.plc-chapter-index,
.plc-chapter-title,
.plc-chapter-subtitle { animation: plc-chapter-rise 200ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.plc-chapter-title { animation-delay: 45ms; }
.plc-chapter-subtitle { animation-delay: 95ms; }
.plc-chapter-static .plc-chapter-index,
.plc-chapter-static .plc-chapter-title,
.plc-chapter-static .plc-chapter-subtitle { animation: none; }
@keyframes plc-chapter-rise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
.plc-transition-skip {
  position: absolute;
  right: 20px;
  bottom: 20px;
  z-index: 47;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.36);
  background-color: rgba(8, 18, 20, 0.8);
  background-image: linear-gradient(180deg, rgba(30, 50, 52, 0.88), rgba(8, 18, 20, 0.84));
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}
.plc-transition-skip:hover { background-color: rgba(22, 44, 46, 0.92); border-color: var(--plc-chrome-accent, #f4b740); }
.plc-transition-skip:focus-visible { outline: 2px solid var(--plc-chrome-accent, #f4b740); outline-offset: 2px; }
.plc-transition-skip.plc-hidden { display: none; }
.plc-root:is([data-motion="calm"], [data-motion="off"]) :is(.plc-chapter-index, .plc-chapter-title, .plc-chapter-subtitle) { animation: none; }
/* ---------------- 引导角色气泡 ---------------- */
.plc-guide-layer { position: absolute; inset: 0; z-index: 56; pointer-events: none; }
.plc-guide { position: absolute; display: flex; align-items: flex-end; max-width: calc(100% - 32px); pointer-events: auto; animation: plc-guide-in 180ms ease-out both; }
.plc-guide-pos-left { left: calc(20px + env(safe-area-inset-left, 0px)); bottom: calc(84px + env(safe-area-inset-bottom, 0px)); flex-direction: row; }
.plc-guide-pos-right { right: calc(20px + env(safe-area-inset-right, 0px)); bottom: calc(84px + env(safe-area-inset-bottom, 0px)); flex-direction: row-reverse; }
.plc-guide-pos-top { left: 50%; top: calc(84px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); flex-direction: column; align-items: center; animation-name: plc-guide-fade; }
.plc-guide-pos-bottom { left: 50%; bottom: calc(84px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); flex-direction: column-reverse; align-items: center; animation-name: plc-guide-fade; }
.plc-guide-pos-left .plc-guide-char { margin-right: 10px; }
.plc-guide-pos-right .plc-guide-char { margin-left: 10px; }
.plc-guide-pos-top .plc-guide-char { margin-bottom: 8px; }
.plc-guide-pos-bottom .plc-guide-char { margin-top: 8px; }
.plc-guide-char {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.88);
  box-shadow: 0 12px 28px rgba(4, 16, 15, 0.3);
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.32), 0 0 0 9px color-mix(in srgb, var(--plc-guide-accent, #F4B740) 32%, transparent), 0 12px 28px rgba(4, 16, 15, 0.3);
  animation: plc-guide-breathe 2.6s ease-in-out infinite;
  overflow: hidden;
}
@keyframes plc-guide-breathe {
  0%, 100% { box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.32), 0 0 0 8px color-mix(in srgb, var(--plc-guide-accent, #F4B740) 36%, transparent), 0 12px 28px rgba(4, 16, 15, 0.3); }
  50% { box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.32), 0 0 0 14px color-mix(in srgb, var(--plc-guide-accent, #F4B740) 12%, transparent), 0 12px 28px rgba(4, 16, 15, 0.3); }
}
.plc-guide-avatar { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; line-height: 1; }
.plc-guide-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.plc-guide-bubble {
  position: relative;
  min-width: 180px;
  padding: 12px 16px 10px;
  border: 1px solid #DCE6E3;
  box-shadow: 0 18px 42px rgba(4, 16, 15, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.55);
  line-height: 1.5;
}
/* 对话尾巴：跟随气泡背景与描边，按角色位置指向头像方向 */
.plc-guide-bubble::before {
  content: "";
  position: absolute;
  width: 12px;
  height: 12px;
  background: var(--plc-bubble-bg, #FFFFFF);
  transform: rotate(45deg);
  pointer-events: none;
}
.plc-guide-pos-left .plc-guide-bubble::before { left: -7px; bottom: 24px; border-left: 1px solid var(--plc-bubble-border, #DCE6E3); border-bottom: 1px solid var(--plc-bubble-border, #DCE6E3); }
.plc-guide-pos-right .plc-guide-bubble::before { right: -7px; bottom: 24px; border-right: 1px solid var(--plc-bubble-border, #DCE6E3); border-top: 1px solid var(--plc-bubble-border, #DCE6E3); }
.plc-guide-pos-top .plc-guide-bubble::before { left: 50%; top: -7px; margin-left: -6px; border-left: 1px solid var(--plc-bubble-border, #DCE6E3); border-top: 1px solid var(--plc-bubble-border, #DCE6E3); }
.plc-guide-pos-bottom .plc-guide-bubble::before { left: 50%; bottom: -7px; margin-left: -6px; border-right: 1px solid var(--plc-bubble-border, #DCE6E3); border-bottom: 1px solid var(--plc-bubble-border, #DCE6E3); }
.plc-guide-name { display: flex; align-items: center; margin-bottom: 4px; font-size: 0.68em; font-weight: 700; letter-spacing: 0.02em; opacity: 0.78; }
.plc-guide-name::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 50%;
  background: var(--plc-guide-accent, #F4B740);
  flex: none;
}
.plc-guide-text { min-height: 1.5em; white-space: pre-wrap; word-break: break-word; }
.plc-guide-actions { display: flex; align-items: center; justify-content: flex-end; margin-top: 10px; }
.plc-guide-steps { display: flex; align-items: center; margin-right: auto; padding: 0 2px; }
.plc-guide-step { width: 7px; height: 7px; margin-right: 5px; border-radius: 50%; background: currentColor; opacity: 0.22; }
.plc-guide-step:last-child { margin-right: 0; }
.plc-guide-step.plc-done { opacity: 0.55; }
.plc-guide-step.plc-on { width: 18px; border-radius: 4px; background: var(--plc-guide-accent, #F4B740); opacity: 1; }
.plc-guide-skip { min-width: 44px; min-height: 44px; padding: 0 14px; margin-right: 8px; border: 1px solid currentColor; border-radius: 999px; background: transparent; color: inherit; font-family: inherit; font-size: 15px; opacity: 0.72; cursor: pointer; transition: opacity 0.16s ease, background 0.16s ease; }
.plc-guide-skip:hover { opacity: 1; background: rgba(22, 33, 31, 0.06); background: color-mix(in srgb, currentColor 8%, transparent); }
.plc-guide-next {
  min-height: 44px;
  padding: 0 20px;
  border: none;
  border-radius: 999px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(4, 16, 15, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.28);
  transition: filter 0.16s ease, transform 0.16s ease;
}
.plc-guide-next:hover { filter: brightness(1.06); }
.plc-guide-next:active { transform: scale(0.97); }
.plc-guide-skip:focus-visible, .plc-guide-next:focus-visible, .plc-guide-launcher:focus-visible { outline: 3px solid var(--plc-chrome-accent, #F4B740); outline-offset: 2px; }
.plc-guide-launcher {
  position: absolute;
  left: calc(20px + env(safe-area-inset-left, 0px));
  bottom: calc(84px + env(safe-area-inset-bottom, 0px));
  z-index: 57;
  min-width: 48px;
  min-height: 48px;
  padding: 0 18px;
  border: none;
  border-radius: 999px;
  background-color: #F4B740;
  background-color: var(--plc-chrome-accent, #F4B740);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.36), transparent 55%);
  color: #16211F;
  color: var(--plc-chrome-on-accent, #16211F);
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 10px 24px rgba(4, 16, 15, 0.28);
  cursor: pointer;
  pointer-events: auto;
  transition: filter 0.16s ease, transform 0.16s ease;
}
.plc-guide-launcher:hover { filter: brightness(1.06); transform: translateY(-1px); }
.plc-guide-launcher.plc-hidden { display: none; }
.plc-root[data-motion="calm"] .plc-guide { animation-name: plc-guide-fade; animation-duration: 150ms; }
.plc-root[data-motion="calm"] .plc-guide-char,
.plc-root[data-motion="off"] .plc-guide-char { animation: none; }
.plc-root[data-motion="off"] .plc-guide { animation: none; }
@keyframes plc-guide-in { 0% { opacity: 0; transform: translateY(8px); } 100% { opacity: 1; transform: translateY(0); } }
@keyframes plc-guide-fade { 0% { opacity: 0; } 100% { opacity: 1; } }
@media (max-width: 760px) {
  .plc-guide-bubble { min-width: 0; max-width: calc(100vw - 130px) !important; }
  .plc-guide-pos-top, .plc-guide-pos-bottom { max-width: calc(100% - 24px); }
  .plc-guide-pos-top .plc-guide-bubble, .plc-guide-pos-bottom .plc-guide-bubble { max-width: calc(100vw - 40px) !important; }
  .plc-guide-launcher { bottom: calc(72px + env(safe-area-inset-bottom, 0px)); }
}

@media (max-width: 760px) {
  .plc-hud { top: calc(8px + env(safe-area-inset-top, 0px)); left: calc(8px + env(safe-area-inset-left, 0px)); }
  .plc-hud-xp { height: 44px; padding: 0 10px; }
  .plc-hud-level { min-width: 36px; height: 32px; font-size: 16px; margin-right: 8px; }
  .plc-hud-bar { width: 110px; height: 12px; margin-right: 8px; }
  .plc-hud-xp-num, .plc-hud-combo, .plc-hud-score { font-size: 15px; }
  .plc-hud-combo, .plc-hud-score { padding: 6px 10px; margin-left: 6px; }
  .plc-hud-settings { height: 44px; margin-left: 6px; padding: 0 4px; }
  .plc-hud-btn { height: 44px; padding: 0 9px; margin: 0 1px; font-size: 14px; }
  .plc-sound-dock { right: calc(12px + env(safe-area-inset-right, 0px)); bottom: calc(84px + env(safe-area-inset-bottom, 0px)); }
  .plc-hud-dot { margin-right: 14px; }
  .plc-hud-dot + .plc-hud-dot::before { width: 14px; right: 14px; }
  .plc-results-panel { padding: 24px 18px 20px; }
  .plc-results-title { font-size: 24px; }
  .plc-results-star { font-size: 56px; margin: 0 6px; }
  .plc-results-xp-num { font-size: 46px; }
  .plc-hud-goal-title { font-size: 24px; }
  .plc-hud-goal-list { font-size: 19px; }
  .plc-hud-goal-meta { font-size: 16px; }
  .plc-hud-goal-start { height: 50px; font-size: 18px; }
  .plc-results-badge { flex-basis: 100%; }
}
/* 窄屏手机：隐藏路径，压缩 HUD 宽度，保证 XP / 连击 / 得分 / 结算全部在屏内（音量坞独立在右下角，不受影响） */
@media (max-width: 600px) {
  .plc-hud-path { display: none; }
  .plc-hud-xp { padding: 0 8px; }
  .plc-hud-level { min-width: 32px; padding: 0 7px; margin-right: 6px; }
  .plc-hud-bar { width: 84px; margin-right: 6px; }
  .plc-hud-xp-num { font-size: 14px; }
  .plc-hud-combo, .plc-hud-score { padding: 6px 8px; margin-left: 5px; font-size: 14px; }
  .plc-hud-settings { margin-left: 5px; padding: 0 3px; }
  .plc-hud-btn { padding: 0 8px; }
  .plc-hud-goal { width: min(420px, 106vw); }
}
/* ---------------- 动效档位（calm / off）下的 CSS 过渡降级 ---------------- */
.plc-root:is([data-motion="calm"], [data-motion="off"]) :is(.plc-progress-bar, .plc-controls, .plc-btn, .plc-page-btn, .plc-preview-exit, .plc-narration, .plc-annot-btn, .plc-annot-color, .plc-hud-btn, .plc-hud-vol, .plc-sound-btn, .plc-hud-goal-start, .plc-hud-dot, .plc-results-more, .plc-results-cta, .plc-results-badge, .plc-transition-skip, .plc-guide-skip, .plc-guide-next, .plc-guide-launcher, .plc-chapter, .plc-controls-toggle) { transition: none; }
.plc-root[data-motion="off"] :is(.plc-controls, .plc-btn, .plc-page-btn, .plc-preview-exit, .plc-narration, .plc-annot-btn, .plc-annot-color, .plc-hud-btn, .plc-hud-vol, .plc-sound-btn, .plc-results-more, .plc-transition-skip, .plc-guide-skip, .plc-guide-next, .plc-guide-launcher, .plc-chapter, .plc-controls-toggle) { animation: none; }
/* ---------------- 投影模式：HUD / 结算 / 引导 / 章节 / 目录与备注统一放大字号 ---------------- */
.plc-root[data-projection="true"] .plc-hud-level,
.plc-root[data-projection="true"] .plc-hud-xp-num,
.plc-root[data-projection="true"] .plc-hud-combo,
.plc-root[data-projection="true"] .plc-hud-score { font-size: 23px; }
.plc-root[data-projection="true"] .plc-hud-path { font-size: 18px; }
.plc-root[data-projection="true"] .plc-hud-toast { font-size: 21px; }
.plc-root[data-projection="true"] .plc-hud-bar { height: 22px; }
.plc-root[data-projection="true"] .plc-hud-dot { width: 17px; height: 17px; }
.plc-root[data-projection="true"] .plc-hud-dot-label { font-size: 17px; }
.plc-root[data-projection="true"] .plc-hud-btn { font-size: 17px; }
.plc-root[data-projection="true"] .plc-sound-btn { background-color: rgba(8, 16, 17, 0.5); color: rgba(234, 242, 239, 0.82); }
.plc-root[data-projection="true"] .plc-hud-goal-title { font-size: 23px; }
.plc-root[data-projection="true"] .plc-hud-goal-list { font-size: 18px; }
.plc-root[data-projection="true"] .plc-hud-goal-meta { font-size: 16px; }
.plc-root[data-projection="true"] .plc-hud-goal-start { font-size: 18px; }
.plc-root[data-projection="true"] .plc-results-panel { width: min(880px, 94%); padding: 38px 44px 34px; }
.plc-root[data-projection="true"] .plc-results-title { font-size: 35px; }
.plc-root[data-projection="true"] .plc-results-stars-num,
.plc-root[data-projection="true"] .plc-results-xp-level,
.plc-root[data-projection="true"] .plc-results-xp-title,
.plc-root[data-projection="true"] .plc-results-badges-title { font-size: 23px; }
.plc-root[data-projection="true"] .plc-results-xp-num { font-size: 74px; }
.plc-root[data-projection="true"] .plc-results-cta { font-size: 25px; min-height: 62px; }
.plc-root[data-projection="true"] .plc-stat-num { font-size: 37px; }
.plc-root[data-projection="true"] .plc-stat-label { font-size: 18px; }
.plc-root[data-projection="true"] .plc-results-star { font-size: 96px; }
.plc-root[data-projection="true"] .plc-results-xp-bar { height: 24px; }
.plc-root[data-projection="true"] .plc-badge-name { font-size: 20px; }
.plc-root[data-projection="true"] .plc-badge-desc { font-size: 16px; }
.plc-root[data-projection="true"] .plc-results-wrong-title { font-size: 22px; }
.plc-root[data-projection="true"] .plc-results-wrong-item { font-size: 18px; }
.plc-root[data-projection="true"] .plc-wrong-answer { font-size: 16px; }
.plc-root[data-projection="true"] .plc-results-cta-sub,
.plc-root[data-projection="true"] .plc-results-hint { font-size: 17px; }
.plc-root[data-projection="true"] .plc-results-badges-empty,
.plc-root[data-projection="true"] .plc-results-wrong-empty { font-size: 18px; }
.plc-root[data-projection="true"] .plc-guide-text { font-size: 1.15em; }
.plc-root[data-projection="true"] .plc-guide-name { font-size: 17px; }
.plc-root[data-projection="true"] .plc-guide-next,
.plc-root[data-projection="true"] .plc-guide-skip { font-size: 17px; }
.plc-root[data-projection="true"] .plc-guide-bubble { padding: 14px 18px 12px; }
.plc-root[data-projection="true"] .plc-chapter-card { max-width: min(860px, 100%); padding: 36px 52px 32px; }
.plc-root[data-projection="true"] .plc-chapter-index { font-size: 17px; }
.plc-root[data-projection="true"] .plc-chapter-title { font-size: clamp(36px, 4.8vw, 60px); }
.plc-root[data-projection="true"] .plc-chapter-subtitle { font-size: clamp(20px, 2vw, 25px); }
.plc-root[data-projection="true"] .plc-dir-title { font-size: 22px; }
.plc-root[data-projection="true"] .plc-dir-sub { font-size: 14px; }
.plc-root[data-projection="true"] .plc-dir-name { font-size: 17px; }
.plc-root[data-projection="true"] .plc-dir-index { width: 32px; height: 32px; font-size: 14px; }
.plc-root[data-projection="true"] .plc-notes-title { font-size: 14px; }
.plc-root[data-projection="true"] .plc-notes-body { font-size: 16px; }
.plc-root[data-projection="true"] .plc-ended-title { font-size: 22px; }
.plc-root[data-projection="true"] .plc-ended-desc { font-size: 16px; }
.plc-root[data-projection="true"] .plc-ended-restart { height: 44px; font-size: 16px; }
.plc-root[data-projection="true"] .plc-context-title { font-size: 20px; }
.plc-root[data-projection="true"] .plc-context-desc { font-size: 16px; }
.plc-root[data-projection="true"] .plc-context-refresh { height: 44px; font-size: 16px; }
.plc-root[data-projection="true"] .plc-btn { width: 48px; height: 48px; }
.plc-root[data-projection="true"] .plc-btn svg { width: 22px; height: 22px; }
.plc-root[data-projection="true"] .plc-page-btn { font-size: 15px; padding: 0 16px; }
.plc-root[data-projection="true"] .plc-annot-btn svg { width: 20px; height: 20px; }
.plc-root[data-projection="true"] .plc-transition-skip { font-size: 17px; }
@media (prefers-reduced-motion: reduce) {
  .plc-root *,
  .plc-root *::before,
  .plc-root *::after {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
}
/* 渐进揭示计数器：与找一找徽标同为右上角胶囊，位于其下方避免重叠 */
.plc-reveal-counter {
  position: absolute;
  top: 58px;
  right: 16px;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(10, 22, 22, 0.86);
  border: 1px solid rgba(125, 211, 252, 0.55);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.3);
  color: #e8f6ff;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  pointer-events: none;
}
.plc-root.plc-blank-active .plc-reveal-counter,
.plc-root.plc-results-open .plc-reveal-counter { display: none; }
/* 蒙层刮擦画布：位于舞台输入层内，覆盖节点并接收指针 / 键盘操作 */
.plc-reveal-mask {
  position: absolute;
  display: block;
  box-sizing: border-box;
  border-radius: 10px;
  cursor: crosshair;
  touch-action: none;
  outline: none;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
  pointer-events: auto;
}
.plc-reveal-mask:focus-visible { outline: 3px solid #f4b740; outline-offset: 2px; }
/* 模态节点打开时禁用输入层指针事件，防止穿透到底层 DOM 输入控件 */
.plc-root.plc-modal-open .plc-input-layer { pointer-events: none !important; }
/* 段末小结浮层 */
.plc-section-overlay {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(8, 16, 16, 0.62);
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}
.plc-section-card {
  width: min(560px, 100%);
  max-height: 86%;
  overflow-y: auto;
  border-radius: 20px;
  background: #ffffff;
  color: #16211f;
  padding: 24px 26px 20px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}
.plc-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.plc-section-title { font-size: 22px; font-weight: 800; color: #16302c; }
.plc-section-close {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 10px;
  background: #eef4f2;
  color: #2a4a44;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.plc-section-close:hover { background: #e1ece9; }
.plc-section-points { margin: 0 0 14px; padding-left: 22px; font-size: 16px; line-height: 1.75; color: #29413c; }
.plc-section-points li { margin-bottom: 4px; }
.plc-section-stats { padding: 10px 14px; border-radius: 12px; background: #eef6f4; color: #1d5c54; font-size: 15px; font-weight: 600; }
.plc-section-wrong { margin-top: 8px; color: #b4432f; font-size: 14px; line-height: 1.6; }
.plc-section-footer { margin-top: 18px; display: flex; justify-content: flex-end; }
.plc-section-continue {
  min-height: 44px;
  padding: 0 24px;
  border: none;
  border-radius: 12px;
  background: #1d5c54;
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
.plc-section-continue:hover { filter: brightness(1.08); }
.plc-section-continue:focus-visible, .plc-section-close:focus-visible { outline: 3px solid #f4b740; outline-offset: 2px; }
/* 继续门禁：未通过时的差项清单与禁用态按钮（不震屏） */
.plc-gate-hint {
  position: absolute;
  left: 50%;
  bottom: 92px;
  transform: translateX(-50%);
  z-index: 45;
  max-width: min(520px, calc(100% - 32px));
  padding: 10px 16px 11px;
  border-radius: 14px;
  background: rgba(12, 24, 24, 0.94);
  border: 1px solid rgba(244, 183, 64, 0.65);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.36);
  color: #fff4dd;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 13px;
  line-height: 1.5;
  pointer-events: none;
}
.plc-gate-title { font-size: 14px; font-weight: 700; color: #ffd27a; }
.plc-gate-hint-text { margin-top: 3px; color: #e9f4f0; }
.plc-gate-list { margin: 6px 0 0; padding-left: 18px; color: #ffe9c4; }
.plc-gate-list li { margin-bottom: 1px; }
.plc-gate-more { list-style: none; margin-left: -10px; color: #f4b740; font-weight: 600; }
.plc-gate-pop { animation: plc-gate-pop 0.22s ease-out; }
@keyframes plc-gate-pop {
  0% { opacity: 0; transform: translateX(-50%) translateY(6px); }
  100% { opacity: 1; transform: translateX(-50%) translateY(0); }
}
.plc-next.plc-gate-locked { opacity: 0.48; cursor: not-allowed; filter: saturate(0.4); }
/* 检查点预脉冲 / 轻提示 */
.plc-checkpoint-precue {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 44;
  max-width: min(560px, calc(100% - 200px));
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(20, 74, 66, 0.94);
  border: 1px solid rgba(130, 226, 200, 0.6);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.3);
  color: #f2fffb;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  text-align: center;
  pointer-events: none;
}
.plc-checkpoint-precue.plc-precue-alert {
  background: rgba(170, 62, 42, 0.95);
  border-color: rgba(255, 196, 128, 0.85);
  animation: plc-precue-pulse 0.9s ease-in-out infinite;
}
@keyframes plc-precue-pulse {
  0%, 100% { box-shadow: 0 8px 22px rgba(0, 0, 0, 0.3); }
  50% { box-shadow: 0 8px 26px rgba(255, 170, 90, 0.55); }
}
/* 检查点浮层：hard 阻断答题，soft 右下角非阻断卡片 */
.plc-checkpoint-overlay {
  position: absolute;
  inset: 0;
  z-index: 62;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(6, 16, 17, 0.66);
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}
.plc-checkpoint-overlay.plc-hidden { display: none; }
.plc-checkpoint-overlay.plc-checkpoint-soft {
  background: transparent;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 0 24px 96px 0;
  pointer-events: none;
}
.plc-checkpoint-card {
  width: min(500px, 100%);
  max-height: 86%;
  overflow: auto;
  padding: 20px 22px;
  border-radius: 18px;
  border: 2px solid #1d5c54;
  background: #fbfdfc;
  color: #17332e;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
}
.plc-checkpoint-card.is-soft { width: min(390px, 100%); pointer-events: auto; border-color: #5a8f84; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3); }
.plc-checkpoint-head { display: flex; align-items: center; margin-bottom: 10px; }
.plc-checkpoint-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: #1d5c54;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.plc-checkpoint-mode-text { margin-left: 8px; font-size: 12px; color: #5b7770; font-weight: 600; }
.plc-checkpoint-question { margin-bottom: 12px; font-size: 18px; font-weight: 700; line-height: 1.5; }
.plc-checkpoint-options { display: flex; flex-direction: column; margin-bottom: 12px; }
.plc-checkpoint-option {
  width: 100%;
  margin-bottom: 8px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1.5px solid #c9dcd6;
  background: #ffffff;
  color: #17332e;
  font-family: inherit;
  font-size: 15px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
}
.plc-checkpoint-option:hover { background: #eef6f4; }
.plc-checkpoint-option.is-selected { border-color: #1d5c54; background: #e3f2ee; font-weight: 600; }
.plc-checkpoint-option:focus-visible,
.plc-checkpoint-btn:focus-visible,
.plc-checkpoint-input:focus-visible { outline: 3px solid #f4b740; outline-offset: 2px; }
.plc-checkpoint-blanks { display: flex; flex-wrap: wrap; margin-bottom: 12px; }
.plc-checkpoint-input {
  flex: 1 1 140px;
  min-width: 120px;
  margin: 0 8px 8px 0;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1.5px solid #c9dcd6;
  background: #ffffff;
  color: #17332e;
  font-family: inherit;
  font-size: 15px;
}
.plc-checkpoint-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; margin-top: 8px; }
.plc-checkpoint-btn {
  min-height: 42px;
  margin: 4px 0 0 8px;
  padding: 0 18px;
  border: none;
  border-radius: 11px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
.plc-checkpoint-submit, .plc-checkpoint-continue { background: #1d5c54; color: #ffffff; }
.plc-checkpoint-submit:hover, .plc-checkpoint-continue:hover { filter: brightness(1.1); }
.plc-checkpoint-skip { background: #e6efec; color: #2a4c45; }
.plc-checkpoint-feedback { margin-bottom: 10px; padding: 10px 12px; border-radius: 10px; font-size: 14px; line-height: 1.55; }
.plc-checkpoint-feedback.is-correct { background: #e3f5ec; color: #166a45; }
.plc-checkpoint-feedback.is-wrong, .plc-checkpoint-feedback.is-failed { background: #fdeceb; color: #a53222; }
.plc-checkpoint-feedback.is-info { background: #eef6f4; color: #2a4c45; }
.plc-checkpoint-feedback-text { font-weight: 700; }
.plc-checkpoint-feedback-detail { margin-top: 4px; font-weight: 400; }
.plc-checkpoint-inline-feedback { min-height: 0; margin-top: 2px; font-size: 13px; color: #b4432f; }


/* ---------------- 教师主持浮窗（Host Dock） ---------------- */
.plc-host-root {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 40;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  pointer-events: none;
}
.plc-host-root > * {
  pointer-events: auto;
}
.plc-host-toggle {
  height: 32px;
  padding: 0 12px;
  border: 1px solid rgba(244, 183, 64, 0.4);
  border-radius: 16px;
  background: rgba(16, 32, 30, 0.82);
  color: #f4b740;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(8, 20, 18, 0.24);
}
.plc-host-toggle:hover {
  background: rgba(24, 48, 44, 0.92);
}
.plc-host-dock {
  position: absolute;
  left: 0;
  bottom: 40px;
  width: 268px;
  padding: 10px;
  border: 1px solid rgba(244, 183, 64, 0.28);
  border-radius: 12px;
  background: rgba(14, 28, 26, 0.95);
  color: #eaf3f0;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.36);
  font-size: 12px;
}
.plc-host-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  color: #f4b740;
  font-size: 13px;
}
.plc-host-close {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #cfe0dc;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
.plc-host-close:hover {
  background: rgba(255, 255, 255, 0.1);
}
.plc-host-section {
  padding: 8px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.plc-host-section:first-of-type {
  border-top: none;
  padding-top: 2px;
}
.plc-host-label {
  margin-bottom: 5px;
  color: #9fb8b2;
  font-size: 11px;
}
.plc-host-names {
  width: 100%;
  box-sizing: border-box;
  padding: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.06);
  color: #eaf3f0;
  font-family: inherit;
  font-size: 11.5px;
  line-height: 1.5;
  resize: vertical;
}
.plc-host-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.plc-host-pick,
.plc-host-goto,
.plc-host-pause,
.plc-host-reveal {
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: 7px;
  background: #1d5c54;
  color: #f7fbfa;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.plc-host-pick:hover,
.plc-host-goto:hover,
.plc-host-pause:hover,
.plc-host-reveal:hover {
  background: #2a7a6f;
}
.plc-host-pick-result {
  flex: 1;
  min-width: 0;
  margin-left: 8px;
  padding: 4px 8px;
  border-radius: 7px;
  background: rgba(244, 183, 64, 0.16);
  color: #ffdf9e;
  font-weight: 700;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.plc-host-history {
  margin-top: 5px;
  color: #8fa8a2;
  font-size: 10.5px;
  line-height: 1.5;
  min-height: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.plc-host-page-select {
  flex: 1;
  min-width: 0;
  height: 28px;
  margin-right: 6px;
  padding: 0 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.06);
  color: #eaf3f0;
  font-size: 11.5px;
}
.plc-host-page-select option {
  color: #16211f;
}
.plc-host-controls {
  display: flex;
  align-items: center;
}
.plc-host-controls button + button {
  margin-left: 6px;
}
.plc-host-reveal {
  background: #8a5c04;
}
.plc-host-reveal:hover {
  background: #a8720e;
}
.plc-root.plc-host-paused .plc-stage::after {
  content: "已暂停 · 点击教师主持台的「继续」恢复";
  position: absolute;
  left: 50%;
  top: 12px;
  z-index: 30;
  transform: translateX(-50%);
  padding: 5px 12px;
  border-radius: 14px;
  background: rgba(14, 28, 26, 0.86);
  color: #ffdf9e;
  font-size: 12px;
  pointer-events: none;
}

/* ---------------- 学习会话续存提示条 ---------------- */
.plc-resume-banner {
  position: absolute;
  left: 50%;
  top: 12px;
  z-index: 45;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  max-width: calc(100% - 32px);
  padding: 7px 10px;
  border: 1px solid rgba(244, 183, 64, 0.42);
  border-radius: 12px;
  background: rgba(14, 28, 26, 0.94);
  color: #eaf3f0;
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);
}
.plc-resume-text {
  margin-right: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.plc-resume-continue,
.plc-resume-dismiss {
  flex: none;
  height: 26px;
  padding: 0 10px;
  margin-left: 6px;
  border: none;
  border-radius: 7px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.plc-resume-continue {
  background: #f4b740;
  color: #2a1d00;
}
.plc-resume-continue:hover {
  background: #ffd06a;
}
.plc-resume-dismiss {
  background: rgba(255, 255, 255, 0.12);
  color: #dce9e6;
}
.plc-resume-dismiss:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* ---------------- 团队题板浮层 ---------------- */
.plc-host-board {
  height: 28px;
  padding: 0 10px;
  margin-left: 6px;
  border: none;
  border-radius: 7px;
  background: #3a4c8c;
  color: #f4f6ff;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.plc-host-board:hover {
  background: #5266ad;
}
.plc-board-overlay {
  position: absolute;
  inset: 0;
  z-index: 46;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(6, 14, 13, 0.62);
}
.plc-board-card {
  width: min(480px, calc(100% - 28px));
  max-height: calc(100% - 28px);
  overflow: auto;
  padding: 14px;
  border: 1px solid rgba(244, 183, 64, 0.3);
  border-radius: 14px;
  background: #10201d;
  color: #eaf3f0;
  font-size: 12.5px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.42);
}
.plc-board-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: #f4b740;
  font-size: 14px;
}
.plc-board-close {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #d6e5e2;
  font-size: 18px;
  cursor: pointer;
}
.plc-board-close:hover {
  background: rgba(255, 255, 255, 0.1);
}
.plc-board-boss {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}
.plc-board-boss-label {
  flex: none;
  margin-right: 8px;
  color: #ffb3a6;
  font-weight: 600;
}
.plc-board-boss-track {
  flex: 1;
  height: 10px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
}
.plc-board-boss-track span {
  display: block;
  height: 100%;
  border-radius: 5px;
  background: linear-gradient(90deg, #e0553a, #f4b740);
  transition: width 0.2s ease;
}
.plc-board-boss-num {
  flex: none;
  width: 40px;
  margin-left: 8px;
  text-align: right;
  font-family: var(--font-mono, monospace);
}
.plc-board-teams {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.plc-board-team {
  margin: 0 6px 4px 0;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #cfe0dc;
  font-size: 11.5px;
}
.plc-board-team.is-current {
  background: rgba(244, 183, 64, 0.22);
  color: #ffdf9e;
  font-weight: 700;
}
.plc-board-grid {
  display: grid;
  margin: 0 -3px 5px;
}
.plc-board-cell {
  margin: 3px;
  height: 68px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: #9fb8b2;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.plc-board-cell:hover:not(:disabled) {
  background: rgba(244, 183, 64, 0.16);
  color: #ffe7b3;
}
.plc-board-cell:disabled {
  cursor: default;
}
.plc-board-cell.is-filled {
  background: rgba(47, 143, 111, 0.28);
  border-color: rgba(127, 181, 149, 0.7);
  color: #e8fbf3;
}
.plc-board-cell.is-win {
  background: rgba(244, 183, 64, 0.36);
  border-color: #f4b740;
  color: #fff3d4;
}
.plc-board-status {
  margin-bottom: 4px;
  color: #ffdf9e;
  font-weight: 600;
}
.plc-board-rewards {
  margin-bottom: 8px;
  color: #9fb8b2;
  font-size: 11.5px;
}
.plc-board-actions {
  display: flex;
  justify-content: flex-end;
}
.plc-board-reset {
  height: 28px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 7px;
  background: transparent;
  color: #d6e5e2;
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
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
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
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
