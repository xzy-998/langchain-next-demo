<template>
  <div class="base-code-viewer">
    <div class="base-code-viewer__toolbar">
      <span class="base-code-viewer__language">{{ languageLabel }}</span>
      <button
        type="button"
        class="base-code-viewer__copy"
        :aria-label="copied ? '已复制代码' : '复制代码'"
        @click="copyCode"
      >
        <el-icon><DocumentCopy v-if="!copied" /><Check v-else /></el-icon>
        <span>{{ copied ? '已复制' : '复制' }}</span>
      </button>
    </div>
    <pre class="base-code-viewer__pre"><code class="base-code-viewer__code" v-html="highlightedCode"></code></pre>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import Prism from 'prismjs'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-json'
import { Check, DocumentCopy } from '@element-plus/icons-vue'

const props = defineProps({
  code: { type: String, default: '' },
  language: { type: String, default: 'markup' },
})

const copied = ref(false)

/** 将语言名称转换成适合工具栏展示的文本。 */
const languageLabel = computed(() => props.language === 'markup' ? 'HTML / Vue' : props.language.toUpperCase())

/** 使用 Prism 高亮代码并返回可安全渲染的 HTML。 */
const highlightedCode = computed(() => {
  const grammar = Prism.languages[props.language] || Prism.languages.markup
  return Prism.highlight(props.code, grammar, props.language)
})

/** 复制当前代码内容，并在按钮上提供短暂反馈。 */
async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    window.setTimeout(() => { copied.value = false }, 1400)
  } catch {
    copied.value = false
  }
}
</script>

<style lang="scss" scoped>
.base-code-viewer {
  overflow: hidden;
  color: #dbe7f4;
  background: #172331;
  border: 1px solid #26384b;
  border-radius: 6px;
}

.base-code-viewer__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  padding: 0 12px;
  background: #1e2e40;
  border-bottom: 1px solid #2b4055;
}

.base-code-viewer__language {
  color: #91a6bb;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 11px;
  letter-spacing: 0;
}

.base-code-viewer__copy {
  display: inline-flex;
  align-items: center;
  min-width: 44px;
  min-height: 32px;
  padding: 0 8px;
  border: 0;
  border-radius: 4px;
  color: #cbd8e5;
  background: transparent;
  cursor: pointer;
}

.base-code-viewer__copy:hover,
.base-code-viewer__copy:focus-visible {
  color: #ffffff;
  background: #2b435b;
  outline: none;
}

.base-code-viewer__copy .el-icon {
  margin-right: 4px;
}

.base-code-viewer__pre {
  max-height: 420px;
  margin: 0;
  padding: 16px;
  overflow: auto;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 12px;
  line-height: 20px;
  tab-size: 2;
  white-space: pre;
}

.base-code-viewer__code :deep(.token.comment),
.base-code-viewer__code :deep(.token.prolog),
.base-code-viewer__code :deep(.token.doctype) { color: #71859a; }
.base-code-viewer__code :deep(.token.punctuation) { color: #b8c7d8; }
.base-code-viewer__code :deep(.token.property),
.base-code-viewer__code :deep(.token.tag),
.base-code-viewer__code :deep(.token.constant),
.base-code-viewer__code :deep(.token.symbol) { color: #79c7ff; }
.base-code-viewer__code :deep(.token.boolean),
.base-code-viewer__code :deep(.token.number) { color: #f6c177; }
.base-code-viewer__code :deep(.token.selector),
.base-code-viewer__code :deep(.token.attr-name),
.base-code-viewer__code :deep(.token.string),
.base-code-viewer__code :deep(.token.char),
.base-code-viewer__code :deep(.token.builtin) { color: #a7df9b; }
.base-code-viewer__code :deep(.token.operator),
.base-code-viewer__code :deep(.token.entity),
.base-code-viewer__code :deep(.token.url),
.base-code-viewer__code :deep(.token.variable) { color: #e8b6ff; }

@media (max-width: 767px) {
  .base-code-viewer__pre {
    max-height: 320px;
    padding: 12px;
    font-size: 11px;
    line-height: 18px;
  }
}
</style>
