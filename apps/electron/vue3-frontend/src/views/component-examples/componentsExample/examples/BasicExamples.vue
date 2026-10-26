<template>
  <div>
    <ExampleBlock title="BaseButton" tag="按钮" :code="buttonCode">
      <div class="button-list">
        <BaseButton type="primary" :icon="Plus" @click="showButtonMessage">主要按钮</BaseButton>
        <BaseButton type="default">默认按钮</BaseButton>
        <BaseButton type="success" plain>成功按钮</BaseButton>
        <BaseButton type="danger" link>文字按钮</BaseButton>
        <BaseButton type="primary" :on-click="runAsyncButton">异步加载按钮</BaseButton>
      </div>
      <div class="bubble-example" @click="handleBubble">
        <BaseButton :stop-propagation="false">允许点击冒泡</BaseButton>
        <span>父容器触发 {{ bubbleCount }} 次</span>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseSelect / BaseRadio" tag="选择控件" :code="selectCode">
      <div class="control-grid">
        <div class="control-item">
          <div class="control-label">合同类型</div>
          <BaseSelect v-model="contractType" :data="contractTypeOptions" placeholder="请选择合同类型" />
        </div>
        <div class="control-item">
          <div class="control-label">是否启用</div>
          <BaseRadio v-model="enabled" :data="enabledOptions" />
        </div>
        <div class="control-item">
          <div class="control-label">虚拟列表下拉</div>
          <BaseSelect v-model="virtualValue" virtual :data="virtualOptions" placeholder="请选择序号" />
        </div>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseMultipleDate" tag="日期切换" :code="dateCode">
      <div class="date-control">
        <BaseMultipleDate v-model="reportDate" v-model:options="dateOptions" />
      </div>
    </ExampleBlock>

    <ExampleBlock title="BasePagination" tag="分页" :code="paginationCode">
      <div class="pagination-preview">
        <BasePagination
          v-model:page-num="pageNum"
          v-model:page-size="pageSize"
          :total="128"
          layout="total, sizes, prev, pager, next, jumper"
          @change="handlePageChange"
        />
      </div>
    </ExampleBlock>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseMultipleDate from '@/components/BaseMultipleDate/index.vue'
import BasePagination from '@/components/BasePagination/index.vue'
import BaseRadio from '@/components/BaseRadio/index.vue'
import BaseSelect from '@/components/BaseSelect/index.vue'
import ExampleBlock from '../ExampleBlock.vue'

const contractType = ref('采购合同')
const enabled = ref('启用')
const virtualValue = ref()
const reportDate = ref('2026-07-22')
const pageNum = ref(1)
const pageSize = ref(10)
const bubbleCount = ref(0)
const contractTypeOptions = [
  '采购合同',
  '工程合同',
  '服务合同',
]
const enabledOptions = [
  '启用',
  '停用',
]
const virtualOptions = Array.from({ length: 100 }, (_, index) => ({
  label: `选项 ${index + 1}`,
  value: index + 1,
}))
const dateOptions = ref([
  { key: 'date', label: '日', type: 'date', active: true },
  { key: 'month', label: '月', type: 'month', active: false },
  { key: 'year', label: '年', type: 'year', active: false },
])

const buttonCode = `<template>
  <BaseButton type="primary" :icon="Plus" @click="submit">主要按钮</BaseButton>
  <BaseButton type="primary" :on-click="submitAsync">异步加载按钮</BaseButton>
  <div @click="handleBubble">
    <BaseButton :stop-propagation="false">允许点击冒泡</BaseButton>
    <span>父容器触发 {{ bubbleCount }} 次</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import BaseButton from '@/components/BaseButton/index.vue'

const bubbleCount = ref(0)

/** 处理普通按钮点击。 */
function submit() {
  ElMessage.success('按钮点击成功')
}

/** 模拟异步操作并交由按钮展示加载状态。 */
function submitAsync() {
  return Promise.resolve()
}

/** 统计按钮点击事件冒泡到父容器的次数。 */
function handleBubble() {
  bubbleCount.value += 1
}
<\/script>`
const selectCode = `<template>
  <BaseSelect v-model="contractType" :data="contractTypeOptions" />
  <BaseRadio v-model="enabled" :data="enabledOptions" />
  <BaseSelect v-model="virtualValue" virtual :data="virtualOptions" />
</template>

<script setup>
import { ref } from 'vue'
import BaseRadio from '@/components/BaseRadio/index.vue'
import BaseSelect from '@/components/BaseSelect/index.vue'

const contractType = ref('采购合同')
const enabled = ref('启用')
const virtualValue = ref()
const contractTypeOptions = ['采购合同', '工程合同', '服务合同']
const enabledOptions = ['启用', '停用']
const virtualOptions = Array.from({ length: 100 }, (_, index) => ({
  label: '选项 ' + (index + 1),
  value: index + 1,
}))
<\/script>`
const dateCode = `<template>
  <BaseMultipleDate v-model="reportDate" v-model:options="dateOptions" />
</template>

<script setup>
import { ref } from 'vue'
import BaseMultipleDate from '@/components/BaseMultipleDate/index.vue'

const reportDate = ref('2026-07-22')
const dateOptions = ref([
  { key: 'date', label: '日', type: 'date', active: true },
  { key: 'month', label: '月', type: 'month', active: false },
  { key: 'year', label: '年', type: 'year', active: false },
])
<\/script>`
const paginationCode = `<template>
  <BasePagination
    v-model:page-num="pageNum"
    v-model:page-size="pageSize"
    :total="128"
    @change="loadList"
  />
</template>

<script setup>
import { ref } from 'vue'
import BasePagination from '@/components/BasePagination/index.vue'

const pageNum = ref(1)
const pageSize = ref(10)

/** 根据当前分页参数重新查询列表。 */
function loadList() {
  console.log(pageNum.value, pageSize.value)
}
<\/script>`

/** 展示普通按钮点击结果。 */
function showButtonMessage() {
  ElMessage.success('按钮点击成功')
}

/** 模拟异步按钮操作并触发自动加载状态。 */
function runAsyncButton() {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      ElMessage.success('异步操作完成')
      resolve()
    }, 600)
  })
}

/** 统计允许冒泡按钮触发父容器的次数。 */
function handleBubble() {
  bubbleCount.value += 1
}

/** 展示分页参数变化结果。 */
function handlePageChange() {
  ElMessage.info(`当前第 ${pageNum.value} 页，每页 ${pageSize.value} 条`)
}
</script>

<style lang="scss" scoped>
.button-list,
.control-grid {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.button-list > * {
  margin-right: 10px;
  margin-bottom: 8px;
}

.button-list :deep(.el-button + .el-button) {
  margin-left: 0;
}

.bubble-example {
  display: flex;
  align-items: center;
  margin-top: 4px;
  color: #475467;
  font-size: 14px;
}

.bubble-example > span {
  margin-left: 12px;
}

.control-item {
  width: 320px;
  max-width: 100%;
  margin-right: 24px;
  margin-bottom: 12px;
}

.control-label {
  margin-bottom: 8px;
  color: #475467;
  font-size: 14px;
}

.control-item :deep(.el-select) {
  width: 100%;
}

.date-control {
  width: 420px;
  max-width: 100%;
}

.pagination-preview {
  display: flex;
  justify-content: center;
  width: 100%;
}
</style>
