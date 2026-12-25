// 信息总览模块路由
// 约定（新增业务模块照抄本文件结构即可）：
// 1. 父路由使用 home 布局并声明 meta.isMenu，左侧菜单按 meta.title / meta.icon 渲染；
// 2. 列表页是空路径默认子路由，菜单 index 直接使用父路由 path；
// 3. 详情等子路由写相对路径，完整路径由 vue-router 自动拼成 /shopList/xxx。
// 注意：父路由不要写 name（vue-router 3 会警告「命名路由含默认子路由」），命名交给具体页面。
import home from '@/views/home'

export default {
  path: '/shopList',
  component: home,
  meta: { title: '信息总览', icon: 'el-icon-s-promotion', isMenu: true },
  children: [
    {
      path: '',
      name: 'shopListIndex',
      component: () => import('@/views/shop/index'),
    },
    {
      path: 'shopDetails',
      name: 'shopDetails',
      component: () => import('@/views/shop/components/shopDetails.vue'),
      meta: { title: '详情-信息总览' },
    },
  ],
}
