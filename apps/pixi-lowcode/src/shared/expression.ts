/**
 * 安全表达式求值器：词法分析 + 递归下降语法树 + 求值，全程不使用 eval / new Function。
 *
 * 支持语法：
 * - 数字字面量（整数、小数、科学计数法、前导小数点如 .5）
 * - 单双引号字符串（支持 \n \t \r \\ 与引号转义）
 * - 布尔字面量 true / false
 * - 变量名：ASCII 字母、下划线、中文等 Unicode 字母与数字；允许点号表示“带点变量名”
 *   （例如 user.score 会直接读取 variables['user.score']，不做嵌套对象访问）
 * - 括号、一元 + - !、算术 + - * / % ^（^ 右结合）、比较 == != > < >= <=
 * - 逻辑 && ||（短路并返回操作数）、三元 ? :
 * - 内置函数：abs, round, floor, ceil, sqrt, pow, min, max, clamp, len, upper, lower, concat, if
 *
 * 语义约定：
 * - 未定义变量按空字符串 '' 处理；算术运算中非数字字符串（含空串）按 0 处理。
 * - 加法 +：两侧都能解析为数字时做数值加法；否则只要有一侧是非数字字符串就做字符串拼接。
 * - 比较：两侧都能解析为数字时按数值比较，否则按字符串比较（保证 undefined 不会误判大于数字）。
 * - 逻辑 && / || 短路求值并返回命中的操作数；! 与三元条件按 isTruthyValue 判定。
 * - if 函数惰性求值：只计算命中的分支，未命中分支中的除零不会报错。
 * - 除数为 0（除法与取模）返回 ok:false 与中文错误，不返回 Infinity。
 * - 结果格式化：整数不带小数点；小数按 10 位有效数字舍入以消除浮点尾差（0.1+0.2 → "0.3"）；
 *   布尔输出 'true' / 'false'。
 */

export interface ExpressionContext {
  /** 可用变量表，值统一为字符串 */
  variables: Record<string, string>;
}

export interface ExpressionResult {
  /** 求值是否成功 */
  ok: boolean;
  /** 格式化后的字符串结果；失败时为空字符串 */
  value: string;
  /** 仅当结果为数值时给出（已按 10 位有效数字归一化） */
  number?: number;
  /** 失败时的中文错误描述 */
  error?: string;
}

/** 表达式内部值类型：数字、字符串或布尔 */
type Value = number | string | boolean;

/** 内置函数参数个数范围 */
interface BuiltinSpec {
  minArgs: number;
  maxArgs: number;
}

const BUILTIN_SPECS: Record<string, BuiltinSpec> = {
  abs: { minArgs: 1, maxArgs: 1 },
  round: { minArgs: 1, maxArgs: 2 },
  floor: { minArgs: 1, maxArgs: 1 },
  ceil: { minArgs: 1, maxArgs: 1 },
  sqrt: { minArgs: 1, maxArgs: 1 },
  pow: { minArgs: 2, maxArgs: 2 },
  min: { minArgs: 1, maxArgs: Number.POSITIVE_INFINITY },
  max: { minArgs: 1, maxArgs: Number.POSITIVE_INFINITY },
  clamp: { minArgs: 3, maxArgs: 3 },
  len: { minArgs: 1, maxArgs: 1 },
  upper: { minArgs: 1, maxArgs: 1 },
  lower: { minArgs: 1, maxArgs: 1 },
  concat: { minArgs: 0, maxArgs: Number.POSITIVE_INFINITY },
  if: { minArgs: 3, maxArgs: 3 },
};

/** 内置函数名列表，供模板变量提取排除函数名使用 */
export const BUILTIN_FUNCTION_NAMES: readonly string[] = Object.keys(BUILTIN_SPECS);

/** 空串、0、false、off、no、null、undefined 及其大小写变体视为假 */
const FALSY_STRINGS = new Set(['0', 'false', 'off', 'no', 'null', 'undefined']);

const IDENT_START_PATTERN = /[\p{L}_]/u;
const IDENT_PART_PATTERN = /[\p{L}\p{N}_]/u;
const NUMBER_PATTERN = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/;

const TWO_CHAR_OPERATORS = ['==', '!=', '>=', '<=', '&&', '||'];
const ONE_CHAR_OPERATORS = '+-*/%^()!,?:<>';

/** 表达式解析或求值过程中的内部错误（对外统一捕获并转为 ExpressionResult） */
class ExpressionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ExpressionError';
  }
}

/** 判断字符能否作为标识符首字符（Unicode 字母或下划线） */
function isIdentifierStart(char: string): boolean {
  return IDENT_START_PATTERN.test(char);
}

/** 判断字符能否作为标识符后续字符（Unicode 字母、数字或下划线） */
function isIdentifierPart(char: string): boolean {
  return IDENT_PART_PATTERN.test(char);
}

type TokenType = 'number' | 'string' | 'identifier' | 'operator' | 'eof';

interface Token {
  type: TokenType;
  /** 原始文本或运算符文本 */
  value: string;
  /** 数字字面量的数值（仅 number 类型） */
  numberValue?: number;
  /** 在表达式字符串中的起始下标 */
  pos: number;
}

/** 把表达式源码切分为词法单元；遇到非法字符或未闭合字符串时抛出内部错误 */
function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const length = source.length;
  let index = 0;

  while (index < length) {
    const char = source[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    const start = index;

    // 数字字面量
    if (/[0-9]/.test(char) || (char === '.' && /[0-9]/.test(source[index + 1] ?? ''))) {
      const match = NUMBER_PATTERN.exec(source.slice(index));
      if (!match) {
        throw new ExpressionError(`意外的字符 "${char}"（第 ${start + 1} 个字符）`);
      }
      const raw = match[0];
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) {
        throw new ExpressionError(`数字字面量超出范围："${raw}"`);
      }
      tokens.push({ type: 'number', value: raw, numberValue: parsed, pos: start });
      index += raw.length;
      continue;
    }

    // 字符串字面量
    if (char === '"' || char === "'") {
      const quote = char;
      let value = '';
      let closed = false;
      index += 1;
      while (index < length) {
        const current = source[index];
        if (current === '\\') {
          const next = source[index + 1];
          if (next === undefined) {
            throw new ExpressionError(`字符串未闭合（第 ${start + 1} 个字符）`);
          }
          if (next === 'n') value += '\n';
          else if (next === 't') value += '\t';
          else if (next === 'r') value += '\r';
          else if (next === '\\') value += '\\';
          else if (next === quote) value += quote;
          else value += next;
          index += 2;
          continue;
        }
        if (current === quote) {
          closed = true;
          index += 1;
          break;
        }
        value += current;
        index += 1;
      }
      if (!closed) {
        throw new ExpressionError(`字符串未闭合（第 ${start + 1} 个字符）`);
      }
      tokens.push({ type: 'string', value, pos: start });
      continue;
    }

    // 标识符或变量名（支持中文等 Unicode 标识符与 user.score 这类带点变量名）
    if (isIdentifierStart(char)) {
      let end = index + 1;
      while (end < length) {
        const current = source[end];
        if (isIdentifierPart(current)) {
          end += 1;
          continue;
        }
        if (current === '.' && end + 1 < length && isIdentifierStart(source[end + 1])) {
          end += 1;
          continue;
        }
        break;
      }
      tokens.push({ type: 'identifier', value: source.slice(index, end), pos: start });
      index = end;
      continue;
    }

    // 运算符：先匹配双字符运算符
    const two = source.slice(index, index + 2);
    if (TWO_CHAR_OPERATORS.includes(two)) {
      tokens.push({ type: 'operator', value: two, pos: start });
      index += 2;
      continue;
    }
    if (ONE_CHAR_OPERATORS.includes(char)) {
      tokens.push({ type: 'operator', value: char, pos: start });
      index += 1;
      continue;
    }

    throw new ExpressionError(`意外的字符 "${char}"（第 ${start + 1} 个字符）`);
  }

  tokens.push({ type: 'eof', value: '', pos: length });
  return tokens;
}

interface NumberNode {
  type: 'number';
  value: number;
}

interface StringNode {
  type: 'string';
  value: string;
}

interface BooleanNode {
  type: 'boolean';
  value: boolean;
}

interface VariableNode {
  type: 'variable';
  name: string;
}

interface UnaryNode {
  type: 'unary';
  op: '+' | '-' | '!';
  operand: AstNode;
}

interface BinaryNode {
  type: 'binary';
  op: string;
  left: AstNode;
  right: AstNode;
}

interface ConditionalNode {
  type: 'conditional';
  test: AstNode;
  consequent: AstNode;
  alternate: AstNode;
}

interface CallNode {
  type: 'call';
  name: string;
  args: AstNode[];
}

type AstNode =
  | NumberNode
  | StringNode
  | BooleanNode
  | VariableNode
  | UnaryNode
  | BinaryNode
  | ConditionalNode
  | CallNode;

/** 生成内置函数参数个数不符合要求时的中文错误信息 */
function arityErrorMessage(name: string, spec: BuiltinSpec): string {
  if (spec.minArgs === spec.maxArgs) {
    return `函数 ${name} 需要 ${spec.minArgs} 个参数`;
  }
  if (spec.maxArgs === Number.POSITIVE_INFINITY) {
    return `函数 ${name} 至少需要 ${spec.minArgs} 个参数`;
  }
  return `函数 ${name} 需要 ${spec.minArgs}~${spec.maxArgs} 个参数`;
}

/** 递归下降解析器：按优先级从低到高解析三元、逻辑、比较、加减、乘除、一元、幂与基本项 */
class Parser {
  private readonly tokens: Token[];
  private index = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  /** 解析完整表达式并确认没有多余内容 */
  parse(): AstNode {
    const node = this.parseTernary();
    const rest = this.peek();
    if (rest.type !== 'eof') {
      throw new ExpressionError(`表达式在 "${rest.value}" 处存在多余内容（第 ${rest.pos + 1} 个字符）`);
    }
    return node;
  }

  private peek(): Token {
    return this.tokens[this.index];
  }

  private advance(): Token {
    const token = this.tokens[this.index];
    this.index += 1;
    return token;
  }

  private checkOperator(...operators: string[]): boolean {
    const token = this.peek();
    return token.type === 'operator' && operators.includes(token.value);
  }

  private matchOperator(...operators: string[]): Token | null {
    if (this.checkOperator(...operators)) return this.advance();
    return null;
  }

  /** 三元表达式：条件 ? 真分支 : 假分支（右结合） */
  private parseTernary(): AstNode {
    const test = this.parseLogicalOr();
    if (this.matchOperator('?')) {
      const consequent = this.parseTernary();
      if (!this.matchOperator(':')) {
        const current = this.peek();
        if (current.type === 'eof') {
          throw new ExpressionError('三元表达式缺少 ":"');
        }
        throw new ExpressionError(`三元表达式缺少 ":"（第 ${current.pos + 1} 个字符）`);
      }
      const alternate = this.parseTernary();
      return { type: 'conditional', test, consequent, alternate };
    }
    return test;
  }

  /** 逻辑或 ||（左结合） */
  private parseLogicalOr(): AstNode {
    let left = this.parseLogicalAnd();
    for (let op = this.matchOperator('||'); op; op = this.matchOperator('||')) {
      left = { type: 'binary', op: op.value, left, right: this.parseLogicalAnd() };
    }
    return left;
  }

  /** 逻辑与 &&（左结合） */
  private parseLogicalAnd(): AstNode {
    let left = this.parseComparison();
    for (let op = this.matchOperator('&&'); op; op = this.matchOperator('&&')) {
      left = { type: 'binary', op: op.value, left, right: this.parseComparison() };
    }
    return left;
  }

  /** 比较运算 == != > < >= <=（左结合） */
  private parseComparison(): AstNode {
    let left = this.parseAdditive();
    for (
      let op = this.matchOperator('==', '!=', '>', '<', '>=', '<=');
      op;
      op = this.matchOperator('==', '!=', '>', '<', '>=', '<=')
    ) {
      left = { type: 'binary', op: op.value, left, right: this.parseAdditive() };
    }
    return left;
  }

  /** 加减运算（左结合） */
  private parseAdditive(): AstNode {
    let left = this.parseMultiplicative();
    for (
      let op = this.matchOperator('+', '-');
      op;
      op = this.matchOperator('+', '-')
    ) {
      left = { type: 'binary', op: op.value, left, right: this.parseMultiplicative() };
    }
    return left;
  }

  /** 乘除取模运算（左结合） */
  private parseMultiplicative(): AstNode {
    let left = this.parseUnary();
    for (
      let op = this.matchOperator('*', '/', '%');
      op;
      op = this.matchOperator('*', '/', '%')
    ) {
      left = { type: 'binary', op: op.value, left, right: this.parseUnary() };
    }
    return left;
  }

  /** 一元运算 + - !，优先级高于乘除、低于幂运算的指数位 */
  private parseUnary(): AstNode {
    if (this.checkOperator('+', '-', '!')) {
      const op = this.advance().value as '+' | '-' | '!';
      return { type: 'unary', op, operand: this.parseUnary() };
    }
    return this.parsePower();
  }

  /** 幂运算 ^（右结合，指数允许一元符号，如 2 ^ -1） */
  private parsePower(): AstNode {
    const base = this.parsePrimary();
    if (this.matchOperator('^')) {
      const exponent = this.parseUnary();
      return { type: 'binary', op: '^', left: base, right: exponent };
    }
    return base;
  }

  /** 基本项：字面量、变量、函数调用、括号表达式 */
  private parsePrimary(): AstNode {
    const token = this.advance();

    if (token.type === 'number') {
      return { type: 'number', value: token.numberValue ?? 0 };
    }
    if (token.type === 'string') {
      return { type: 'string', value: token.value };
    }
    if (token.type === 'identifier') {
      if (token.value === 'true' || token.value === 'false') {
        return { type: 'boolean', value: token.value === 'true' };
      }
      if (this.matchOperator('(')) {
        const spec = BUILTIN_SPECS[token.value];
        if (!spec) {
          throw new ExpressionError(`未知函数：${token.value}`);
        }
        const args: AstNode[] = [];
        if (!this.matchOperator(')')) {
          do {
            args.push(this.parseTernary());
          } while (this.matchOperator(','));
          if (!this.matchOperator(')')) {
            const current = this.peek();
            if (current.type === 'eof') {
              throw new ExpressionError('缺少右括号 ")"');
            }
            throw new ExpressionError(`参数列表缺少 ")" 或 ","（第 ${current.pos + 1} 个字符）`);
          }
        }
        if (args.length < spec.minArgs || args.length > spec.maxArgs) {
          throw new ExpressionError(arityErrorMessage(token.value, spec));
        }
        return { type: 'call', name: token.value, args };
      }
      return { type: 'variable', name: token.value };
    }
    if (token.type === 'operator' && token.value === '(') {
      const expression = this.parseTernary();
      if (!this.matchOperator(')')) {
        const current = this.peek();
        if (current.type === 'eof') {
          throw new ExpressionError('缺少右括号 ")"');
        }
        throw new ExpressionError(`缺少右括号 ")"（第 ${current.pos + 1} 个字符）`);
      }
      return expression;
    }
    if (token.type === 'eof') {
      throw new ExpressionError('表达式不完整');
    }
    throw new ExpressionError(`意外的符号 "${token.value}"（第 ${token.pos + 1} 个字符）`);
  }
}

/** 把内部值转成数值：非数字字符串（含空串）按 0 处理 */
function toNumber(value: Value): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'boolean') return value ? 1 : 0;
  const trimmed = value.trim();
  if (trimmed === '') return 0;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** 判断字符串是否为可解析的非空数字字符串 */
function isNumericString(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') return false;
  return Number.isFinite(Number(trimmed));
}

/** 比较运算中判断值是否按数值参与比较（数字或数字字符串，布尔不参与） */
function isNumericLike(value: Value): boolean {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return false;
  return isNumericString(value);
}

/** 加法运算中判断值是否可以按数字相加（数字、布尔与数字字符串） */
function canBeNumeric(value: Value): boolean {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  return isNumericString(value);
}

/** 确保数值结果有限，避免出现 Infinity / NaN */
function ensureFinite(value: number): number {
  if (!Number.isFinite(value)) {
    throw new ExpressionError('计算结果不是有效数字');
  }
  return value;
}

/** 把浮点数按 10 位有效数字归一化，消除 0.1+0.2 这类尾差 */
function normalizeNumber(value: number): number {
  if (!Number.isFinite(value)) return value;
  if (value === 0) return 0;
  if (Number.isInteger(value)) return value;
  const rounded = Number(value.toPrecision(10));
  return rounded === 0 ? 0 : rounded;
}

/** 把内部值格式化为输出字符串 */
function formatValue(value: Value): string {
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(normalizeNumber(value));
  return value;
}

/** 数值比较（l 与 r 均为数字） */
function compareNumbers(left: number, right: number, op: string): boolean {
  switch (op) {
    case '==':
      return left === right;
    case '!=':
      return left !== right;
    case '>':
      return left > right;
    case '<':
      return left < right;
    case '>=':
      return left >= right;
    case '<=':
      return left <= right;
    default:
      return false;
  }
}

/** 字符串比较（两侧无法都解析为数字时使用） */
function compareStrings(left: string, right: string, op: string): boolean {
  switch (op) {
    case '==':
      return left === right;
    case '!=':
      return left !== right;
    case '>':
      return left > right;
    case '<':
      return left < right;
    case '>=':
      return left >= right;
    case '<=':
      return left <= right;
    default:
      return false;
  }
}

/** 按“两侧都能解析为数字则数值比较，否则字符串比较”的规则执行比较 */
function compareValues(left: Value, right: Value, op: string): boolean {
  if (isNumericLike(left) && isNumericLike(right)) {
    return compareNumbers(Number(left), Number(right), op);
  }
  return compareStrings(formatValue(left), formatValue(right), op);
}

/** 执行内置函数（if 的惰性求值在 evaluateNode 中提前处理） */
function applyBuiltin(name: string, args: Value[]): Value {
  switch (name) {
    case 'abs':
      return ensureFinite(Math.abs(toNumber(args[0])));
    case 'round': {
      const base = toNumber(args[0]);
      const digits = args.length > 1 ? Math.max(0, Math.min(10, Math.trunc(toNumber(args[1])))) : 0;
      if (digits === 0) return ensureFinite(Math.round(base));
      const factor = 10 ** digits;
      return ensureFinite(Math.round(base * factor) / factor);
    }
    case 'floor':
      return ensureFinite(Math.floor(toNumber(args[0])));
    case 'ceil':
      return ensureFinite(Math.ceil(toNumber(args[0])));
    case 'sqrt': {
      const value = toNumber(args[0]);
      if (value < 0) throw new ExpressionError('负数不能开平方');
      return ensureFinite(Math.sqrt(value));
    }
    case 'pow':
      return ensureFinite(Math.pow(toNumber(args[0]), toNumber(args[1])));
    case 'min':
      return ensureFinite(Math.min(...args.map(toNumber)));
    case 'max':
      return ensureFinite(Math.max(...args.map(toNumber)));
    case 'clamp': {
      const value = toNumber(args[0]);
      const low = toNumber(args[1]);
      const high = toNumber(args[2]);
      return ensureFinite(Math.min(Math.max(value, low), high));
    }
    case 'len':
      return formatValue(args[0]).length;
    case 'upper':
      return formatValue(args[0]).toUpperCase();
    case 'lower':
      return formatValue(args[0]).toLowerCase();
    case 'concat':
      return args.map(formatValue).join('');
    case 'if':
      return isTruthyValue(args[0]) ? args[1] : args[2];
    default:
      throw new ExpressionError(`未知函数：${name}`);
  }
}

/** 递归求值语法树节点 */
function evaluateNode(node: AstNode, context: ExpressionContext): Value {
  switch (node.type) {
    case 'number':
      return node.value;
    case 'string':
      return node.value;
    case 'boolean':
      return node.value;
    case 'variable': {
      const raw = context.variables?.[node.name];
      return raw === undefined ? '' : String(raw);
    }
    case 'unary': {
      const value = evaluateNode(node.operand, context);
      if (node.op === '!') return !isTruthyValue(value);
      if (node.op === '-') return ensureFinite(-toNumber(value));
      return ensureFinite(toNumber(value));
    }
    case 'conditional': {
      const test = evaluateNode(node.test, context);
      return isTruthyValue(test)
        ? evaluateNode(node.consequent, context)
        : evaluateNode(node.alternate, context);
    }
    case 'call': {
      if (node.name === 'if') {
        const condition = evaluateNode(node.args[0], context);
        return isTruthyValue(condition)
          ? evaluateNode(node.args[1], context)
          : evaluateNode(node.args[2], context);
      }
      const args = node.args.map((arg) => evaluateNode(arg, context));
      return applyBuiltin(node.name, args);
    }
    case 'binary': {
      if (node.op === '&&') {
        const left = evaluateNode(node.left, context);
        return isTruthyValue(left) ? evaluateNode(node.right, context) : left;
      }
      if (node.op === '||') {
        const left = evaluateNode(node.left, context);
        return isTruthyValue(left) ? left : evaluateNode(node.right, context);
      }
      const left = evaluateNode(node.left, context);
      const right = evaluateNode(node.right, context);
      switch (node.op) {
        case '+': {
          if (canBeNumeric(left) && canBeNumeric(right)) {
            return ensureFinite(toNumber(left) + toNumber(right));
          }
          return formatValue(left) + formatValue(right);
        }
        case '-':
          return ensureFinite(toNumber(left) - toNumber(right));
        case '*':
          return ensureFinite(toNumber(left) * toNumber(right));
        case '/': {
          const divisor = toNumber(right);
          if (divisor === 0) throw new ExpressionError('除数不能为 0');
          return ensureFinite(toNumber(left) / divisor);
        }
        case '%': {
          const divisor = toNumber(right);
          if (divisor === 0) throw new ExpressionError('除数不能为 0');
          return ensureFinite(toNumber(left) % divisor);
        }
        case '^':
          return ensureFinite(Math.pow(toNumber(left), toNumber(right)));
        case '==':
        case '!=':
        case '>':
        case '<':
        case '>=':
        case '<=':
          return compareValues(left, right, node.op);
        default:
          throw new ExpressionError(`未知运算符：${node.op}`);
      }
    }
    default:
      throw new ExpressionError('表达式结构无效');
  }
}

/** 判断字符串、布尔或数字在条件判断中的真假：空串、0、false、off、no、null、undefined 为假 */
export function isTruthyValue(value: string | boolean | number): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0 && !Number.isNaN(value);
  const normalized = value.trim().toLowerCase();
  if (normalized === '') return false;
  if (FALSY_STRINGS.has(normalized)) return false;
  if (Number(normalized) === 0) return false;
  return true;
}

/** 安全求值表达式，返回格式化字符串结果与可选数值；语法或计算错误以 ok:false 与中文 error 返回，不抛异常 */
export function evaluateExpression(expression: string, context: ExpressionContext): ExpressionResult {
  const source = String(expression ?? '').trim();
  if (source === '') {
    return { ok: false, value: '', error: '表达式不能为空' };
  }
  try {
    const tokens = tokenize(source);
    const ast = new Parser(tokens).parse();
    const variables = context?.variables ?? {};
    const result = evaluateNode(ast, { variables });
    const value = formatValue(result);
    if (typeof result === 'number') {
      return { ok: true, value, number: normalizeNumber(result) };
    }
    return { ok: true, value };
  } catch (error) {
    const message = error instanceof Error && error.message ? error.message : '表达式求值失败';
    return { ok: false, value: '', error: message };
  }
}
