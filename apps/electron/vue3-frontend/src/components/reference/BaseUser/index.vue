<template>
  <div class="base-user">
    <el-input
      v-model="username"
      class="user-input"
      readonly
      placeholder="请选择"
      :suffix-icon="ArrowDown"
      @click="showDialog"
    />

    <BaseDialog v-model="dialogVisible" title="人员" width="800px" :on-confirm="confirmSelection">
      <div class="user-selector">
        <div class="department-panel">
          <el-tree
            :data="departmentTreeList"
            default-expand-all
            node-key="id"
            :props="{ label: 'name', children: 'children' }"
            :expand-on-click-node="false"
            @node-click="handleNodeClick"
          />
        </div>
        <div v-loading="loading" class="user-panel">
          <BaseTable
            ref="tableRef"
            :columns="tableColumns"
            :data="tableData"
            :show-page="false"
            :table-config="{ maxHeight: '40vh' }"
            @row-click="handleRowClick"
          >
            <template #id="{ row }">
              <span class="select-radio" :class="{ 'is-checked': row.id === tempUser?.id }" />
            </template>
            <template #department="{ row }">
              {{ (row.department || []).map((item: IUserRelation) => item.name).join('、') }}
            </template>
            <template #roles="{ row }">
              {{ (row.roles || []).map((item: IUserRelation) => item.name).join('、') }}
            </template>
          </BaseTable>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import BaseDialog from '@/components/BaseDialog/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import type { IBaseTableOrBaseFormColumn } from '@/components/types'
import { get } from '@/api/requer'

interface IUserRelation {
  id: string
  name: string
}

interface IDepartmentItem {
  id: string
  children?: IDepartmentItem[]
  name: string
  order?: number
  parent?: IUserRelation
}

interface IUserItem {
  id: string
  name: string
  phone?: string
  email?: string
  department?: IUserRelation[]
  roles?: IUserRelation[]
}

const user = defineModel<IUserItem | string | null>('modelValue')
const tempUser = ref<IUserItem | null>(null)
const loading = ref(false)
const dialogVisible = ref(false)
const tableRef = ref<InstanceType<typeof BaseTable>>()
const departmentTreeList = ref<IDepartmentItem[]>([])
const tableData = ref<IUserItem[]>([])
const tableColumns = ref<IBaseTableOrBaseFormColumn[]>([
  { label: '', prop: 'id', width: 40 },
  { label: '用户名', prop: 'name', width: 100 },
  { label: '邮箱', prop: 'email' },
  { label: '电话', prop: 'phone', width: 130 },
  { label: '角色', prop: 'roles' },
  { label: '部门', prop: 'department' },
])

/** 显示当前已选人员姓名。 */
const username = computed(() => typeof user.value === 'object' ? user.value?.name || '' : '')

/** 打开人员选择弹窗。 */
function showDialog(): void {
  dialogVisible.value = true
}

/** 暂存表格中点击的人员。 */
function handleRowClick(row: Record<string, any>): void {
  tempUser.value = row as IUserItem
}

/** 确认当前暂存人员并关闭弹窗。 */
function confirmSelection(): void {
  user.value = tempUser.value
  dialogVisible.value = false
}

/** 根据外部值同步弹窗中的暂存人员。 */
async function syncSelectedUser(): Promise<void> {
  if (!user.value) {
    tempUser.value = null
    return
  }
  if (typeof user.value === 'object') {
    tempUser.value = user.value
    return
  }

  const userList = await getUserList()
  const selectedUser = userList.find((item) => item.id === user.value)
  if (selectedUser) {
    tempUser.value = selectedUser
    user.value = selectedUser
  }
}

/** 查询部门并转换为树形结构。 */
async function loadDepartmentList(): Promise<void> {
  try {
    const departmentList = await get<IDepartmentItem[]>('/edtp/rest/core/department', {
      query: JSON.stringify({
        skip: 0,
        limit: 10000,
        project: { parent: 1, order: 1, name: 1 },
        withCount: true,
      }),
    })
    const rootList = departmentList.filter((item) => !item.parent?.id)
    fillDepartmentChildren(rootList, departmentList)
    departmentTreeList.value = [{ id: 'all', name: '全部', children: rootList }]
    await setUserList()
  } catch {
    departmentTreeList.value = [{ id: 'all', name: '全部', children: [] }]
    tableData.value = []
  }
}

/** 递归填充每个部门的下级部门。 */
function fillDepartmentChildren(currentList: IDepartmentItem[], allList: IDepartmentItem[]): void {
  currentList.forEach((item) => {
    const children = allList.filter((department) => department.parent?.id === item.id)
    if (!children.length) return
    item.children = children
    fillDepartmentChildren(children, allList)
  })
}

/** 按部门查询启用人员。 */
async function getUserList(departmentId = ''): Promise<IUserItem[]> {
  const params: Record<string, any> = {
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
  if (departmentId && departmentId !== 'all') params.filter.departmentId = departmentId
  try {
    const response = await get<unknown>('/edtp/rest/core/user', {
      query: JSON.stringify(params),
    })
    return Array.isArray(response) ? response : []
  } catch {
    return []
  }
}

/** 加载指定部门人员并刷新静态表格。 */
async function setUserList(departmentId = ''): Promise<void> {
  loading.value = true
  try {
    tableData.value = await getUserList(departmentId)
    await nextTick()
    await tableRef.value?.refresh()
  } finally {
    loading.value = false
  }
}

/** 点击部门树节点后加载对应人员。 */
function handleNodeClick(data: IDepartmentItem): void {
  void setUserList(data.id)
}

watch([() => user.value, () => dialogVisible.value], syncSelectedUser, {
  immediate: true,
  deep: true,
})

onMounted(loadDepartmentList)
</script>

<style lang="scss" scoped>
.base-user,
.user-input {
  width: 100%;
}

.user-selector {
  display: flex;
  width: 100%;
  max-height: 40vh;
}

.department-panel {
  width: 25%;
  margin-right: 8px;
  overflow: auto;
}

.user-panel {
  min-width: 0;
  flex: 1;
}

.select-radio {
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  border: 1px solid #dcdfe6;
  border-radius: 50%;
  cursor: pointer;
}

.select-radio.is-checked {
  border-color: #1560d1;
}

.select-radio.is-checked::before {
  position: absolute;
  top: 50%;
  left: 50%;
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1560d1;
  content: '';
  transform: translate(-50%, -50%);
}
</style>
