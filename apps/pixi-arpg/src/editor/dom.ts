// 低代码工坊通用 DOM 构建与表单控件辅助方法。

// 创建带类名与可选文本的元素节点。
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// 批量向容器追加子节点，自动忽略空值。
export function append(parent: HTMLElement, ...children: Array<Node | string | null | undefined | false>): void {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child);
  }
}

// 创建带样式的按钮节点。
export function button(label: string, className: string, onClick: (event: MouseEvent) => void): HTMLButtonElement {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

// 将数字格式化为精简小数文本，用于输入框回显。
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 10000) / 10000;
  return String(rounded);
}

// 将 24 位整数颜色转换为 #rrggbb 文本。
export function hexColor(value: number): string {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(value))).toString(16).padStart(6, '0')}`;
}

let fieldSeq = 0;

// 组装字段外壳，包含与控件关联的标签、控件、提示与校验警告区域。
function fieldShell(label: string, control: HTMLElement, hint?: string): { wrap: HTMLElement; warn: HTMLElement } {
  const wrap = el('div', 'lc-field');
  if (!control.id) {
    fieldSeq += 1;
    control.id = `lc-field-${fieldSeq}`;
  }
  const head = el('label', 'lc-field-label', label);
  head.htmlFor = control.id;
  const warn = el('span', 'lc-field-warn');
  warn.id = `${control.id}-warn`;
  warn.hidden = true;
  const describedBy: string[] = [];
  append(wrap, head, control);
  if (hint) {
    const hintEl = el('span', 'lc-field-hint', hint);
    hintEl.id = `${control.id}-hint`;
    describedBy.push(hintEl.id);
    wrap.append(hintEl);
  }
  describedBy.push(warn.id);
  control.setAttribute('aria-describedby', describedBy.join(' '));
  wrap.append(warn);
  return { wrap, warn };
}

export interface TextFieldOptions {
  label: string;
  value: string;
  onInput: (value: string) => void;
  placeholder?: string;
  hint?: string;
  maxLength?: number;
  mono?: boolean;
  wide?: boolean;
  readOnly?: boolean;
  validate?: (value: string) => string | null;
}

// 创建单行文本输入字段，可附带即时校验提示与只读状态。
export function textField(options: TextFieldOptions): HTMLElement {
  const input = el('input', `lc-input${options.mono ? ' lc-input-mono' : ''}${options.readOnly ? ' lc-input-readonly' : ''}`);
  input.type = 'text';
  input.value = options.value;
  input.readOnly = Boolean(options.readOnly);
  if (options.placeholder) input.placeholder = options.placeholder;
  if (options.maxLength) input.maxLength = options.maxLength;
  const { wrap, warn } = fieldShell(options.label, input, options.hint);
  if (options.wide) wrap.classList.add('lc-field-wide');
  const check = (): void => {
    if (!options.validate) return;
    const message = options.validate(input.value);
    warn.textContent = message ?? '';
    warn.hidden = !message;
    wrap.classList.toggle('lc-field-invalid', Boolean(message));
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };
  input.addEventListener('input', () => {
    options.onInput(input.value);
    check();
  });
  check();
  return wrap;
}

export interface TextAreaFieldOptions {
  label: string;
  value: string;
  onInput: (value: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
  maxLength?: number;
  wide?: boolean;
}

// 创建多行文本输入字段。
export function textAreaField(options: TextAreaFieldOptions): HTMLElement {
  const input = el('textarea', 'lc-input lc-textarea');
  input.value = options.value;
  input.rows = options.rows ?? 2;
  if (options.placeholder) input.placeholder = options.placeholder;
  if (options.maxLength) input.maxLength = options.maxLength;
  input.addEventListener('input', () => options.onInput(input.value));
  const { wrap } = fieldShell(options.label, input, options.hint);
  if (options.wide) wrap.classList.add('lc-field-wide');
  return wrap;
}

export interface NumberFieldOptions {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  hint?: string;
  wide?: boolean;
}

// 为数值输入框附加单位后缀并返回控件。
function numberInput(value: number, options: { min?: number; max?: number; step?: number; unit?: string }): HTMLInputElement {
  const input = el('input', 'lc-input lc-input-num');
  input.type = 'number';
  input.value = formatNumber(value);
  if (options.min !== undefined) input.min = String(options.min);
  if (options.max !== undefined) input.max = String(options.max);
  input.step = String(options.step ?? 1);
  if (options.unit) {
    input.classList.add('lc-input-unit');
    input.style.paddingRight = `${18 + options.unit.length * 8}px`;
  }
  return input;
}

// 创建普通数值输入字段，输入过程中自动夹取到允许区间。
export function numberField(options: NumberFieldOptions): HTMLElement {
  const input = numberInput(options.value, options);
  let last = options.value;
  input.addEventListener('input', () => {
    const raw = input.value.trim();
    if (raw === '') return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    let next = parsed;
    if (options.min !== undefined) next = Math.max(options.min, next);
    if (options.max !== undefined) next = Math.min(options.max, next);
    last = next;
    options.onChange(next);
  });
  input.addEventListener('blur', () => {
    input.value = formatNumber(last);
  });
  const { wrap } = fieldShell(options.label, input, options.hint);
  if (options.unit) {
    const unit = el('span', 'lc-unit', options.unit);
    unit.style.right = '10px';
    wrap.classList.add('lc-field-has-unit');
    wrap.append(unit);
  }
  if (options.wide) wrap.classList.add('lc-field-wide');
  return wrap;
}

export interface PercentFieldOptions {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  wide?: boolean;
}

// 创建百分比数值输入字段，内部按 0~1 比例存储。
export function percentField(options: PercentFieldOptions): HTMLElement {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const initial = Math.round(options.value * 100 * 100) / 100;
  const input = numberInput(initial, { min, max, step: options.step ?? 1, unit: '%' });
  let last = initial;
  input.addEventListener('input', () => {
    const raw = input.value.trim();
    if (raw === '') return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const next = Math.max(min, Math.min(max, parsed));
    last = next;
    options.onChange(Math.round(next * 100) / 10000);
  });
  input.addEventListener('blur', () => {
    input.value = formatNumber(last);
  });
  const { wrap } = fieldShell(options.label, input, options.hint);
  const unit = el('span', 'lc-unit', '%');
  unit.style.right = '10px';
  wrap.classList.add('lc-field-has-unit');
  wrap.append(unit);
  if (options.wide) wrap.classList.add('lc-field-wide');
  return wrap;
}

export interface ColorFieldOptions {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
}

// 创建颜色选择字段，支持取色器与十六进制文本双向同步。
export function colorField(options: ColorFieldOptions): HTMLElement {
  const wrap = el('div', 'lc-field lc-field-color');
  const row = el('div', 'lc-color-row');
  const picker = el('input', 'lc-color-picker');
  picker.type = 'color';
  fieldSeq += 1;
  picker.id = `lc-field-${fieldSeq}`;
  const label = el('label', 'lc-field-label', options.label);
  label.htmlFor = picker.id;
  const hex = el('input', 'lc-input lc-input-mono lc-hex-input');
  hex.type = 'text';
  hex.maxLength = 7;
  hex.setAttribute('aria-label', `${options.label}十六进制色值`);
  let current = options.value;
  const sync = (value: number): void => {
    current = value;
    picker.value = hexColor(value);
    hex.value = hexColor(value);
  };
  sync(options.value);
  picker.addEventListener('input', () => {
    const parsed = parseInt(picker.value.slice(1), 16);
    if (!Number.isFinite(parsed)) return;
    hex.value = picker.value;
    current = parsed;
    options.onChange(parsed);
  });
  hex.addEventListener('input', () => {
    const match = /^#?([0-9a-fA-F]{6})$/.exec(hex.value.trim());
    if (!match) return;
    const parsed = parseInt(match[1], 16);
    picker.value = `#${match[1].toLowerCase()}`;
    current = parsed;
    options.onChange(parsed);
  });
  hex.addEventListener('blur', () => {
    hex.value = hexColor(current);
  });
  append(row, picker, hex);
  append(wrap, label, row);
  if (options.hint) wrap.append(el('span', 'lc-field-hint', options.hint));
  return wrap;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldOptions {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  hint?: string;
  wide?: boolean;
}

// 创建下拉选择字段。
export function selectField(options: SelectFieldOptions): HTMLElement {
  const select = el('select', 'lc-input lc-select');
  for (const item of options.options) {
    const option = el('option', '', item.label);
    option.value = item.value;
    select.append(option);
  }
  select.value = options.value;
  select.addEventListener('change', () => options.onChange(select.value));
  const { wrap } = fieldShell(options.label, select, options.hint);
  if (options.wide) wrap.classList.add('lc-field-wide');
  return wrap;
}

export interface CheckboxFieldOptions {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}

// 创建开关型复选框字段。
export function checkboxField(options: CheckboxFieldOptions): HTMLElement {
  const wrap = el('label', 'lc-check');
  const input = el('input', 'lc-check-input');
  input.type = 'checkbox';
  input.checked = options.checked;
  input.addEventListener('change', () => options.onChange(input.checked));
  append(wrap, input, el('span', 'lc-check-label', options.label));
  if (options.hint) wrap.append(el('span', 'lc-field-hint', options.hint));
  return wrap;
}
