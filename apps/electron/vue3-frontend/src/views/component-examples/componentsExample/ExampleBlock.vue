<template>
  <section class="example-block">
    <div class="example-block__header">
      <h3 class="example-block__title">{{ title }}</h3>
      <el-tag v-if="tag" size="small" effect="plain">{{ tag }}</el-tag>
    </div>
    <div class="example-block__preview">
      <slot></slot>
    </div>
    <details v-if="code" class="example-block__code">
      <summary>调用代码</summary>
      <div class="example-block__code-language">
        <el-radio-group v-model="codeLanguage" size="small" aria-label="选择示例代码语言">
          <el-radio-button label="javascript">JavaScript</el-radio-button>
          <el-radio-button label="typescript">TypeScript</el-radio-button>
        </el-radio-group>
      </div>
      <BaseCodeViewer :code="currentCode" language="markup" />
    </details>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import BaseCodeViewer from '@/components/BaseCodeViewer/index.vue'
import { getCodeExample } from './codeExamples.js'

const props = defineProps({
  title: { type: String, required: true },
  tag: { type: String, default: '' },
  code: { type: String, default: '' },
})

const codeLanguage = ref('javascript')

/** 获取当前语言对应的组件调用代码。 */
const currentCode = computed(() => getCodeExample(props.code, codeLanguage.value))
</script>

<style lang="scss" scoped>
.example-block {
  min-width: 0;
  overflow: hidden;
  padding: 18px;
  background-color: #ffffff;
  border: 1px solid #e4e7ec;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgb(16 24 40 / 5%);
}

.example-block + .example-block {
  margin-top: 16px;
}

.example-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
  margin-bottom: 14px;
}

.example-block__title {
  margin: 0;
  color: #1f2f3d;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.example-block__preview {
  min-width: 0;
}

.example-block__code {
  margin-top: 16px;
  border-top: 1px solid #e4e7ec;
}

.example-block__code summary {
  width: max-content;
  padding-top: 12px;
  color: #168bff;
  font-size: 13px;
  cursor: pointer;
}

.example-block__code-language {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.example-block__code :deep(.base-code-viewer) {
  margin-top: 8px;
}

@media (max-width: 767px) {
  .example-block__code-language :deep(.el-radio-group) {
    width: 100%;
  }

  .example-block__code-language :deep(.el-radio-button) {
    flex: 1;
  }

  .example-block__code-language :deep(.el-radio-button__inner) {
    width: 100%;
    min-height: 44px;
    line-height: 24px;
  }
}
</style>
