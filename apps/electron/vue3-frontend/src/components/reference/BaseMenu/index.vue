<template>
  <component :is="rootMenu"></component>
</template>

<script setup lang="tsx">
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElIcon, ElMenu, ElMenuItem, ElSubMenu } from 'element-plus'
import { useAppStore } from '@/stores/app'
import { filterMenusByPermission } from '@/utils/permission'
import type { IMenuItem } from '../types'

interface menuProps {
  menus?: IMenuItem[]
  collapse?: boolean
}

const props = withDefaults(defineProps<menuProps>(), {
  menus: () => [],
  collapse: false,
})
const emit = defineEmits<{
  select: [index: string]
}>()
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

/** 从根布局路由中读取当前平台的菜单配置。 */
const routeMenus = computed(() => {
  const rootRoute = router.options.routes.find((item) => item.path === '/')
  return (rootRoute?.children || []) as unknown as IMenuItem[]
})

/** 优先使用外部菜单，否则使用当前路由配置。 */
const sourceMenus = computed(() => props.menus.length ? props.menus : routeMenus.value)

/** 按当前 Pinia 用户权限生成可展示菜单。 */
const visibleMenus = computed(() => filterMenusByPermission(sourceMenus.value, appStore.userInfo))

/** 获取详情页对应的左侧菜单路径。 */
const activeMenu = computed(() => String(route.meta.activeMenu || route.path))

/** 将 Element Plus 的菜单选择事件传递给外层布局。 */
function handleSelect(index: string) {
  emit('select', index)
}

/** 获取菜单项用于路由跳转和组件渲染的唯一索引。 */
function getMenuIndex(menu: IMenuItem) {
  return menu.menuUrl || menu.url || menu.path || menu.menuName || menu.meta?.title || ''
}

/** 根据菜单配置和折叠状态渲染菜单图标。 */
function renderIcon(menu: IMenuItem, level: number) {
  const title = menu.menuName || menu.meta?.title || ''
  if (typeof menu.meta?.icon === 'string') {
    return (
      <img
        src={menu.meta.icon}
        alt=""
        class={[
          'base-side__menu-icon',
          { 'base-side__menu-icon--spaced': !props.collapse },
        ]}
      />
    )
  }

  const iconComponent = menu.meta?.icon
  if (iconComponent) {
    return (
      <ElIcon
        class={[
          'base-side__menu-icon',
          { 'base-side__menu-icon--spaced': !props.collapse },
        ]}
      >
        {h(iconComponent)}
      </ElIcon>
    )
  }

  if (props.collapse && level === 1) {
    return <div class="base-side__short-title">{title.substring(0, 2)}</div>
  }
}

/** 递归渲染普通菜单项或包含子项的菜单组。 */
function renderMenuItem(menu: IMenuItem, level = -1) {
  if (import.meta.env.PROD && menu.meta?.type === 'local') return null

  const title = menu.menuName || menu.meta?.title || ''
  const menuIndex = getMenuIndex(menu)
  if (menu.meta?.type === 'headerLine') {
    if (props.collapse) return null
    return <li key={menuIndex} class="base-side__section-title" role="presentation">{title}</li>
  }

  if (menu.children?.length) {
    return (
      <ElSubMenu
        key={menuIndex}
        index={menuIndex}
        v-slots={{
          title: () => (
            <>
              {renderIcon(menu, level)}
              <span class="base-side__menu-title">{title}</span>
            </>
          ),
        }}
      >
        {menu.children.map((item) => renderMenuItem(item, level + 1))}
      </ElSubMenu>
    )
  }

  return (
    <ElMenuItem
      key={menuIndex}
      index={menuIndex}
      disabled={menu.meta?.disabled}
      aria-disabled={menu.meta?.disabled ? 'true' : undefined}
      v-slots={{
        title: () => <span class="base-side__menu-title">{title}</span>,
      }}
    >
      {renderIcon(menu, level)}
    </ElMenuItem>
  )
}

/** 渲染侧边菜单主体。 */
function rootMenu() {
  return (
    <ElMenu
      class="base-side__menu"
      defaultActive={activeMenu.value}
      router
      collapse={props.collapse}
      collapseTransition={false}
      uniqueOpened
      onSelect={handleSelect}
      backgroundColor="var(--color-sidebar, #17211c)"
      textColor="var(--color-sidebar-text, #d6e1da)"
      activeTextColor="#ffffff"
      popperClass="base-menu-popup"
    >
      {visibleMenus.value.map((item) => renderMenuItem(item, 1))}
    </ElMenu>
  )
}
</script>

<style lang="scss">
@use './style.scss';
</style>
