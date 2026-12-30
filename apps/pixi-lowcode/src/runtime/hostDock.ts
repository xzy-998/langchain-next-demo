/**
 * 教师主持浮窗（Host Dock 最小实现）：随机抽人、快速跳页、暂停 / 继续与揭晓答案入口。
 * 不依赖 Pixi，挂载在播放器根容器内；暂停时由播放器冻结动画、计时器、自动翻页、检查点与会话用时。
 */

/** 主持浮窗页面条目 */
export interface HostDockPage {
  id: string;
  name: string;
}

/** 主持浮窗回调 */
export interface HostDockCallbacks {
  pages: HostDockPage[];
  getCurrentIndex: () => number;
  gotoPage: (index: number) => void;
  setPaused: (paused: boolean) => void;
  isPaused: () => boolean;
  reveal: () => void;
  announce: (text: string) => void;
  /** 可选：打开团队题板（仅配置了挑战关时由播放器提供） */
  openBoard?: () => void;
}

/** 解析学生名单：按换行 / 逗号 / 顿号分隔，去空去重，最多保留 60 人 */
export function parseStudentList(text: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of String(text ?? '').split(/[\n,，、;；]+/)) {
    const name = raw.trim().slice(0, 16);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    result.push(name);
    if (result.length >= 60) break;
  }
  return result;
}

/** 从名单中随机抽取一位；空名单返回 null；rng 可注入便于测试 */
export function pickRandomStudent(names: string[], rng: () => number = Math.random): string | null {
  if (names.length === 0) return null;
  const index = Math.min(names.length - 1, Math.max(0, Math.floor(rng() * names.length)));
  return names[index] ?? null;
}

const DEFAULT_NAMES = '1 号\n2 号\n3 号\n4 号\n5 号\n6 号';

export class HostDock {
  private root: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private panel: HTMLDivElement;
  private namesInput: HTMLTextAreaElement;
  private pickResult: HTMLDivElement;
  private historyEl: HTMLDivElement;
  private history: string[] = [];
  private pageSelect: HTMLSelectElement;
  private pauseBtn: HTMLButtonElement;
  private revealBtn: HTMLButtonElement;
  private closeBtn: HTMLButtonElement;
  private callbacks: HostDockCallbacks;
  private open = false;
  private disposed = false;
  private onKeyDown: (event: KeyboardEvent) => void;

  constructor(host: HTMLElement, callbacks: HostDockCallbacks, options: { startOpen?: boolean } = {}) {
    this.callbacks = callbacks;
    this.root = document.createElement('div');
    this.root.className = 'plc-host-root';

    this.toggleBtn = document.createElement('button');
    this.toggleBtn.type = 'button';
    this.toggleBtn.className = 'plc-host-toggle';
    this.toggleBtn.setAttribute('aria-label', '教师主持台');
    this.toggleBtn.setAttribute('title', '教师主持台（随机抽人 / 快速跳转 / 暂停）');
    this.toggleBtn.setAttribute('aria-expanded', 'false');
    this.toggleBtn.textContent = '主持';
    this.toggleBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      this.toggle();
    });
    this.root.appendChild(this.toggleBtn);

    this.panel = document.createElement('div');
    this.panel.className = 'plc-host-dock plc-hidden';
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-label', '教师主持台');
    this.panel.innerHTML = `
      <div class="plc-host-head">
        <strong>教师主持台</strong>
        <button type="button" class="plc-host-close" aria-label="关闭主持台" title="关闭">×</button>
      </div>
      <div class="plc-host-section">
        <div class="plc-host-label">随机抽人（每行一个姓名，或逗号分隔）</div>
        <textarea class="plc-host-names" rows="3" maxlength="600" aria-label="学生名单"></textarea>
        <div class="plc-host-row">
          <button type="button" class="plc-host-pick">抽一位</button>
          <div class="plc-host-pick-result" role="status" aria-live="polite">等待抽取</div>
        </div>
        <div class="plc-host-history" aria-label="抽取记录"></div>
      </div>
      <div class="plc-host-section">
        <div class="plc-host-label">快速跳转</div>
        <div class="plc-host-row">
          <select class="plc-host-page-select" aria-label="选择页面"></select>
          <button type="button" class="plc-host-goto">前往</button>
        </div>
      </div>
      <div class="plc-host-section plc-host-controls">
        <button type="button" class="plc-host-pause">暂停</button>
        <button type="button" class="plc-host-reveal">揭晓答案</button>
      </div>
    `;
    this.root.appendChild(this.panel);

    this.namesInput = this.panel.querySelector('.plc-host-names') as HTMLTextAreaElement;
    this.namesInput.value = DEFAULT_NAMES;
    this.pickResult = this.panel.querySelector('.plc-host-pick-result') as HTMLDivElement;
    this.historyEl = this.panel.querySelector('.plc-host-history') as HTMLDivElement;
    this.pageSelect = this.panel.querySelector('.plc-host-page-select') as HTMLSelectElement;
    this.pauseBtn = this.panel.querySelector('.plc-host-pause') as HTMLButtonElement;
    this.revealBtn = this.panel.querySelector('.plc-host-reveal') as HTMLButtonElement;
    this.closeBtn = this.panel.querySelector('.plc-host-close') as HTMLButtonElement;
    if (callbacks.openBoard) {
      const boardBtn = document.createElement('button');
      boardBtn.type = 'button';
      boardBtn.className = 'plc-host-board';
      boardBtn.textContent = '团队题板';
      boardBtn.addEventListener('click', () => callbacks.openBoard?.());
      this.panel.querySelector('.plc-host-controls')?.appendChild(boardBtn);
    }

    callbacks.pages.forEach((page, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = `${index + 1}. ${page.name}`;
      this.pageSelect.appendChild(option);
    });

    this.panel.querySelector('.plc-host-pick')?.addEventListener('click', () => this.pick());
    this.panel.querySelector('.plc-host-goto')?.addEventListener('click', () => {
      const index = Number(this.pageSelect.value);
      if (Number.isInteger(index)) this.callbacks.gotoPage(index);
    });
    this.pauseBtn.addEventListener('click', () => {
      const next = !this.callbacks.isPaused();
      this.callbacks.setPaused(next);
      this.syncPauseLabel();
    });
    this.revealBtn.addEventListener('click', () => this.callbacks.reveal());
    this.closeBtn.addEventListener('click', () => this.close());

    this.onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.open) {
        event.stopPropagation();
        this.close();
      }
    };
    this.panel.addEventListener('keydown', this.onKeyDown);
    this.root.addEventListener('pointerdown', (event) => event.stopPropagation());

    host.appendChild(this.root);
    if (options.startOpen) this.openPanel();
  }

  /** 打开主持台并同步当前页下拉 */
  openPanel(): void {
    this.open = true;
    this.panel.classList.remove('plc-hidden');
    this.toggleBtn.setAttribute('aria-expanded', 'true');
    this.pageSelect.value = String(this.callbacks.getCurrentIndex());
    this.syncPauseLabel();
    try {
      this.namesInput.focus({ preventScroll: true });
    } catch {
      // 忽略聚焦失败
    }
  }

  /** 关闭主持台 */
  close(): void {
    this.open = false;
    this.panel.classList.add('plc-hidden');
    this.toggleBtn.setAttribute('aria-expanded', 'false');
  }

  /** 切换主持台显隐 */
  toggle(): void {
    if (this.open) this.close();
    else this.openPanel();
  }

  /** 随机抽取一位学生并写入结果与历史 */
  pick(): void {
    const names = parseStudentList(this.namesInput.value);
    const picked = pickRandomStudent(names);
    if (!picked) {
      this.pickResult.textContent = '请先填写学生名单';
      return;
    }
    this.pickResult.textContent = picked;
    this.history.unshift(picked);
    if (this.history.length > 8) this.history.length = 8;
    this.historyEl.textContent = `最近：${this.history.join('、')}`;
    this.callbacks.announce(`随机抽中 ${picked}`);
  }

  /** 面板打开时同步暂停按钮文案 */
  private syncPauseLabel(): void {
    this.pauseBtn.textContent = this.callbacks.isPaused() ? '继续' : '暂停';
  }

  /** 销毁浮窗并移除节点 */
  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.panel.removeEventListener('keydown', this.onKeyDown);
    this.root.remove();
  }
}
