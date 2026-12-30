/**
 * 变量引用重映射工具：变量重命名时同步更新条件（含表达式条件）、分支、设置变量动作（含 eval 表达式）、
 * 变量监听 watch、elseActions、题型变量绑定、图表/进度/表格等变量驱动绑定与动态文本模板；
 * 删除变量时清理结构化引用，避免留下无法求值的悬空变量名。
 */

import type { Action, Condition, Interaction, Page, Project, SceneNode } from './types';

/** 转义正则表达式特殊字符 */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 判断表达式中是否引用了指定变量名（按中英文标识符边界匹配） */
function mentionsVariable(expression: string, name: string): boolean {
  if (!name) return false;
  const pattern = new RegExp(`(^|[^A-Za-z0-9_\\u4e00-\\u9fa5])${escapeRegExp(name)}(?=$|[^A-Za-z0-9_\\u4e00-\\u9fa5])`);
  return pattern.test(expression);
}

/** 在表达式内替换变量标识符 */
function replaceVariableIdentifier(expression: string, oldName: string, newName: string): string {
  const pattern = new RegExp(`(^|[^A-Za-z0-9_\\u4e00-\\u9fa5])${escapeRegExp(oldName)}(?=$|[^A-Za-z0-9_\\u4e00-\\u9fa5])`, 'g');
  return expression.replace(pattern, (_match, prefix: string) => `${prefix}${newName}`);
}

/** 重命名动态文本模板中引用的变量（仅处理 {{ ... }} 插值片段） */
export function renameTemplateVariable(text: string, oldName: string, newName: string): string {
  if (!text || !text.includes('{{') || !oldName) return text;
  return text.replace(/\{\{([\s\S]*?)\}\}/g, (full, inner: string) => {
    if (!mentionsVariable(inner, oldName)) return full;
    return `{{${replaceVariableIdentifier(inner, oldName, newName)}}}`;
  });
}

/** 移除动态文本模板中引用已删变量的插值片段：仅变量本身时保留默认值，其余表达式置空 */
export function removeTemplateVariable(text: string, name: string): string {
  if (!text || !text.includes('{{') || !name) return text;
  return text.replace(/\{\{([\s\S]*?)\}\}/g, (full, inner: string) => {
    if (!mentionsVariable(inner, name)) return full;
    const parts = inner.split('|');
    if (parts[0].trim() === name) return parts.slice(1).join('|').trim();
    return '';
  });
}

/** 重命名纯净表达式中的变量标识符（不使用模板插值的绑定字段） */
function renameExpressionString(text: string, oldName: string, newName: string): string {
  if (!text || !mentionsVariable(text, oldName)) return text;
  return replaceVariableIdentifier(text, oldName, newName);
}

interface RefCounter {
  count: number;
}

/** 重命名条件中的变量名与表达式条件 */
function renameCondition(condition: Condition | null | undefined, oldName: string, newName: string, counter: RefCounter): void {
  if (!condition) return;
  let touched = false;
  if (condition.variable === oldName) {
    condition.variable = newName;
    touched = true;
  }
  if (condition.expression && mentionsVariable(condition.expression, oldName)) {
    condition.expression = replaceVariableIdentifier(condition.expression, oldName, newName);
    touched = true;
  }
  if (touched) counter.count += 1;
}

/** 清理引用已删变量的条件（表达式条件移除引用后若为空则清空条件） */
function clearCondition(condition: Condition | null | undefined, name: string, counter: RefCounter): void {
  if (!condition) return;
  let touched = false;
  if (condition.variable === name) {
    condition.variable = '';
    condition.operator = 'falsy';
    condition.value = '';
    touched = true;
  }
  if (condition.expression && mentionsVariable(condition.expression, name)) {
    delete condition.expression;
    if (!condition.variable) {
      condition.operator = 'falsy';
      condition.value = '';
    }
    touched = true;
  }
  if (touched) counter.count += 1;
}

/** 递归重命名动作中的变量引用 */
function renameActions(actions: Action[], oldName: string, newName: string, counter: RefCounter): Action[] {
  for (const action of actions) {
    if (action.type === 'setVariable') {
      let touched = false;
      if (action.name === oldName) {
        action.name = newName;
        touched = true;
      }
      if (action.op === 'eval' && action.value && mentionsVariable(action.value, oldName)) {
        action.value = replaceVariableIdentifier(action.value, oldName, newName);
        touched = true;
      }
      if (touched) counter.count += 1;
    } else if (action.type === 'branch') {
      renameCondition(action.condition, oldName, newName, counter);
      action.then = renameActions(action.then ?? [], oldName, newName, counter);
      action.else = renameActions(action.else ?? [], oldName, newName, counter);
    }
  }
  return actions;
}

/** 递归清理动作中引用已删变量的部分：移除设置该变量的动作并清空分支条件 */
function removeActions(actions: Action[], name: string, counter: RefCounter): Action[] {
  const result: Action[] = [];
  for (const action of actions) {
    if (action.type === 'setVariable') {
      if (action.name === name || (action.op === 'eval' && mentionsVariable(action.value, name))) {
        counter.count += 1;
        continue;
      }
      result.push(action);
    } else if (action.type === 'branch') {
      clearCondition(action.condition, name, counter);
      action.then = removeActions(action.then ?? [], name, counter);
      action.else = removeActions(action.else ?? [], name, counter);
      result.push(action);
    } else {
      result.push(action);
    }
  }
  return result;
}

/** 重命名单条交互中的条件、监听 watch、动作与 elseActions */
function renameInteraction(interaction: Interaction, oldName: string, newName: string, counter: RefCounter): void {
  renameCondition(interaction.condition, oldName, newName, counter);
  if (interaction.event === 'variableChange' && interaction.watch === oldName) {
    interaction.watch = newName;
    counter.count += 1;
  }
  interaction.actions = renameActions(interaction.actions, oldName, newName, counter);
  if (interaction.elseActions && interaction.elseActions.length > 0) {
    interaction.elseActions = renameActions(interaction.elseActions, oldName, newName, counter);
  }
}

/** 清理单条交互中引用已删变量的部分 */
function removeInteraction(interaction: Interaction, name: string, counter: RefCounter): void {
  clearCondition(interaction.condition, name, counter);
  // 被监听变量已删除：监听任意变量，避免残留悬空变量名
  if (interaction.event === 'variableChange' && interaction.watch === name) {
    interaction.watch = '';
    counter.count += 1;
  }
  interaction.actions = removeActions(interaction.actions, name, counter);
  if (interaction.elseActions && interaction.elseActions.length > 0) {
    interaction.elseActions = removeActions(interaction.elseActions, name, counter);
  }
}

/** 遍历节点树并执行变量引用转换 */
function visitNodes(nodes: SceneNode[], visitor: (node: SceneNode) => void): void {
  for (const node of nodes) {
    visitor(node);
    if (node.type === 'group') visitNodes(node.children, visitor);
  }
}

/** 遍历页面与节点上的交互和动态文本 */
function visitPages(project: Project, visitor: (page: Page, node: SceneNode | null) => void): void {
  for (const page of project.pages) {
    visitor(page, null);
    visitNodes(page.nodes, (node) => visitor(page, node));
  }
}

/** 对节点上支持 {{ }} 插值的文本字段逐一应用转换函数（与 expressionBindings 的插值范围保持一致） */
function transformNodeTemplateFields(node: SceneNode, transform: (text: string) => string): void {
  const apply = (field: string): string => {
    const next = transform(field);
    return next;
  };
  switch (node.type) {
    case 'text':
      node.text = apply(node.text);
      break;
    case 'chart':
      node.title = apply(node.title);
      node.categories = node.categories.map(apply);
      for (const series of node.series) series.name = apply(series.name);
      break;
    case 'table':
      node.columns = node.columns.map(apply);
      node.rows = node.rows.map((row) => row.map(apply));
      break;
    case 'progress':
      break;
    case 'hotspot':
      node.label = apply(node.label);
      node.tip = apply(node.tip);
      if (node.foundTip !== undefined) node.foundTip = apply(node.foundTip);
      if (node.wrongTip !== undefined) node.wrongTip = apply(node.wrongTip);
      break;
    case 'quizChoice':
      node.prefix = apply(node.prefix);
      node.question = apply(node.question);
      for (const option of node.options) option.text = apply(option.text);
      break;
    case 'tabs':
      for (const item of node.items) {
        item.label = apply(item.label);
        item.title = apply(item.title);
        item.body = apply(item.body);
      }
      break;
    case 'stepper':
      for (const step of node.steps) {
        step.title = apply(step.title);
        step.desc = apply(step.desc);
      }
      break;
    case 'sortable':
      node.prompt = apply(node.prompt);
      for (const item of node.items) item.text = apply(item.text);
      break;
    case 'fillBlank':
      node.prefix = apply(node.prefix);
      node.question = apply(node.question);
      for (const blank of node.blanks) blank.label = apply(blank.label);
      break;
    case 'matching':
      node.prompt = apply(node.prompt);
      node.leftTitle = apply(node.leftTitle);
      node.rightTitle = apply(node.rightTitle);
      for (const pair of node.pairs) {
        pair.left = apply(pair.left);
        pair.right = apply(pair.right);
      }
      break;
    case 'drawBoard':
      node.title = apply(node.title);
      node.prompt = apply(node.prompt);
      break;
    case 'gameShell':
      node.title = apply(node.title);
      node.prompt = apply(node.prompt);
      break;
    default:
      break;
  }
}

/** 对节点上使用纯表达式绑定的字段应用转换（重命名 / 清理） */
function transformNodeExpressions(node: SceneNode, renameExpr: (expr: string) => string, removeName: string | null): boolean {
  let changed = false;
  if (node.type === 'chart') {
    if (node.categoriesExpr && renameExpr(node.categoriesExpr) !== node.categoriesExpr) {
      node.categoriesExpr = renameExpr(node.categoriesExpr);
      changed = true;
    }
    if (node.categoriesExpr && removeName && mentionsVariable(node.categoriesExpr, removeName)) {
      delete node.categoriesExpr;
      changed = true;
    }
    for (const series of node.series) {
      const expr = series.expr;
      if (!expr) continue;
      if (removeName && mentionsVariable(expr, removeName)) {
        delete series.expr;
        changed = true;
      } else {
        const next = renameExpr(expr);
        if (next !== expr) {
          series.expr = next;
          changed = true;
        }
      }
    }
  } else if (node.type === 'progress' && node.valueExpr) {
    if (removeName && mentionsVariable(node.valueExpr, removeName)) {
      delete node.valueExpr;
      changed = true;
    } else {
      const next = renameExpr(node.valueExpr);
      if (next !== node.valueExpr) {
        node.valueExpr = next;
        changed = true;
      }
    }
  }
  return changed;
}

/** 统计并重命名项目中所有变量引用，返回更新数量 */
export function renameVariableReferences(project: Project, oldName: string, newName: string): number {
  if (!project || !oldName || !newName || oldName === newName) return 0;
  const counter: RefCounter = { count: 0 };
  visitPages(project, (page, node) => {
    const interactions = node ? node.interactions : page.interactions;
    for (const interaction of interactions) renameInteraction(interaction, oldName, newName, counter);
    if (!node) {
      // 段末小结要点与页面级文本同样支持插值
      if (page.section?.points) {
        page.section.points = page.section.points.map((point) => {
          const next = renameTemplateVariable(point, oldName, newName);
          if (next !== point) counter.count += 1;
          return next;
        });
      }
      return;
    }
    if ('variableName' in node && node.variableName === oldName) {
      node.variableName = newName;
      counter.count += 1;
    }
    transformNodeTemplateFields(node, (text) => {
      const next = renameTemplateVariable(text, oldName, newName);
      if (next !== text) counter.count += 1;
      return next;
    });
    if (transformNodeExpressions(node, (expr) => renameExpressionString(expr, oldName, newName), null)) {
      counter.count += 1;
    }
  });
  return counter.count;
}

/** 清理项目中引用已删除变量的结构化绑定、条件、动作与动态文本，返回清理数量 */
export function removeVariableReferences(project: Project, name: string): number {
  if (!project || !name) return 0;
  const counter: RefCounter = { count: 0 };
  visitPages(project, (page, node) => {
    const interactions = node ? node.interactions : page.interactions;
    for (const interaction of interactions) removeInteraction(interaction, name, counter);
    if (!node) {
      if (page.section?.points) {
        page.section.points = page.section.points.map((point) => {
          const next = removeTemplateVariable(point, name);
          if (next !== point) counter.count += 1;
          return next;
        });
      }
      return;
    }
    if ('variableName' in node && node.variableName === name) {
      node.variableName = '';
      counter.count += 1;
    }
    transformNodeTemplateFields(node, (text) => {
      const next = removeTemplateVariable(text, name);
      if (next !== text) counter.count += 1;
      return next;
    });
    if (transformNodeExpressions(node, (expr) => expr, name)) counter.count += 1;
  });
  return counter.count;
}
