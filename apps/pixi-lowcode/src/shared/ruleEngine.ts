/**
 * 规则引擎 2.0 纯函数：
 * - 条件求值：expression 非空时优先走安全表达式求值，失败按假处理并可回调告警；
 * - elseActions 与 variableChange 监听匹配；
 * - setVariable 的 set / add / toggle / eval 运算统一计算新值；
 * - 只读变量前缀判定（game. / explore. / scenario. / state. / visited.）。
 * 不依赖 DOM 与运行时状态，编辑器校验与播放器共用。
 */

import { evaluateExpression, isTruthyValue } from './expression';
import type { Action, Condition, Interaction } from './types';

/** 变量读取器：未知变量返回空串 */
export type VariableReader = (name: string) => string;

/** 只读变量前缀：项目动作与外部写入不得改动，也不触发变量监听 */
export const READONLY_VARIABLE_PREFIXES = ['game.', 'explore.', 'scenario.', 'state.', 'visited.'] as const;

/** 判断变量名是否属于运行时只读命名空间 */
export function isReadonlyVariable(name: string): boolean {
  const clean = String(name ?? '');
  return READONLY_VARIABLE_PREFIXES.some((prefix) => clean.startsWith(prefix));
}

/** 把读取器包装成表达式求值器需要的变量表（惰性读取，不复制全量变量） */
export function createLazyVariables(read: VariableReader): Record<string, string> {
  return new Proxy({} as Record<string, string>, {
    get: (_target, prop) => (typeof prop === 'string' ? String(read(prop) ?? '') : undefined),
    has: (_target, prop) => typeof prop === 'string',
    ownKeys: () => [],
    getOwnPropertyDescriptor: () => ({ configurable: true, enumerable: false, value: undefined }),
  });
}

/** 判断字符串变量值是否为真：空串、0、false、off、no 视为假 */
export function isTruthyVariable(value: string): boolean {
  return isTruthyValue(String(value ?? ''));
}

/** 按 variable / operator / value 比较条件（expression 字段不参与） */
export function compareCondition(condition: Condition, read: VariableReader): boolean {
  const current = read(condition.variable);
  const expected = condition.value ?? '';
  switch (condition.operator) {
    case 'eq':
      return current === expected;
    case 'neq':
      return current !== expected;
    case 'gt':
      return Number(current) > Number(expected);
    case 'lt':
      return Number(current) < Number(expected);
    case 'gte':
      return Number(current) >= Number(expected);
    case 'lte':
      return Number(current) <= Number(expected);
    case 'truthy':
      return isTruthyVariable(current);
    case 'falsy':
      return !isTruthyVariable(current);
    default:
      return true;
  }
}

/** 条件求值结果：value 为真假，expressionError 仅在表达式求值失败时给出 */
export interface ConditionEvalResult {
  value: boolean;
  expressionError?: string;
}

/**
 * 统一条件求值：expression 非空时优先求值（失败按 false 并返回错误信息），
 * 否则按 variable / operator / value 比较；空条件视为真。
 */
export function evaluateConditionResult(condition: Condition | null | undefined, read: VariableReader): ConditionEvalResult {
  if (!condition) return { value: true };
  const expression = (condition.expression ?? '').trim();
  if (expression) {
    const result = evaluateExpression(expression, { variables: createLazyVariables(read) });
    if (!result.ok) {
      return { value: false, expressionError: result.error ?? '表达式求值失败' };
    }
    return { value: isTruthyValue(result.value) };
  }
  return { value: compareCondition(condition, read) };
}

/** 条件求值（布尔版）：表达式失败时静默按假处理 */
export function evaluateConditionWith(condition: Condition | null | undefined, read: VariableReader): boolean {
  return evaluateConditionResult(condition, read).value;
}

/** setVariable 支持的全部运算 */
export type SetVariableOp = 'set' | 'add' | 'toggle' | 'eval';

/** 计算 setVariable 动作的新值：eval 失败返回 null（保持原值）并给出错误信息 */
export function computeSetVariableValue(
  op: SetVariableOp,
  current: string,
  operand: string,
  read: VariableReader,
): { value: string | null; error?: string } {
  switch (op) {
    case 'set':
      return { value: operand };
    case 'add': {
      const base = Number(current);
      const delta = Number(operand);
      const result = (Number.isFinite(base) ? base : 0) + (Number.isFinite(delta) ? delta : 0);
      return { value: String(result) };
    }
    case 'toggle':
      return { value: isTruthyVariable(current) ? 'false' : 'true' };
    case 'eval': {
      const result = evaluateExpression(operand, { variables: createLazyVariables(read) });
      if (!result.ok) return { value: null, error: result.error ?? '表达式求值失败' };
      return { value: result.value };
    }
    default:
      return { value: null, error: '未知的变量运算' };
  }
}

/**
 * 计算出一条交互在当前条件下要执行的动作列表：
 * 条件为真执行 actions；条件为假且有 elseActions 时执行 elseActions。
 */
export function pickInteractionActions(interaction: Interaction, read: VariableReader): Action[] {
  const ok = evaluateConditionWith(interaction.condition, read);
  if (ok) return interaction.actions ?? [];
  return interaction.elseActions ?? [];
}

/**
 * 匹配变量监听：从页面交互中筛出 variableChange 且 watch 命中（watch 为空表示任意变量）、
 * 条件为真或带 elseActions 的交互，返回按序应执行的动作列表数组。
 */
export function resolveVariableWatchers(
  interactions: Interaction[],
  changed: Iterable<string>,
  read: VariableReader,
): Action[][] {
  const changedSet = new Set<string>(changed);
  const out: Action[][] = [];
  for (const interaction of interactions) {
    if (!interaction.enabled || interaction.event !== 'variableChange') continue;
    const watch = (interaction.watch ?? '').trim();
    if (watch && !changedSet.has(watch)) continue;
    const actions = pickInteractionActions(interaction, read);
    if (actions.length > 0) out.push(actions);
  }
  return out;
}
