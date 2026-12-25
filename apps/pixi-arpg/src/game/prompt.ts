// 站点内输入对话框与剪贴板辅助：替代 window.prompt，在浏览器、Electron 与独立导出页面中表现一致。

export interface PromptOptions {
  title: string;
  message?: string;
  initial?: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  maxLength?: number;
  readOnly?: boolean;
  allowEmpty?: boolean;
  validate?: (value: string) => string | null;
}

let promptStyleReady = false;

// 注入对话框基础样式，样式随脚本内联输出，独立导出的 HTML 也能直接使用。
function ensurePromptStyle(): void {
  if (promptStyleReady || typeof document === 'undefined' || document.getElementById('px-prompt-style')) {
    promptStyleReady = true;
    return;
  }
  const style = document.createElement('style');
  style.id = 'px-prompt-style';
  style.textContent = `
.px-prompt{position:fixed;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(3,5,11,.72);backdrop-filter:blur(6px);font-family:"Microsoft YaHei","PingFang SC",sans-serif;}
.px-prompt-card{width:min(440px,100%);padding:26px 26px 22px;border-radius:16px;background:linear-gradient(165deg,#141c2e,#0b1120);border:1px solid rgba(246,197,106,.32);box-shadow:0 26px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.05);color:#f4ecd9;}
.px-prompt-title{margin:0 0 8px;font-size:18px;font-weight:700;letter-spacing:.04em;color:#ffe2a1;}
.px-prompt-msg{margin:0 0 14px;font-size:13px;line-height:1.7;color:#aeb8cc;}
.px-prompt-input{box-sizing:border-box;width:100%;height:42px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#070c18;color:#f4ecd9;font-size:14px;outline:none;}
.px-prompt-input:focus{border-color:#f6c56a;box-shadow:0 0 0 3px rgba(246,197,106,.18);}
.px-prompt-input[readonly]{color:#ffe2a1;letter-spacing:.04em;}
.px-prompt-error{min-height:18px;margin:8px 2px 0;font-size:12px;color:#ff8a7a;}
.px-prompt-actions{display:flex;justify-content:flex-end;margin-top:14px;}
.px-prompt-btn{min-width:88px;height:36px;margin-left:10px;padding:0 16px;border-radius:9px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#dbe3f2;font-size:13px;cursor:pointer;transition:border-color .15s,background .15s,transform .15s;}
.px-prompt-btn:hover{border-color:rgba(246,197,106,.6);background:rgba(246,197,106,.12);}
.px-prompt-btn:active{transform:translateY(1px);}
.px-prompt-btn:focus-visible{outline:2px solid #ffe2a1;outline-offset:2px;}
.px-prompt-btn-primary{border-color:rgba(246,197,106,.65);background:linear-gradient(180deg,#f6c56a,#d99a3c);color:#1a1206;font-weight:700;}
.px-prompt-btn-primary:hover{background:linear-gradient(180deg,#ffd98c,#e7aa4a);}
@media (prefers-reduced-motion:reduce){.px-prompt-btn{transition:none;}}
`;
  document.head.append(style);
  promptStyleReady = true;
}

// 打开统一样式的输入对话框，确认时返回去除首尾空白的文本，取消时返回 null。
export function promptText(options: PromptOptions): Promise<string | null> {
  ensurePromptStyle();
  return new Promise((resolve) => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overlay = document.createElement('div');
    overlay.className = 'px-prompt';
    const card = document.createElement('div');
    card.className = 'px-prompt-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    const titleId = `px-prompt-title-${Date.now().toString(36)}`;
    card.setAttribute('aria-labelledby', titleId);

    const title = document.createElement('h2');
    title.className = 'px-prompt-title';
    title.id = titleId;
    title.textContent = options.title;
    card.append(title);

    if (options.message) {
      const msg = document.createElement('p');
      msg.className = 'px-prompt-msg';
      msg.textContent = options.message;
      card.append(msg);
    }

    const input = document.createElement('input');
    input.className = 'px-prompt-input';
    input.type = 'text';
    input.value = options.initial ?? '';
    input.placeholder = options.placeholder ?? '';
    input.readOnly = Boolean(options.readOnly);
    input.autocomplete = 'off';
    input.spellcheck = false;
    if (options.maxLength && options.maxLength > 0) input.maxLength = options.maxLength;
    input.setAttribute('aria-label', options.title);
    card.append(input);

    const error = document.createElement('p');
    error.className = 'px-prompt-error';
    error.setAttribute('role', 'alert');
    card.append(error);

    const actions = document.createElement('div');
    actions.className = 'px-prompt-actions';
    const cancelLabel = options.readOnly ? '' : (options.cancelLabel ?? '取消');
    let cancelBtn: HTMLButtonElement | null = null;
    if (cancelLabel) {
      cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'px-prompt-btn';
      cancelBtn.textContent = cancelLabel;
      actions.append(cancelBtn);
    }
    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'px-prompt-btn px-prompt-btn-primary';
    confirmBtn.textContent = options.confirmLabel ?? '确认';
    actions.append(confirmBtn);
    card.append(actions);
    overlay.append(card);

    let settled = false;
    // 关闭对话框并恢复之前的焦点元素。
    const close = (value: string | null): void => {
      if (settled) return;
      settled = true;
      document.removeEventListener('keydown', onKeyDown, true);
      overlay.remove();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
      resolve(value);
    };
    // 校验输入并返回可提交的值，校验失败时在对话框内显示原因。
    const submit = (): void => {
      const value = input.value.trim();
      if (options.readOnly) {
        close(value);
        return;
      }
      if (!value && !options.allowEmpty) {
        error.textContent = '请输入内容后再确认';
        input.focus();
        return;
      }
      const customError = options.validate ? options.validate(value) : null;
      if (customError) {
        error.textContent = customError;
        input.focus();
        return;
      }
      close(value);
    };
    // 捕获阶段处理 Esc 与 Enter，避免按键继续传递给游戏快捷键。
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(null);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        submit();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    overlay.addEventListener('keydown', (event) => event.stopPropagation());
    overlay.addEventListener('pointerdown', (event) => {
      if (event.target === overlay) close(null);
    });
    input.addEventListener('input', () => {
      error.textContent = '';
    });
    confirmBtn.addEventListener('click', submit);
    cancelBtn?.addEventListener('click', () => close(null));

    document.body.append(overlay);
    input.focus();
    if (options.readOnly) input.select();
    else input.setSelectionRange(input.value.length, input.value.length);
  });
}

// 写入系统剪贴板：优先使用 Electron 桥接，其次尝试 Clipboard API，最后回退到临时文本框复制。
export async function copyText(text: string): Promise<boolean> {
  const value = String(text ?? '');
  const bridge = typeof window !== 'undefined' ? window.pixiArpgDesktop : undefined;
  if (bridge && bridge.clipboard && typeof bridge.clipboard.writeText === 'function') {
    try {
      const result = bridge.clipboard.writeText(value);
      if (!result || result.ok !== false) return true;
    } catch {
      // 桥接写入失败时继续尝试浏览器剪贴板。
    }
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 权限不足时进入临时文本框回退方案。
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', 'true');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    area.style.top = '0';
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  } catch {
    return false;
  }
}

// 在自动复制失败时展示只读文本框，方便手动选中并复制内容。
export function showCopyFallback(title: string, text: string, message = '当前环境未允许自动写入剪贴板，请选中下方文本后按 Ctrl+C 复制：'): void {
  void promptText({
    title,
    message,
    initial: text,
    readOnly: true,
    confirmLabel: '关闭',
  });
}
