// 暂停面板层级回归测试：牌组战斗按 Esc 打开暂停菜单时，暂停层必须盖在牌组全屏遮罩之上，
// 同时保持在结算、标题、图鉴与开场面板之下。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const testsDir = path.dirname(fileURLToPath(import.meta.url));
function source(relative) {
  return fs.readFileSync(path.resolve(testsDir, '..', relative), 'utf8');
}

test('暂停面板位于牌组/赌桌/背包之上、结算与图鉴之下，牌组按 Esc 可打开并恢复', () => {
  const ui = source('src/game/ui.ts');
  const start = ui.indexOf('this.root.addChild(');
  assert.ok(start > 0, 'ui.ts 应包含根节点挂载列表');
  const block = ui.slice(start, ui.indexOf(');', start));
  const roots = ['hudRoot', 'levelupRoot', 'choiceRoot', 'gambleRoot', 'deckRoot', 'inventoryRoot', 'pauseRoot', 'endRoot', 'titleRoot', 'codexRoot', 'introRoot'];
  const indexOf = (name) => {
    const pos = block.indexOf(`this.${name},`);
    assert.ok(pos >= 0, `根节点列表缺少 ${name}`);
    return pos;
  };
  const pause = indexOf('pauseRoot');
  for (const below of ['hudRoot', 'levelupRoot', 'choiceRoot', 'gambleRoot', 'deckRoot', 'inventoryRoot']) {
    assert.ok(pause > indexOf(below), `pauseRoot 应位于 ${below} 之上，否则会被其全屏遮罩挡住`);
  }
  for (const above of ['endRoot', 'titleRoot', 'codexRoot', 'introRoot']) {
    assert.ok(pause < indexOf(above), `pauseRoot 应位于 ${above} 之下`);
  }

  const game = source('src/game/game.ts');
  const deckBranch = game.slice(game.indexOf("if (this.state === 'deck') {"), game.indexOf("if (this.state === 'codex') {"));
  assert.ok(deckBranch.includes("matchesActionKey(code, 'pause', prefs)") && deckBranch.includes('this.openPause()'), '牌组状态按暂停键应打开暂停菜单');
  assert.ok(deckBranch.indexOf('this.openPause()') < deckBranch.indexOf('this.handleDeckKey(code)'), '暂停键优先于牌组操作键处理');
  const resume = game.slice(game.indexOf('resumeGame(): void'), game.indexOf('resumeGame(): void') + 700);
  assert.ok(resume.includes("if (target === 'deck') this.refreshDeckView()"), '从暂停恢复牌组时应刷新牌组面板');
});
