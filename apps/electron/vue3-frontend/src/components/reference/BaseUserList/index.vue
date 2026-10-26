<template>
  <BaseSelect v-model="value" :data="userOptions" collapse-tags value-key="id" v-bind="$attrs" @change="changeValue" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { get } from '@/api/requer'
import BaseSelect from '@/components/BaseSelect/index.vue'

defineOptions({ inheritAttrs: false })

interface IUserItem {
  id: string
  name: string
  [key: string]: unknown
}

const value = defineModel<IUserItem | IUserItem[] | string | string[]>('modelValue')
const userList = ref<IUserItem[]>([])
const emits = defineEmits<{
  (event: 'change', value: IUserItem | IUserItem[] | string | string[]): void
}>()

/** 将人员列表转换为基础下拉组件使用的选项。 */
const userOptions = computed(() => {
  return userList.value.map((user) => ({ label: user.name, value: user }))
})

/** 查询全部启用人员供下拉选择。 */
async function loadUserList(): Promise<void> {
  const params = {
    sort: { createTime: -1 },
    skip: 0,
    limit: 10000,
    project: {
      name: 1,
      email: 1,
      phone: 1,
      status: 1,
      roles: 1,
      roleCatalog: 1,
      department: 1,
      timeoutTimeUse: 1,
      examineStatus: 1,
    },
    filter: { status: { $in: ['active'] } },
    withCount: true,
  }

  try {
    const response = await get<unknown>('/edtp/rest/core/user', {
      query: JSON.stringify(params),
    })
    userList.value = Array.isArray(response) ? response : []
  } catch {
    userList.value = []
  }
}

/** 转发人员选择变化。 */
function changeValue(selectedValue: IUserItem | IUserItem[] | string | string[]): void {
  emits('change', selectedValue)
}

onMounted(loadUserList)
</script>

<style lang="scss" scoped></style>
