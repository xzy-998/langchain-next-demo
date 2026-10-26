<template>
  <div>
    <ExampleBlock title="BaseForm" tag="配置表单" :code="formCode">
      <el-form class="example-form" :model="formData" label-width="108px">
        <BaseForm :columns="formColumns" :data="formData" :row-num="3">
          <template #customAction>
            <BaseButton type="primary" plain @click="fillDescription">填入履约说明</BaseButton>
          </template>
        </BaseForm>
      </el-form>
      <div class="form-actions">
        <BaseButton type="primary" @click="previewForm">查看表单值</BaseButton>
        <BaseButton type="default" @click="resetForm">重置</BaseButton>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseUser / BaseUserList" tag="人员选择" :code="userCode">
      <div class="control-grid">
        <div class="control-item">
          <div class="control-label">弹窗选择人员</div>
          <BaseUser v-model="selectedUser" />
        </div>
        <div class="control-item">
          <div class="control-label">下拉选择人员</div>
          <BaseUserList v-model="selectedUserList" clearable placeholder="请选择人员" />
        </div>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseUpload" tag="附件上传" :code="uploadCode">
      <div class="upload-example">
        <div class="control-label">自动上传</div>
        <BaseUpload v-model="fileList" :limit="3" upload-tip="支持常用合同附件格式，单个文件不超过100M" />
      </div>
      <div class="upload-example">
        <div class="control-label">拖拽选择，手动提交</div>
        <BaseUpload v-model="manualFileList" drag :auto-upload="false" :limit="3"
          button-text="点击或拖拽选择合同附件" upload-tip="选择后仅同步表单，不立即上传" />
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseDemoUploadFileImage" tag="图片附件" :code="demoImagesCode">
      <BaseDemoUploadFileImage v-model="imageFileList" :limit="4" />
    </ExampleBlock>

    <ExampleBlock title="BaseWangEditor" tag="富文本" :code="editorCode">
      <BaseWangEditor v-model="editorHtml" height="220px" :maxstr-length="2000" />
    </ExampleBlock>

    <BaseDialog v-model="dialogVisible" title="表单数据" preview width="620px">
      <pre class="value-preview">{{ formValueText }}</pre>
    </BaseDialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseDialog from '@/components/BaseDialog/index.vue'
import BaseForm from '@/components/BaseForm/index.vue'
import BaseUpload from '@/components/BaseUpload/index.vue'
import BaseUser from '@/components/BaseUser/index.vue'
import BaseUserList from '@/components/BaseUserList/index.vue'
import BaseDemoUploadFileImage from '@/components/BaseDemoUploadFileImage/index.vue'
import BaseWangEditor from '@/components/BaseWangEditor/index.vue'
import ExampleBlock from '../ExampleBlock.vue'

const dialogVisible = ref(false)
const formData = ref(createFormData())
const selectedUser = ref({ id: 'example-user', name: '示例人员' })
const selectedUserList = ref()
const fileList = ref([])
const manualFileList = ref([])
const imageFileList = ref([])
const editorHtml = ref('<p>合同正文示例内容</p>')
const contractTypeOptions = [
  { label: '采购合同', value: '采购合同' },
  { label: '工程合同', value: '工程合同' },
  { label: '服务合同', value: '服务合同' },
]
const enabledOptions = [
  { label: '启用', value: true },
  { label: '停用', value: false },
]
const categoryOptions = [
  {
    label: '采购合同',
    value: 'purchase',
    children: [
      { label: '设备采购', value: 'equipment' },
      { label: '物资采购', value: 'material' },
    ],
  },
  {
    label: '工程合同',
    value: 'project',
    children: [
      { label: '施工合同', value: 'construction' },
    ],
  },
]
const formColumns = [
  { label: '合同名称', prop: 'contractName', type: 'input', span: 8 },
  { label: '合同类型', prop: 'contractType', type: 'select', data: contractTypeOptions, span: 8 },
  { label: '合同金额', prop: 'amount', type: 'inputNumber', min: 0, span: 8 },
  { label: '签订日期', prop: 'signDate', type: 'date', helpText: '日期字段支持在控件下方展示说明', span: 8 },
  { label: '生效状态', prop: 'enabled', type: 'radio', data: enabledOptions, span: 8 },
  { label: '自动续期', prop: 'autoRenew', type: 'switch', span: 8 },
  { label: '合同分类', prop: 'category', type: 'cascader', options: categoryOptions, clearable: true, span: 8 },
  { label: '履约周期', prop: 'period', type: 'datePair', startProp: 'startDate', endProp: 'endDate', span: 16 },
  { label: '履约说明', prop: 'description', type: 'textarea', rows: 3, span: 24 },
  { label: '合同附件', prop: 'attachments', type: 'upload', uploadTip: 'BaseForm 内直接调用 BaseUpload', span: 24 },
  { label: '自定义控件', prop: 'customAction', span: 24 },
]

/** 获取表单当前值的格式化文本。 */
const formValueText = computed(() => JSON.stringify(formData.value, null, 2))

const formCode = `<template>
  <el-form :model="formData" label-width="108px">
    <BaseForm :columns="formColumns" :data="formData" :row-num="3">
      <template #customAction>
        <BaseButton type="primary" @click="fillDescription">填入履约说明</BaseButton>
      </template>
    </BaseForm>
  </el-form>
</template>

<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseForm from '@/components/BaseForm/index.vue'

const formData = ref({
  contractName: '年度燃气设备采购合同',
  contractType: '采购合同',
  amount: 120000,
  signDate: '2026-07-22',
  startDate: '2026-08-01',
  endDate: '2026-12-31',
  category: ['purchase', 'equipment'],
  enabled: true,
  autoRenew: false,
  description: '按合同约定完成供货及验收。',
  attachments: [],
})
const contractTypeOptions = [
  { label: '采购合同', value: '采购合同' },
  { label: '工程合同', value: '工程合同' },
  { label: '服务合同', value: '服务合同' },
]
const enabledOptions = [
  { label: '启用', value: true },
  { label: '停用', value: false },
]
const categoryOptions = [
  {
    label: '采购合同',
    value: 'purchase',
    children: [
      { label: '设备采购', value: 'equipment' },
      { label: '物资采购', value: 'material' },
    ],
  },
  {
    label: '工程合同',
    value: 'project',
    children: [{ label: '施工合同', value: 'construction' }],
  },
]
const formColumns = [
  { label: '合同名称', prop: 'contractName', type: 'input', span: 8 },
  { label: '合同类型', prop: 'contractType', type: 'select', data: contractTypeOptions, span: 8 },
  { label: '合同金额', prop: 'amount', type: 'inputNumber', min: 0, span: 8 },
  { label: '签订日期', prop: 'signDate', type: 'date', span: 8 },
  { label: '生效状态', prop: 'enabled', type: 'radio', data: enabledOptions, span: 8 },
  { label: '自动续期', prop: 'autoRenew', type: 'switch', span: 8 },
  { label: '合同分类', prop: 'category', type: 'cascader', options: categoryOptions, span: 8 },
  { label: '履约周期', prop: 'period', type: 'datePair', startProp: 'startDate', endProp: 'endDate', span: 16 },
  { label: '履约说明', prop: 'description', type: 'textarea', rows: 3, span: 24 },
  { label: '合同附件', prop: 'attachments', type: 'upload', span: 24 },
  { label: '自定义控件', prop: 'customAction', span: 24 },
]

/** 通过自定义插槽更新表单字段。 */
function fillDescription() {
  formData.value.description = '已填入履约说明。'
}
<\/script>`
const userCode = `<template>
  <BaseUser v-model="selectedUser" />
  <BaseUserList v-model="selectedUserList" clearable />
</template>

<script setup>
import { ref } from 'vue'
import BaseUser from '@/components/BaseUser/index.vue'
import BaseUserList from '@/components/BaseUserList/index.vue'

const selectedUser = ref({ id: 'example-user', name: '示例人员' })
const selectedUserList = ref()
<\/script>`
const uploadCode = `<template>
  <BaseUpload v-model="fileList" :limit="3" />
  <BaseUpload
    v-model="manualFileList"
    drag
    :auto-upload="false"
    :limit="3"
    button-text="点击或拖拽选择合同附件"
  />
</template>

<script setup>
import { ref } from 'vue'
import BaseUpload from '@/components/BaseUpload/index.vue'

const fileList = ref([])
const manualFileList = ref([])
<\/script>`
const demoImagesCode = `<template>
  <BaseDemoUploadFileImage v-model="imageFileList" :limit="4" />
</template>

<script setup>
import { ref } from 'vue'
import BaseDemoUploadFileImage from '@/components/BaseDemoUploadFileImage/index.vue'

const imageFileList = ref([])
<\/script>`
const editorCode = `<template>
  <BaseWangEditor v-model="editorHtml" height="220px" :maxstr-length="2000" />
</template>

<script setup>
import { ref } from 'vue'
import BaseWangEditor from '@/components/BaseWangEditor/index.vue'

const editorHtml = ref('<p>合同正文示例内容</p>')
<\/script>`

/** 创建表单默认展示数据。 */
function createFormData() {
  return {
    contractName: '年度燃气设备采购合同',
    contractType: '采购合同',
    amount: 120000,
    signDate: '2026-07-22',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    category: ['purchase', 'equipment'],
    enabled: true,
    autoRenew: false,
    description: '按合同约定完成供货及验收。',
    attachments: [],
  }
}

/** 通过自定义插槽按钮更新表单字段。 */
function fillDescription() {
  formData.value.description = '已通过 BaseForm 自定义控件填入履约说明。'
}

/** 打开表单数据预览弹窗。 */
function previewForm() {
  dialogVisible.value = true
}

/** 恢复表单默认展示数据。 */
function resetForm() {
  formData.value = createFormData()
}
</script>

<style lang="scss" scoped>
.example-form {
  width: 100%;
}

.form-actions,
.control-grid {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.form-actions {
  margin-top: 12px;
}

.form-actions :deep(.el-button + .el-button) {
  margin-left: 8px;
}

.control-item {
  width: 360px;
  max-width: 100%;
  margin-right: 24px;
  margin-bottom: 12px;
}

.control-label {
  margin-bottom: 8px;
  color: #475467;
  font-size: 14px;
}

.upload-example + .upload-example {
  margin-top: 18px;
}

.value-preview {
  margin: 0;
  padding: 12px;
  overflow: auto;
  color: #344054;
  background-color: #f7f9fc;
  border-radius: 4px;
  font-size: 13px;
  line-height: 20px;
}

@media (max-width: 767px) {
  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .form-actions :deep(.el-button) {
    width: 100%;
    margin: 0 0 8px;
  }

  .form-actions :deep(.el-button + .el-button) {
    margin-left: 0;
  }

  .control-item {
    width: 100%;
    margin-right: 0;
  }

  .contract-row {
    flex-wrap: wrap;
  }
}
</style>
