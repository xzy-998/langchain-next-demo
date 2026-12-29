import { BUILTIN_SENSITIVE_WORDS_BASE64 } from "./sensitive-words-data.ts";

// 默认自定义敏感词：模型输出中出现时与内置词库一并过滤，可在设置页调整。
export const DEFAULT_CUSTOM_SENSITIVE_WORDS: string[] = ["无头"];

// 过滤命中区间：左闭右开，按字符位置合并后统一替换为 *。
type MatchRange = { start: number; end: number };

// 自动机节点：next 用 Map 存子节点，fail 为失配指针，out 为该节点命中的词条下标。
type Automaton = {
  next: Array<Map<number, number>>;
  fail: number[];
  out: number[][];
  words: string[];
  // 短英文词条需要检查前后是否为字母数字，避免在 JSON、ONLY 等单词内部误命中。
  guarded: boolean[];
};

// 匹配器由自动机与域名集合组成：中文及普通词条走自动机，上万条受限域名按点分标签精确匹配。
type Matcher = {
  automaton: Automaton;
  domains: Set<string>;
};

const PURE_DOMAIN_RE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const ASCII_WORD_RE = /^[\x21-\x7e]+$/;
const DOMAIN_TOKEN_RE = /[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const MAX_CACHED_MATCHERS = 8;

let baseMatcher: Matcher | null = null;
const customMatcherCache = new Map<string, Matcher>();
let activeCustomWords: string[] = DEFAULT_CUSTOM_SENSITIVE_WORDS.slice();
let activeMatcher: Matcher | null = null;

// 解码 Base64 词条（编码方式为 encodeURIComponent 后再 btoa），按逗号拆分为去重词表。
function decodeWordList(base64: string): string[] {
  try {
    const text = decodeURIComponent(atob(base64));
    return Array.from(new Set(text.split(",").map((item) => item.trim()).filter(Boolean)));
  } catch {
    return [];
  }
}

// 内置词库只解码与去重一次：四类普通词条进入自动机，网址类的纯域名词条进入域名集合。
function getBaseMatcher(): Matcher {
  if (baseMatcher) return baseMatcher;
  const words: string[] = [];
  const domains = new Set<string>();
  for (const key of Object.keys(BUILTIN_SENSITIVE_WORDS_BASE64) as Array<keyof typeof BUILTIN_SENSITIVE_WORDS_BASE64>) {
    for (const word of decodeWordList(BUILTIN_SENSITIVE_WORDS_BASE64[key])) {
      if (key === "url" && PURE_DOMAIN_RE.test(word)) domains.add(word.toLowerCase());
      else words.push(word);
    }
  }
  baseMatcher = { automaton: buildAutomaton(Array.from(new Set(words)), true), domains };
  return baseMatcher;
}

// 短英文词条仅按完整词匹配，防止 JS、LY 等片段在 JSON、ONLY 等正常单词内部被替换。
function needsWordBoundary(word: string) {
  return word.length <= 3 && ASCII_WORD_RE.test(word);
}

// 构建 Aho-Corasick 自动机：先建 Trie，再按广度优先补齐失配指针与继承输出词条。
function buildAutomaton(words: string[], guardShortAscii: boolean): Automaton {
  const next: Array<Map<number, number>> = [new Map()];
  const fail: number[] = [0];
  const out: number[][] = [[]];
  const guarded: boolean[] = words.map((word) => guardShortAscii && needsWordBoundary(word));
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index];
    let node = 0;
    for (let offset = 0; offset < word.length; offset += 1) {
      const code = word.charCodeAt(offset);
      let child = next[node].get(code);
      if (child === undefined) {
        child = next.length;
        next[node].set(code, child);
        next.push(new Map());
        fail.push(0);
        out.push([]);
      }
      node = child;
    }
    out[node].push(index);
  }
  const queue: number[] = [];
  for (const child of next[0].values()) {
    fail[child] = 0;
    queue.push(child);
  }
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    for (const [code, child] of next[current]) {
      let fallback = fail[current];
      while (fallback !== 0 && !next[fallback].has(code)) fallback = fail[fallback];
      const target = next[fallback].get(code);
      fail[child] = target !== undefined && target !== child ? target : 0;
      const inherited = out[fail[child]];
      if (inherited.length) out[child] = out[child].concat(inherited);
      queue.push(child);
    }
  }
  return { next, fail, out, words, guarded };
}

// 判断文本码元是否为 ASCII 字母或数字，用于短英文词条的前后边界检查。
function isAsciiAlnum(code: number) {
  return (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

// 在文本上运行自动机，收集所有命中的区间（短英文词条需满足前后非字母数字）。
function collectAutomatonMatches(text: string, automaton: Automaton, matches: MatchRange[]) {
  let node = 0;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    let target: number | undefined;
    while (node !== 0) {
      target = automaton.next[node].get(code);
      if (target !== undefined) break;
      node = automaton.fail[node];
    }
    if (target === undefined) target = automaton.next[0].get(code) ?? 0;
    node = target;
    if (node === 0) continue;
    for (const wordIndex of automaton.out[node]) {
      const start = index - automaton.words[wordIndex].length + 1;
      if (start < 0) continue;
      if (automaton.guarded[wordIndex]) {
        if (start > 0 && isAsciiAlnum(text.charCodeAt(start - 1))) continue;
        if (index + 1 < text.length && isAsciiAlnum(text.charCodeAt(index + 1))) continue;
      }
      matches.push({ start, end: index + 1 });
    }
  }
}

// 扫描文本中的域名形态片段，按点分标签的连续区间匹配受限域名（不区分大小写）。
function collectDomainMatches(text: string, domains: Set<string>, matches: MatchRange[]) {
  DOMAIN_TOKEN_RE.lastIndex = 0;
  let token = DOMAIN_TOKEN_RE.exec(text);
  while (token) {
    const value = token[0];
    const base = token.index;
    const labels = value.split(".");
    const starts: number[] = [];
    let offset = 0;
    for (const label of labels) {
      starts.push(offset);
      offset += label.length + 1;
    }
    for (let left = 0; left < labels.length; left += 1) {
      let candidate = "";
      for (let right = left; right < labels.length; right += 1) {
        candidate = right === left ? labels[right].toLowerCase() : `${candidate}.${labels[right].toLowerCase()}`;
        if (domains.has(candidate)) {
          matches.push({ start: base + starts[left], end: base + starts[right] + labels[right].length });
        }
      }
    }
    token = DOMAIN_TOKEN_RE.exec(text);
  }
}

// 合并重叠或相邻的命中区间，把命中的字符逐个替换为 *。
function maskRanges(text: string, matches: MatchRange[]) {
  matches.sort((left, right) => left.start - right.start || left.end - right.end);
  const merged: MatchRange[] = [];
  for (const match of matches) {
    const last = merged[merged.length - 1];
    if (!last || match.start > last.end) merged.push({ start: match.start, end: match.end });
    else if (match.end > last.end) last.end = match.end;
  }
  let result = "";
  let cursor = 0;
  for (const range of merged) {
    if (range.start > cursor) result += text.slice(cursor, range.start);
    result += "*".repeat(range.end - range.start);
    cursor = range.end;
  }
  if (cursor < text.length) result += text.slice(cursor);
  return result;
}

// 规范化自定义敏感词：支持数组或逗号/换行分隔的文本，去空、去重并保持首次出现顺序。
export function normalizeSensitiveWords(input: unknown): string[] {
  const words: string[] = [];
  const collect = (value: unknown) => {
    if (typeof value !== "string") return;
    for (const piece of value.split(/[\r\n,，;；]+/)) {
      const word = piece.trim();
      if (word) words.push(word);
    }
  };
  if (Array.isArray(input)) input.forEach(collect);
  else collect(input);
  return Array.from(new Set(words));
}

// 设置当前生效的自定义敏感词：同步清空默认匹配器缓存，后续过滤立即使用新词表。
export function setCustomSensitiveWords(input: unknown): string[] {
  activeCustomWords = normalizeSensitiveWords(input);
  activeMatcher = null;
  return activeCustomWords.slice();
}

// 读取当前生效的自定义敏感词副本。
export function getCustomSensitiveWords(): string[] {
  return activeCustomWords.slice();
}

// 取得自定义词表对应的匹配器：未传词表时复用当前生效匹配器，自定义词变化时按内容缓存复用自动机。
function resolveMatcher(customWords?: readonly string[]): Matcher {
  if (customWords === undefined) {
    if (!activeMatcher) activeMatcher = buildMatcher(activeCustomWords);
    return activeMatcher;
  }
  return buildMatcher(normalizeSensitiveWords(Array.from(customWords)));
}

// 把内置词条与自定义词条合并为匹配器；没有自定义词时直接复用内置匹配器。
function buildMatcher(customWords: string[]): Matcher {
  const base = getBaseMatcher();
  if (!customWords.length) return base;
  const extra = Array.from(new Set(customWords));
  const key = extra.slice().sort().join("\n");
  const cached = customMatcherCache.get(key);
  if (cached) return cached;
  const extraWords = extra.filter((word) => !base.automaton.words.includes(word));
  const automaton = buildAutomaton([...base.automaton.words, ...extraWords], true);
  const matcher: Matcher = { automaton, domains: base.domains };
  if (customMatcherCache.size >= MAX_CACHED_MATCHERS) customMatcherCache.clear();
  customMatcherCache.set(key, matcher);
  return matcher;
}

// 过滤文本中的敏感词：默认使用当前生效词表，也可显式传入自定义词表（便于测试与批处理）。
export function maskSensitiveText(text: string, customWords?: readonly string[]): string {
  if (!text) return text;
  const matcher = resolveMatcher(customWords);
  const matches: MatchRange[] = [];
  collectAutomatonMatches(text, matcher.automaton, matches);
  collectDomainMatches(text, matcher.domains, matches);
  if (!matches.length) return text;
  return maskRanges(text, matches);
}

// 判断文本是否命中敏感词（含内置词库与当前或指定自定义词表）。
export function containsSensitiveWords(text: string, customWords?: readonly string[]): boolean {
  if (!text) return false;
  const matcher = resolveMatcher(customWords);
  const matches: MatchRange[] = [];
  collectAutomatonMatches(text, matcher.automaton, matches);
  if (matches.length) return true;
  collectDomainMatches(text, matcher.domains, matches);
  return matches.length > 0;
}

// 深度过滤对象中的全部字符串，并返回是否发生变化：未命中时保留原引用，命中时生成新对象。
export function maskSensitiveDeepWithChange<T>(value: T, customWords?: readonly string[]): { value: T; changed: boolean } {
  if (typeof value === "string") {
    const next = maskSensitiveText(value, customWords);
    return next === value ? { value, changed: false } : { value: next as unknown as T, changed: true };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const result = maskSensitiveDeepWithChange(item, customWords);
      if (result.changed) changed = true;
      return result.value;
    });
    return changed ? { value: next as unknown as T, changed: true } : { value, changed: false };
  }
  if (value && typeof value === "object") {
    let changed = false;
    const next: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      const result = maskSensitiveDeepWithChange(item, customWords);
      if (result.changed) changed = true;
      next[key] = result.value;
    }
    return changed ? { value: next as T, changed: true } : { value, changed: false };
  }
  return { value, changed: false };
}

// 深度过滤对象中的全部字符串，直接返回过滤后的副本。
export function maskSensitiveDeep<T>(value: T, customWords?: readonly string[]): T {
  return maskSensitiveDeepWithChange(value, customWords).value;
}

// 内置词库去重后的词条总数（自动机词条 + 域名集合），供设置页展示。
export function countBuiltinSensitiveWords(): number {
  const base = getBaseMatcher();
  return base.automaton.words.length + base.domains.size;
}
