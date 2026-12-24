/**
 * 模板文本工具：插值渲染、变量提取与变量存在性判断。
 * 模板占位符写法为 {{ 表达式 }}，表达式交给 evaluateExpression 安全求值。
 *
 * 规则约定：
 * - 纯文本快速路径：模板不含 '{{' 时直接原样返回。
 * - 转义：'\\{{' 输出字面量 '{{'，不参与求值，也不参与变量提取。
 * - 未闭合的 '{{' 原样保留，其后内容不再解析。
 * - 管道默认值：花括号内容整体形如 `变量名 | 默认文本` 时（左侧为单个简单标识符，
 *   且管道符不是 '||'），按默认值管道处理：变量未定义或为空字符串时输出默认文本，
 *   否则输出变量值；默认文本按字面量处理，不再二次求值，默认文本中可继续包含 '|'。
 * - 其余花括号内容整体作为表达式求值；求值失败时回退输出空字符串。
 */

import { BUILTIN_FUNCTION_NAMES, evaluateExpression } from './expression';

/** 管道默认值形态：简单标识符（允许点号）+ 单个管道符（不是 ||）+ 任意默认文本 */
const SIMPLE_PIPE_PATTERN =
  /^\s*([\p{L}_][\p{L}\p{N}_]*(?:\.[\p{L}_][\p{L}\p{N}_]*)*)\s*\|(?!\|)([\s\S]*)$/u;

/** 表达式内标识符匹配（含带点变量名），用于变量提取 */
const IDENTIFIER_TOKEN_PATTERN = /^[\p{L}_][\p{L}\p{N}_]*(?:\.[\p{L}_][\p{L}\p{N}_]*)*/u;

/** 数字字面量匹配，用于提取时跳过 1e5 这类科学计数法避免误识别其中的 e5 */
const NUMBER_TOKEN_PATTERN = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/;

const RESERVED_WORDS = new Set(['true', 'false']);
const BUILTIN_NAME_SET = new Set<string>(BUILTIN_FUNCTION_NAMES);
const IDENTIFIER_START_PATTERN = /[\p{L}_]/u;

/** 判断字符能否作为标识符首字符（Unicode 字母或下划线） */
function isIdentifierStart(char: string): boolean {
  return IDENTIFIER_START_PATTERN.test(char);
}

/** 解析单个花括号内容：优先按管道默认值处理，否则作为表达式求值；失败回退空字符串 */
function resolveInterpolation(raw: string, variables: Record<string, string>): string {
  const content = raw.trim();
  if (content === '') return '';
  const pipeMatch = SIMPLE_PIPE_PATTERN.exec(content);
  if (pipeMatch) {
    const name = pipeMatch[1];
    const fallback = pipeMatch[2].trim();
    const value = variables[name];
    return value === undefined || value === '' ? fallback : value;
  }
  const result = evaluateExpression(content, { variables });
  return result.ok ? result.value : '';
}

/** 把模板中的 {{ 表达式 }} 占位符替换为求值结果；支持 \{{ 转义与 {{变量|默认值}} 管道默认值 */
export function interpolateText(template: string, variables: Record<string, string>): string {
  const source = String(template ?? '');
  if (!source.includes('{{')) return source;

  const vars = variables ?? {};
  let output = '';
  let index = 0;

  while (index < source.length) {
    // 转义占位符：\{{ 输出字面量 {{
    if (source.startsWith('\\{{', index)) {
      output += '{{';
      index += 3;
      continue;
    }
    if (source.startsWith('{{', index)) {
      const close = source.indexOf('}}', index + 2);
      // 未闭合的原样保留剩余内容
      if (close === -1) {
        output += source.slice(index);
        break;
      }
      const raw = source.slice(index + 2, close);
      output += resolveInterpolation(raw, vars);
      index = close + 2;
      continue;
    }
    output += source[index];
    index += 1;
  }

  return output;
}

/** 按出现顺序去重，把变量名加入结果列表 */
function addVariable(name: string, list: string[], seen: Set<string>): void {
  if (seen.has(name)) return;
  seen.add(name);
  list.push(name);
}

/** 从单个花括号内容中收集变量名：管道只取左侧变量，表达式内排除函数名与 true/false */
function collectVariablesFromContent(content: string, list: string[], seen: Set<string>): void {
  const trimmed = content.trim();
  if (trimmed === '') return;

  const pipeMatch = SIMPLE_PIPE_PATTERN.exec(trimmed);
  if (pipeMatch) {
    addVariable(pipeMatch[1], list, seen);
    return;
  }

  let index = 0;
  while (index < trimmed.length) {
    const char = trimmed[index];

    // 跳过字符串字面量，避免把字符串内容当成变量
    if (char === '"' || char === "'") {
      const quote = char;
      index += 1;
      while (index < trimmed.length) {
        if (trimmed[index] === '\\') {
          index += 2;
          continue;
        }
        if (trimmed[index] === quote) {
          index += 1;
          break;
        }
        index += 1;
      }
      continue;
    }

    if (isIdentifierStart(char)) {
      const match = IDENTIFIER_TOKEN_PATTERN.exec(trimmed.slice(index));
      if (!match) {
        index += 1;
        continue;
      }
      const name = match[0];
      index += name.length;
      let lookahead = index;
      while (lookahead < trimmed.length && /\s/.test(trimmed[lookahead])) lookahead += 1;
      const isFunctionCall = trimmed[lookahead] === '(';
      if (!isFunctionCall && !RESERVED_WORDS.has(name) && !BUILTIN_NAME_SET.has(name)) {
        addVariable(name, list, seen);
      }
      continue;
    }

    // 跳过数字字面量，避免把科学计数法中的 e 误当成变量
    if (/[0-9]/.test(char) || (char === '.' && /[0-9]/.test(trimmed[index + 1] ?? ''))) {
      const match = NUMBER_TOKEN_PATTERN.exec(trimmed.slice(index));
      index += match ? match[0].length : 1;
      continue;
    }

    index += 1;
  }
}

/** 提取模板中引用的变量名（按出现顺序去重，忽略转义占位符、函数名、true/false 与字符串内容） */
export function extractTemplateVariables(template: string): string[] {
  const source = String(template ?? '');
  if (!source.includes('{{')) return [];

  const result: string[] = [];
  const seen = new Set<string>();
  let index = 0;

  while (index < source.length) {
    if (source.startsWith('\\{{', index)) {
      index += 3;
      continue;
    }
    if (source.startsWith('{{', index)) {
      const close = source.indexOf('}}', index + 2);
      if (close === -1) break;
      collectVariablesFromContent(source.slice(index + 2, close), result, seen);
      index = close + 2;
      continue;
    }
    index += 1;
  }

  return result;
}

/** 判断模板中是否引用了变量 */
export function hasTemplateVariables(template: string): boolean {
  return extractTemplateVariables(template).length > 0;
}
