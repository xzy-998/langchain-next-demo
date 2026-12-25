/**
 * 变量引用重映射工具：变量重命名时同步更新条件、分支、设置变量动作、题型变量绑定与动态文本模板；
 * 删除变量时清理结构化引用，避免留下无法求值的悬空变量名。
 */

import type { Action, Condition, Page, Project, SceneNode } from './types';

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

interface RefCounter {
  count: number;
}

/** 重命名条件中的变量名 */
function renameCondition(condition: Condition | null | undefined, oldName: string, newName: string, counter: RefCounter): void {
  if (!condition || condition.variable !== oldName) return;
  condition.variable = newName;
  counter.count += 1;
}

/** 清理引用已删变量的条件 */
function clearCondition(condition: Condition | null | undefined, name: string, counter: RefCounter): void {
  if (!condition || condition.variable !== name) return;
  condition.variable = '';
  condition.operator = 'falsy';
  condition.value = '';
  counter.count += 1;
}

/** 递归重命名动作中的变量引用；返回是否保留该动作（setVariable 删除变量时可移除） */
function renameActions(actions: Action[], oldName: string, newName: string, counter: RefCounter): Action[] {
  const result: Action[] = [];
  for (const action of actions) {
    if (action.type === 'setVariable') {
      if (action.name === oldName) {
        action.name = newName;
        counter.count += 1;
      }
      result.push(action);
    } else if (action.type === 'branch') {
      renameCondition(action.condition, oldName, newName, counter);
      action.then = renameActions(action.then ?? [], oldName, newName, counter);
      action.else = renameActions(action.else ?? [], oldName, newName, counter);
      result.push(action);
    } else {
      result.push(action);
    }
  }
  return result;
}

/** 递归清理动作中引用已删变量的部分：移除设置该变量的动作并清空分支条件 */
function removeActions(actions: Action[], name: string, counter: RefCounter): Action[] {
  const result: Action[] = [];
  for (const action of actions) {
    if (action.type === 'setVariable') {
      if (action.name === name) {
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

/** 统计并重命名项目中所有变量引用，返回更新数量 */
export function renameVariableReferences(project: Project, oldName: string, newName: string): number {
  if (!project || !oldName || !newName || oldName === newName) return 0;
  const counter: RefCounter = { count: 0 };
  visitPages(project, (page, node) => {
    const interactions = node ? node.interactions : page.interactions;
    for (const interaction of interactions) {
      renameCondition(interaction.condition, oldName, newName, counter);
      interaction.actions = renameActions(interaction.actions, oldName, newName, counter);
    }
    if (!node) return;
    if ('variableName' in node && node.variableName === oldName) {
      node.variableName = newName;
      counter.count += 1;
    }
    if (node.type === 'text') {
      const next = renameTemplateVariable(node.text, oldName, newName);
      if (next !== node.text) {
        node.text = next;
        counter.count += 1;
      }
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
    for (const interaction of interactions) {
      clearCondition(interaction.condition, name, counter);
      interaction.actions = removeActions(interaction.actions, name, counter);
    }
    if (!node) return;
    if ('variableName' in node && node.variableName === name) {
      node.variableName = '';
      counter.count += 1;
    }
    if (node.type === 'text') {
      const next = removeTemplateVariable(node.text, name);
      if (next !== node.text) {
        node.text = next;
        counter.count += 1;
      }
    }
  });
  return counter.count;
}
