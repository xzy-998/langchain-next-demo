/**
 * 单机大屏团队题板浮层（TeamBoardOverlay）：3×3 / 4×4 棋盘 + 队伍轮换 + 连线判定 +
 * Boss 血条 + 连胜奖励卡展示。所有计分由回调转交 GameSession（reportOutcome source: game）统一记账。
 */

import { availableCells, boardFull, boardWinner, createChallengeBoard, drawRewardCard, type BoardCell } from '@/shared/challengeBoard';

/** 团队题板回调 */
export interface TeamBoardCallbacks {
  size: 3 | 4;
  teams: string[];
  rewardCards: string[];
  getTeamIndex: () => number;
  getTeamScores: () => { name: string; score: number }[];
  getBossHp: () => number;
  getRewardCards: () => string[];
  /** 某队占领格子：由播放器上报玩法结果并推进轮换 / Boss 血条 */
  claimCell: (cellIndex: number, teamName: string) => void;
  announce: (text: string) => void;
}

export class TeamBoardOverlay {
  private host: HTMLElement;
  private root: HTMLDivElement;
  private callbacks: TeamBoardCallbacks;
  private cells: BoardCell[];
  private open = false;
  private disposed = false;
  private winner: { winner: string; line: number[] } | null = null;
  private lastReward: string | null = null;
  private previousCardCount = 0;
  private onKeyDown: (event: KeyboardEvent) => void;

  constructor(host: HTMLElement, callbacks: TeamBoardCallbacks) {
    this.host = host;
    this.callbacks = callbacks;
    this.cells = createChallengeBoard(callbacks.size);
    this.previousCardCount = callbacks.getRewardCards().length;
    this.root = document.createElement('div');
    this.root.className = 'plc-board-overlay plc-hidden';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', '团队题板');
    this.root.addEventListener('pointerdown', (event) => event.stopPropagation());
    this.onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.open) {
        event.stopPropagation();
        this.close();
      }
    };
    host.appendChild(this.root);
  }

  /** 打开题板并重绘 */
  openBoard(): void {
    this.open = true;
    this.root.classList.remove('plc-hidden');
    this.render();
  }

  /** 关闭题板 */
  close(): void {
    this.open = false;
    this.root.classList.add('plc-hidden');
  }

  /** 切换题板显隐 */
  toggle(): void {
    if (this.open) this.close();
    else this.openBoard();
  }

  /** 重置棋盘（保留队伍分与 Boss 血量） */
  resetBoard(): void {
    this.cells = createChallengeBoard(this.callbacks.size);
    this.winner = null;
    this.lastReward = null;
    this.render();
  }

  /** 判断是否打开 */
  isOpen(): boolean {
    return this.open;
  }

  /** 当前轮到的队伍名称 */
  private currentTeam(): string {
    const teams = this.callbacks.teams;
    if (teams.length === 0) return '红队';
    const index = Math.max(0, Math.min(teams.length - 1, this.callbacks.getTeamIndex()));
    return teams[index] ?? teams[0];
  }

  /** 占领一个格子并检查连线 / 奖励卡 */
  private claim(index: number): void {
    if (this.winner || this.cells[index] !== null) return;
    const team = this.currentTeam();
    this.cells[index] = team;
    this.callbacks.claimCell(index, team);
    this.winner = boardWinner(this.cells, this.callbacks.size);
    if (this.winner) {
      this.callbacks.announce(`${this.winner.winner} 连成一线，赢得团队棋盘！`);
    } else if (boardFull(this.cells)) {
      this.callbacks.announce('棋盘已满，本局平局');
    }
    const cards = this.callbacks.getRewardCards();
    if (cards.length > this.previousCardCount) {
      const newest = cards[cards.length - 1] ?? drawRewardCard(this.callbacks.rewardCards);
      this.lastReward = newest ?? null;
      if (this.lastReward) this.callbacks.announce(`获得连胜奖励卡：${this.lastReward}`);
    }
    this.previousCardCount = cards.length;
    this.render();
  }

  /** 重绘题板内容（队伍分、Boss 血条、棋盘、奖励卡） */
  private render(): void {
    if (!this.open) return;
    const size = this.callbacks.size;
    const teams = this.callbacks.teams;
    const scores = this.callbacks.getTeamScores();
    const bossHp = Math.max(0, Math.min(100, Math.round(this.callbacks.getBossHp())));
    const rewardCards = this.callbacks.getRewardCards();
    const current = this.currentTeam();
    const scoreText = teams
      .map((name) => {
        const score = scores.find((item) => item.name === name)?.score ?? 0;
        return `<span class="plc-board-team${name === current && !this.winner ? ' is-current' : ''}">${escapeHtml(name)} · ${Math.round(score)} 分</span>`;
      })
      .join('');
    const cellHtml = this.cells
      .map((cell, index) => {
        const inLine = this.winner?.line.includes(index);
        const cls = ['plc-board-cell', cell ? 'is-filled' : '', inLine ? 'is-win' : ''].filter(Boolean).join(' ');
        const label = cell ? escapeHtml(cell) : `${index + 1}`;
        const disabled = !!cell || !!this.winner;
        return `<button type="button" class="${cls}" data-index="${index}" ${disabled ? 'disabled' : ''} aria-label="格子 ${index + 1}${cell ? `：${escapeHtml(cell)}` : ''}">${label}</button>`;
      })
      .join('');
    this.root.innerHTML = `
      <div class="plc-board-card">
        <div class="plc-board-head">
          <strong>团队题板 · ${size}×${size}</strong>
          <button type="button" class="plc-board-close" aria-label="关闭团队题板">×</button>
        </div>
        <div class="plc-board-boss">
          <span class="plc-board-boss-label">Boss 血条</span>
          <div class="plc-board-boss-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${bossHp}"><span style="width:${bossHp}%"></span></div>
          <span class="plc-board-boss-num">${bossHp}%</span>
        </div>
        <div class="plc-board-teams">${scoreText}</div>
        <div class="plc-board-grid" style="grid-template-columns:repeat(${size}, 1fr)">${cellHtml}</div>
        <div class="plc-board-status" role="status">${this.winner ? `${escapeHtml(this.winner.winner)} 连成一线获胜！` : `当前队伍：${escapeHtml(current)}，请点击任意空格作答`}</div>
        <div class="plc-board-rewards">${rewardCards.length > 0 ? `奖励卡：${rewardCards.map((card) => escapeHtml(card)).join('、')}` : this.lastReward ? `奖励卡：${escapeHtml(this.lastReward)}` : '连胜奖励卡：尚无'}</div>
        <div class="plc-board-actions">
          <button type="button" class="plc-board-reset">重置棋盘</button>
        </div>
      </div>
    `;
    this.root.querySelector('.plc-board-close')?.addEventListener('click', () => this.close());
    this.root.querySelector('.plc-board-reset')?.addEventListener('click', () => this.resetBoard());
    this.root.querySelectorAll<HTMLButtonElement>('.plc-board-cell').forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = Number(btn.dataset.index);
        if (Number.isInteger(index)) this.claim(index);
      });
    });
  }

  /** 键盘 Esc 关闭（由播放器在打开时转发） */
  handleKey(event: KeyboardEvent): boolean {
    if (!this.open) return false;
    if (event.key === 'Escape') {
      this.close();
      return true;
    }
    return false;
  }

  /** 销毁浮层 */
  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.root.removeEventListener('keydown', this.onKeyDown);
    this.root.remove();
  }
}

/** 简单 HTML 转义 */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}
