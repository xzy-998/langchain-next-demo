/** 示例代码语言枚举：javascript 为无类型写法，typescript 为带类型写法。 */
export const codeExampleLanguages = ['javascript', 'typescript']

/** 将函数参数列表中的 TypeScript 类型标注移除。 */
function removeParameterTypes(parameters) {
  return parameters
    .replace(/([A-Za-z_$][\w$]*)\??\s*:\s*\{[^}\n]*\}/g, '$1')
    .replace(/([A-Za-z_$][\w$]*)\??\s*:\s*(?:string|number|boolean|any|unknown)(?=\s*[,=]|\s*$)/g, '$1')
}

/** 将 Vue 示例代码转换成 JavaScript 写法。 */
function createJavascriptCode(code) {
  return code
    .replace(/<script setup\s+lang=["']ts["']>/g, '<script setup>')
    .replace(/^[ \t]*type\s+[A-Za-z_$][\w$]*\s*=.*(?:\r?\n|$)/gm, '')
    .replace(/ref<InstanceType<typeof\s+[A-Za-z_$][\w$.-]*>>\(/g, 'ref(')
    .replace(/ref<(?:any|unknown|[A-Za-z_$][\w$]*)>\(/g, 'ref(')
    .replace(/(function\s+[A-Za-z_$][\w$]*\s*\()([^)]*)(\))/g, (_, start, parameters, end) => {
      return start + removeParameterTypes(parameters) + end
    })
    .replace(/\)\s*:\s*(?:void|string|number|boolean|any|unknown|Promise<[^>\n]+>)\s*\{/g, ') {')
}

/** 将 Vue 示例代码转换成 TypeScript 写法。 */
function createTypescriptCode(code) {
  if (!/<script setup(?:\s|>)/.test(code)) return code
  return code.replace(/<script setup>/g, '<script setup lang="ts">')
}

/** 根据选择的语言生成当前组件调用代码。 */
export function getCodeExample(code = '', language = 'javascript') {
  return language === 'typescript' ? createTypescriptCode(code) : createJavascriptCode(code)
}
