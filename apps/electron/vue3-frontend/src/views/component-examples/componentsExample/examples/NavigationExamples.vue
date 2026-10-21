<template>
  <div>
    <ExampleBlock title="BaseHeader" tag="页头" :code="headerCode">
      <div class="framed-preview">
        <BaseHeader>
          <BaseButton size="small" type="primary">页头操作</BaseButton>
        </BaseHeader>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseBreadcrumb" tag="页面标题" :code="breadcrumbCode">
      <div class="framed-preview">
        <BaseBreadcrumb>
          <BaseButton size="small" type="primary">新增</BaseButton>
        </BaseBreadcrumb>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseMenu" tag="权限菜单" :code="menuCode">
      <div class="menu-toolbar">
        <el-switch v-model="menuCollapsed" active-text="折叠菜单" />
      </div>
      <div class="menu-preview" :class="{ 'menu-preview--collapsed': menuCollapsed }">
        <BaseMenu :menus="menuItems" :collapse="menuCollapsed" />
      </div>
    </ExampleBlock>

    <ExampleBlock title="BasePage" tag="页面容器" :code="pageCode">
      <div class="page-preview">
        <BasePage>
          <template #bread>
            <BaseButton size="small" type="primary">导出</BaseButton>
          </template>
          <div class="page-content">页面主体内容</div>
        </BasePage>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseEmpty / BaseDemoEmpty" tag="路由容器" :code="emptyCode">
      <div class="route-shell-list">
        <div class="route-shell-item">
          <strong>BaseEmpty</strong>
          <BaseEmpty />
        </div>
        <div class="route-shell-item">
          <strong>BaseDemoEmpty</strong>
          <BaseDemoEmpty />
        </div>
      </div>
    </ExampleBlock>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Files, Tools, TrendCharts } from '@element-plus/icons-vue'
import BaseBreadcrumb from '@/components/BaseBreadcrumb/index.vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseEmpty from '@/components/BaseEmpty/index.vue'
import BaseHeader from '@/components/BaseHeader/index.vue'
import BaseMenu from '@/components/BaseMenu/index.vue'
import BasePage from '@/components/BasePage/index.vue'
import BaseDemoEmpty from '@/components/BaseDemoEmpty/index.vue'
import ExampleBlock from '../ExampleBlock.vue'

const menuCollapsed = ref(false)
const menuItems = [
  {
    path: '/test',
    meta: { title: '组件示例', icon: Tools },
  },
  {
    path: '/about',
    meta: { title: '合同管理', icon: Files },
    children: [
      { path: '/about/index1', meta: { title: '合同模板' } },
      { path: '/about/index2/children1', meta: { title: '合同履约', icon: TrendCharts } },
    ],
  },
]
const headerCode = `<BaseHeader>
  <BaseButton type="primary">页头操作</BaseButton>
</BaseHeader>`
const breadcrumbCode = `<BaseBreadcrumb>
  <BaseButton type="primary">新增</BaseButton>
</BaseBreadcrumb>`
const menuCode = `<template>
  <el-switch v-model="menuCollapsed" active-text="折叠菜单" />
  <BaseMenu :menus="menuItems" :collapse="menuCollapsed" />
</template>

<script setup>
import { ref } from 'vue'
import { Files, Tools, TrendCharts } from '@element-plus/icons-vue'
import BaseMenu from '@/components/BaseMenu/index.vue'

const menuCollapsed = ref(false)
const menuItems = [
  {
    path: '/test',
    meta: { title: '组件示例', icon: Tools },
  },
  {
    path: '/about',
    meta: { title: '合同管理', icon: Files },
    children: [
      { path: '/about/index1', meta: { title: '合同模板' } },
      { path: '/about/index2/children1', meta: { title: '合同履约', icon: TrendCharts } },
    ],
  },
]
<\/script>`
const pageCode = `<BasePage>
  <template #bread><BaseButton type="primary">导出</BaseButton></template>
  <div>页面主体内容</div>
</BasePage>`
const emptyCode = `// 用作包含子路由的父级路由组件
{ path: '/module', component: BaseEmpty, children: [...] }
{ path: '/demo', component: BaseDemoEmpty, children: [...] }`
</script>

<style lang="scss" scoped>
.framed-preview,
.page-preview {
  overflow: hidden;
  border: 1px solid #e4e7ec;
  border-radius: 4px;
}

.menu-toolbar {
  margin-bottom: 12px;
}

.menu-preview {
  width: 240px;
  min-height: 250px;
  overflow: hidden;
  background-color: var(--color-sidebar, #17211c);
  transition: width 0.2s;
}

.menu-preview--collapsed {
  width: 64px;
}

.page-preview {
  height: 260px;
}

.page-content {
  min-height: 130px;
  padding: 20px;
  color: #475467;
  background-color: #f7f9fc;
  box-sizing: border-box;
}

.route-shell-list {
  display: flex;
  align-items: stretch;
  flex-wrap: wrap;
}

.route-shell-item {
  width: 220px;
  min-height: 88px;
  margin-right: 16px;
  margin-bottom: 12px;
  padding: 18px;
  color: #344054;
  background-color: #f7f9fc;
  border: 1px dashed #c9d6e5;
  border-radius: 4px;
  box-sizing: border-box;
}
</style>
