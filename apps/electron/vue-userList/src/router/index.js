import Vue from 'vue'
import VueRouter from 'vue-router'
import Login from '@/views/login'
import userssionRouter from './components/userssion'
import shopRouter from './components/shop'

Vue.use(VueRouter)

/**
 * 业务模块路由：带 meta.isMenu 的会被左侧菜单渲染（见 views/home.vue）。
 * vue-router 3 的 route.meta 只取最后匹配记录的 meta（不做父子合并），
 * 所以这里把父路由的 title 下发给没有 title 的子路由，保证空的默认子路由 tab 标题不为空。
 */
const inheritTitle = (route) => ({
  ...route,
  children: (route.children || []).map((child) => ({
    ...child,
    meta: { title: route.meta.title, ...(child.meta || {}) },
  })),
})

const businessRoutes = [userssionRouter, shopRouter].map(inheritTitle)

/** 基础路由：登录、错误页、布局与重定向，不参与菜单渲染 */
const baseRoutes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: Login },
  { path: '/404', name: 'error', component: () => import('@/404.vue') },
  { path: '/home', redirect: '/shopList' },
  { path: '/home', name: 'home', component: () => import('@/views/home') },
]

const router = new VueRouter({
  // Electron 以本地文件方式加载页面，必须使用 hash 模式
  mode: 'hash',
  // 部署到子目录时再放开：base: '/hr/',
  scrollBehavior: () => ({ y: 0 }),
  routes: [
    ...baseRoutes,
    ...businessRoutes,
    // 兜底：未匹配的地址统一跳 404，避免出现空白页
    { path: '*', redirect: '/404' },
  ],
})

/**
 * 统一吞掉导航失败（重复跳转、被守卫中断等），避免控制台出现未捕获的 Promise 异常。
 * 真实异常依旧抛出，不会被静默忽略。
 */
const handleNavigationError = (err) => {
  if (VueRouter.isNavigationFailure && VueRouter.isNavigationFailure(err)) {
    return err
  }
  throw err
}

const originalPush = VueRouter.prototype.push
const originalReplace = VueRouter.prototype.replace

VueRouter.prototype.push = function push(location, onComplete, onAbort) {
  // 显式传了回调时保持 vue-router 原生行为
  if (onComplete || onAbort) {
    return originalPush.call(this, location, onComplete, onAbort)
  }
  return originalPush.call(this, location).catch(handleNavigationError)
}

VueRouter.prototype.replace = function replace(location, onComplete, onAbort) {
  if (onComplete || onAbort) {
    return originalReplace.call(this, location, onComplete, onAbort)
  }
  return originalReplace.call(this, location).catch(handleNavigationError)
}

// 登录态校验（现在登录页免校验，需要时把下面几行打开即可）
// import { getItem } from '@/utils/token'
// const WHITE_LIST = ['/login', '/404']
// router.beforeEach((to, from, next) => {
//   if (WHITE_LIST.includes(to.path)) return next()
//   if (!getItem('token')) return next('/login')
//   next()
// })

export { businessRoutes }
export default router
