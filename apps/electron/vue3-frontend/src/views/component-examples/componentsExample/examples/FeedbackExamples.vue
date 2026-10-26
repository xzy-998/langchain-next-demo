<template>
  <div>
    <ExampleBlock title="BaseDialog" tag="弹窗" :code="dialogCode">
      <div class="action-list">
        <BaseButton type="primary" @click="openConfirmDialog">打开确认弹窗</BaseButton>
        <BaseButton type="default" @click="openPreviewDialog">打开预览弹窗</BaseButton>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BasePopover" tag="确认气泡" :code="popoverCode">
      <BasePopover message="确认执行当前操作吗？" :on-confirm="confirmPopover">
        <template #reference>
          <BaseButton type="danger" plain>执行操作</BaseButton>
        </template>
      </BasePopover>
    </ExampleBlock>

    <ExampleBlock title="BaseBorderContent" tag="边框容器" :code="borderCode">
      <BaseBorderContent border-width="52%" border-color="#168bff" out-border-color="#36b37e">
        <div class="border-content">
          <strong>合同履约概览</strong>
          <span>待签署 12 项，履约中 28 项，已完成 46 项</span>
        </div>
      </BaseBorderContent>
    </ExampleBlock>

    <ExampleBlock title="BaseOverviewTitle" tag="概览标题" :code="overviewCode">
      <div class="overview-preview">
        <BaseOverviewTitle title="合同执行分析">
          <span class="overview-extra">2026年度</span>
        </BaseOverviewTitle>
      </div>
    </ExampleBlock>

    <BaseDialog
      v-model="confirmDialogVisible"
      title="确认操作"
      width="520px"
      :on-confirm="confirmDialog"
    >
      <div class="dialog-content">确认提交当前合同信息吗？</div>
    </BaseDialog>

    <BaseDialog v-model="previewDialogVisible" title="合同信息" width="520px" preview>
      <div class="dialog-content">合同编号：HT-2026-001</div>
    </BaseDialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import BaseBorderContent from '@/components/BaseBorderContent/index.vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseDialog from '@/components/BaseDialog/index.vue'
import BaseOverviewTitle from '@/components/BaseOverviewTitle/index.vue'
import BasePopover from '@/components/BasePopover/index.vue'
import ExampleBlock from '../ExampleBlock.vue'

const confirmDialogVisible = ref(false)
const previewDialogVisible = ref(false)
const dialogCode = `<template>
  <BaseButton type="primary" @click="visible = true">打开弹窗</BaseButton>
  <BaseDialog v-model="visible" title="确认操作" :on-confirm="submit">
    确认提交当前合同信息吗？
  </BaseDialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseDialog from '@/components/BaseDialog/index.vue'

const visible = ref(false)

/** 提交弹窗中的业务数据并关闭弹窗。 */
function submit() {
  visible.value = false
  ElMessage.success('提交成功')
}
<\/script>`
const popoverCode = `<template>
  <BasePopover message="确认执行当前操作吗？" :on-confirm="submit">
    <template #reference>
      <BaseButton type="danger" plain>执行操作</BaseButton>
    </template>
  </BasePopover>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import BaseButton from '@/components/BaseButton/index.vue'
import BasePopover from '@/components/BasePopover/index.vue'

/** 执行气泡确认后的业务操作。 */
function submit() {
  ElMessage.success('操作成功')
}
<\/script>`
const borderCode = `<BaseBorderContent border-color="#168bff" out-border-color="#36b37e">
  <div>容器内容</div>
</BaseBorderContent>`
const overviewCode = `<BaseOverviewTitle title="合同执行分析">
  <span>2026年度</span>
</BaseOverviewTitle>`

/** 打开确认弹窗。 */
function openConfirmDialog() {
  confirmDialogVisible.value = true
}

/** 打开只读预览弹窗。 */
function openPreviewDialog() {
  previewDialogVisible.value = true
}

/** 确认弹窗内的业务操作。 */
function confirmDialog() {
  confirmDialogVisible.value = false
  ElMessage.success('提交成功')
}

/** 确认气泡内的业务操作。 */
function confirmPopover() {
  ElMessage.success('操作成功')
}
</script>

<style lang="scss" scoped>
.action-list {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.action-list :deep(.el-button + .el-button) {
  margin-left: 8px;
}

.border-content {
  min-height: 96px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #344054;
  background-color: #f8fbff;
  box-sizing: border-box;
}

.border-content strong {
  margin-bottom: 8px;
  color: #1d2939;
  font-size: 16px;
}

.overview-preview {
  padding: 18px;
  background-color: #0c3866;
}

.overview-extra {
  color: #d7ebff;
  font-size: 13px;
}

.dialog-content {
  min-height: 80px;
  padding: 12px;
  color: #344054;
  line-height: 24px;
}
</style>
