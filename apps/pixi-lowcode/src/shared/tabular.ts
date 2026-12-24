/**
 * 表格文本解析工具：把 Excel 粘贴内容或 CSV/TSV 文本解析为二维表格，
 * 并提供数值列推断、图表数据转换与表格节点列宽权重估算。
 * 仅做纯文本解析，不执行任何单元格内容。
 */

/** 解析后的表格结构 */
export interface ParsedTable {
  /** 表头名称（已去重并补齐空表头） */
  headers: string[];
  /** 数据行，每行单元格均为字符串且宽度与表头一致 */
  rows: string[][];
  /** 实际使用的分隔符 */
  delimiter: ',' | '\t' | ';';
  /** 数据行数（不含表头） */
  rowCount: number;
  /** 列数 */
  columnCount: number;
}

/** 表格解析选项 */
export interface ParseTableOptions {
  /** 分隔符；'auto' 表示按首行自动探测，默认 'auto' */
  delimiter?: ',' | '\t' | ';' | 'auto';
  /** 首行是否为表头，默认 true */
  hasHeader?: boolean;
  /** 最多保留的数据行数（不含表头），默认 500 */
  maxRows?: number;
  /** 最多保留的列数，默认 30 */
  maxColumns?: number;
}

type Delimiter = ',' | '\t' | ';';

const DEFAULT_MAX_ROWS = 500;
const DEFAULT_MAX_COLUMNS = 30;
const CANDIDATE_DELIMITERS: Delimiter[] = ['\t', ',', ';'];

/** 把数量选项规整为非负整数，非法值回退默认值 */
function resolveLimit(value: number | undefined, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

/** 判断一个已去除首尾空白的字符串能否解析为有限数字 */
function isNumericText(text: string): boolean {
  if (text === '') return false;
  return Number.isFinite(Number(text));
}

/** 把单元格文本转为数字，无法解析时返回 0 */
function toNumericValue(cell: string | undefined): number {
  const value = Number(String(cell ?? '').trim());
  return Number.isFinite(value) ? value : 0;
}

/** 在首条逻辑记录中统计各候选分隔符数量（忽略引号内的字符），返回自动探测结果 */
function detectDelimiter(text: string): Delimiter {
  const counts: Record<Delimiter, number> = { '\t': 0, ',': 0, ';': 0 };
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') i++;
        else inQuotes = false;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      continue;
    }
    if (ch === '\t' || ch === ',' || ch === ';') counts[ch]++;
    if (ch === '\n') break;
  }
  // 优先级：制表符 > 逗号 > 分号（数量相同按优先级取前者）
  if (counts['\t'] > 0 && counts['\t'] >= counts[','] && counts['\t'] >= counts[';']) return '\t';
  if (counts[','] > 0 && counts[','] >= counts[';']) return ',';
  if (counts[';'] > 0) return ';';
  return ',';
}

/** 按分隔符把文本拆成原始记录，支持引号字段、字段内换行与 "" 转义，跳过空行 */
function parseRawRecords(text: string, delimiter: Delimiter, maxRecords: number): string[][] {
  const records: string[][] = [];
  if (maxRecords <= 0) return records;
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let fieldQuoted = false;
  let i = 0;
  const length = text.length;
  while (i < length && records.length < maxRecords) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"' && field.length === 0) {
      inQuotes = true;
      fieldQuoted = true;
      i++;
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = '';
      fieldQuoted = false;
      i++;
      continue;
    }
    if (ch === '\n') {
      row.push(field);
      field = '';
      fieldQuoted = false;
      // 跳过仅含单个空白单元格的空行，保留含逗号的空单元格行
      if (!(row.length === 1 && row[0].trim() === '')) records.push(row);
      row = [];
      i++;
      continue;
    }
    field += ch;
    i++;
  }
  if (records.length < maxRecords && (field.length > 0 || row.length > 0 || fieldQuoted)) {
    row.push(field);
    if (!(row.length === 1 && row[0].trim() === '')) records.push(row);
  }
  return records;
}

/** 把行补齐或截断到指定列数 */
function fitRow(row: string[], columnCount: number): string[] {
  const result: string[] = [];
  for (let col = 0; col < columnCount; col++) {
    result.push(col < row.length ? row[col] : '');
  }
  return result;
}

/** 清洗表头：去除首尾空白，空表头命名为「列N」，重复表头追加 _2、_3 等后缀 */
function normalizeHeaders(rawHeaders: string[], columnCount: number): string[] {
  const used = new Set<string>();
  const headers: string[] = [];
  for (let col = 0; col < columnCount; col++) {
    const base = String(rawHeaders[col] ?? '').trim() || `列${col + 1}`;
    let name = base;
    let suffix = 2;
    while (used.has(name)) {
      name = `${base}_${suffix}`;
      suffix++;
    }
    used.add(name);
    headers.push(name);
  }
  return headers;
}

/**
 * 解析 CSV/TSV/Excel 粘贴文本为表格结构。
 * 自动探测分隔符、跳过空行、按最宽行补空单元格，并对表头去重与补名。
 * 空输入返回空表格结构。
 */
export function parseDelimitedText(input: string, options: ParseTableOptions = {}): ParsedTable {
  const emptyTable: ParsedTable = {
    headers: [],
    rows: [],
    delimiter: ',',
    rowCount: 0,
    columnCount: 0,
  };

  let text = String(input ?? '');
  // 去除 BOM 并统一换行符
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (text.trim() === '') return emptyTable;

  const hasHeader = options.hasHeader !== false;
  const maxRows = resolveLimit(options.maxRows, DEFAULT_MAX_ROWS);
  const maxColumns = resolveLimit(options.maxColumns, DEFAULT_MAX_COLUMNS);
  const delimiter: Delimiter =
    options.delimiter && options.delimiter !== 'auto' ? options.delimiter : detectDelimiter(text);

  // 只解析需要的记录数：表头行 + 最多 maxRows 条数据行
  const maxRecords = hasHeader ? maxRows + 1 : maxRows;
  const records = parseRawRecords(text, delimiter, maxRecords);
  if (records.length === 0) return emptyTable;

  const rawHeader = hasHeader ? (records.shift() ?? []) : [];
  if (rawHeader.length === 0 && records.length === 0) return emptyTable;

  let width = hasHeader ? rawHeader.length : 0;
  for (const row of records) {
    if (row.length > width) width = row.length;
  }
  const columnCount = Math.min(width, maxColumns);
  if (columnCount === 0) return emptyTable;

  const paddedHeader = fitRow(rawHeader, columnCount);
  const headers = hasHeader
    ? normalizeHeaders(paddedHeader, columnCount)
    : Array.from({ length: columnCount }, (_, col) => `列${col + 1}`);
  const rows = records.slice(0, maxRows).map((row) => fitRow(row, columnCount));

  return {
    headers,
    rows,
    delimiter,
    rowCount: rows.length,
    columnCount,
  };
}

/** 判断指定列（忽略空字符串）是否全部可解析为数字，且至少包含 1 个有效数字 */
export function inferColumnNumber(rows: string[][], columnIndex: number): boolean {
  if (!Number.isInteger(columnIndex) || columnIndex < 0) return false;
  let validCount = 0;
  for (const row of rows) {
    const cell = String(row?.[columnIndex] ?? '').trim();
    if (cell === '') continue;
    if (!isNumericText(cell)) return false;
    validCount++;
  }
  return validCount > 0;
}

/**
 * 把表格转换为图表数据：首列作为分类标签或数值序列，其余数值列生成 series。
 * 首列为数值且无文本标签时，分类改用行号「1」「2」…并把首列也纳入 series。
 * 无法解析的数字按 0 处理。
 */
export function tableToChartData(
  table: ParsedTable,
  options: { numericColumnsOnly?: boolean } = {},
): { categories: string[]; series: { name: string; values: number[] }[] } {
  const numericColumnsOnly = options.numericColumnsOnly !== false;
  const { headers, rows } = table;
  if (headers.length === 0 || rows.length === 0) return { categories: [], series: [] };

  const firstColumnNumeric = inferColumnNumber(rows, 0);
  const categories = firstColumnNumeric
    ? rows.map((_, index) => String(index + 1))
    : rows.map((row, index) => {
        const label = String(row[0] ?? '').trim();
        return label || String(index + 1);
      });

  const series: { name: string; values: number[] }[] = [];
  const startColumn = firstColumnNumeric ? 0 : 1;
  for (let col = startColumn; col < headers.length; col++) {
    if (numericColumnsOnly && !inferColumnNumber(rows, col)) continue;
    series.push({
      name: headers[col] || `列${col + 1}`,
      values: rows.map((row) => toNumericValue(row[col])),
    });
  }
  return { categories, series };
}

/** 估算列宽权重：按表头与单元格的最大文本长度线性估算，夹在 0.6~2.5 并保留两位小数 */
function estimateColumnWeight(header: string, rows: string[][], columnIndex: number): number {
  let maxLength = String(header ?? '').length;
  for (const row of rows) {
    const length = String(row[columnIndex] ?? '').length;
    if (length > maxLength) maxLength = length;
  }
  const weight = Math.min(2.5, Math.max(0.6, 0.6 + maxLength * 0.12));
  return Math.round(weight * 100) / 100;
}

/** 把解析后的表格转换为表格节点数据：列头、数据行与每列估算宽度权重 */
export function tableToTableNodeData(table: ParsedTable): {
  columns: string[];
  rows: string[][];
  columnWeights: number[];
} {
  const columns = [...table.headers];
  const rows = table.rows.map((row) => [...row]);
  const columnWeights = columns.map((header, col) => estimateColumnWeight(header, rows, col));
  return { columns, rows, columnWeights };
}
