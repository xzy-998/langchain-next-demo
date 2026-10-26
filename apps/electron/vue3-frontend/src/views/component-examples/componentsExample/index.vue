<template>
  <div class="components-example-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">组件使用示例</h1>
        <div class="page-count">当前共 {{ componentCount }} 个组件</div>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="example-tabs">
      <el-tab-pane label="基础控件" name="basic" lazy>
        <BasicExamples />
      </el-tab-pane>
      <el-tab-pane label="表单与上传" name="form" lazy>
        <FormExamples />
      </el-tab-pane>
      <el-tab-pane label="表格与图表" name="data" lazy>
        <DataExamples />
      </el-tab-pane>
      <el-tab-pane label="容器与反馈" name="feedback" lazy>
        <FeedbackExamples />
      </el-tab-pane>
      <el-tab-pane label="页面与导航" name="navigation" lazy>
        <NavigationExamples />
      </el-tab-pane>
      <el-tab-pane label="打印与流程" name="tools" lazy>
        <ToolExamples />
      </el-tab-pane>
      <el-tab-pane label="高德地图" name="amap" lazy>
        <AmapExamples />
        <AmapUiExamples />
        <LocaExamples />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AmapExamples from './examples/AmapExamples.vue'
import AmapUiExamples from './examples/AmapUiExamples.vue'
import BasicExamples from './examples/BasicExamples.vue'
import DataExamples from './examples/DataExamples.vue'
import FeedbackExamples from './examples/FeedbackExamples.vue'
import FormExamples from './examples/FormExamples.vue'
import NavigationExamples from './examples/NavigationExamples.vue'
import LocaExamples from './examples/LocaExamples.vue'
import ToolExamples from './examples/ToolExamples.vue'

const activeTab = ref('basic')
const componentCount = 29
</script>

<style lang="scss" scoped>
.components-example-page {
  width: 100%;
  min-width: 0;
  min-height: 100%;
  overflow-x: hidden;
  padding: 0 1vw 24px;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
  margin-bottom: 12px;
}

.page-title {
  margin: 0;
  color: #1d2939;
  font-size: 22px;
  font-weight: 600;
  line-height: 32px;
}

.page-count {
  margin-top: 2px;
  color: #667085;
  font-size: 13px;
  line-height: 20px;
}

.example-tabs :deep(.el-tabs__header) {
  position: sticky;
  top: 0;
  z-index: 5;
  margin: 0 0 16px;
  padding: 0 18px;
  background-color: #ffffff;
  border: 1px solid #e4e7ec;
  border-radius: 6px;
  box-sizing: border-box;
}

.example-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #e4e7ec;
}

.example-tabs :deep(.el-tabs__item) {
  height: 48px;
  padding: 0 22px;
  color: #475467;
  font-size: 14px;
}

.example-tabs :deep(.el-tabs__item.is-active) {
  color: #168bff;
  font-weight: 600;
}

.example-tabs :deep(.el-tabs__active-bar) {
  background-color: #168bff;
}

.example-tabs {
  min-width: 0;
}

@media (max-width: 768px) {
  .components-example-page {
    padding-right: 12px;
    padding-left: 12px;
  }

  .example-tabs :deep(.el-tabs__item) {
    padding: 0 12px;
  }

  .page-header {
    min-height: 56px;
  }

  .page-title {
    font-size: 20px;
    line-height: 28px;
  }

  .example-tabs :deep(.el-tabs__header) {
    padding: 0 8px;
  }
}
</style>
