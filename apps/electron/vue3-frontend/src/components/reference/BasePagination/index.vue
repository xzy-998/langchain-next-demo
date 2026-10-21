<template>
  <el-pagination
    v-model:current-page="currentPage"
    v-model:page-size="currentPageSize"
    background
    v-bind="$attrs"
    :total="total"
    :layout="layout"
    :page-sizes="pageSizes"
    @change="paginationChange"
  />
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue'

interface IProps {
  pageNum?: number
  pageSize?: number
  pageSizes?: number[]
  layout?: string
  total?: number
}

const props = withDefaults(defineProps<IProps>(), {
  pageNum: 1,
  total: 0,
  pageSize: 10,
  pageSizes: () => [10, 20, 30, 50],
  layout: 'total, prev, pager, next, sizes',
})

const emits = defineEmits<{
  (event: 'update:pageNum', value: number): void
  (event: 'update:pageSize', value: number): void
  (event: 'change'): void
}>()

/** 同步当前页码，并把用户修改回传给父组件。 */
const currentPage = computed({
  get: () => props.pageNum,
  set: (value: number) => emits('update:pageNum', value),
})

/** 同步每页条数，并把用户修改回传给父组件。 */
const currentPageSize = computed({
  get: () => props.pageSize,
  set: (value: number) => emits('update:pageSize', value),
})

/** 分页参数变化后校正页码并通知父组件重新查询。 */
function paginationChange(page: number, size: number): void {
  const maxPage = Math.max(1, Math.ceil(props.total / size))
  if (page > maxPage) emits('update:pageNum', maxPage)
  emitChange()
}

/** 在双向绑定更新完成后触发统一 change 事件。 */
function emitChange(): void {
  nextTick(() => emits('change'))
}
</script>

<style lang="scss" scoped></style>
