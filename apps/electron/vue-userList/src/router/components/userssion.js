// 信息修改模块路由（结构与 ./shop.js 保持一致）
import home from '@/views/home'

export default {
  path: '/userssionList',
  component: home,
  meta: { title: '信息修改', icon: 'el-icon-s-order', isMenu: true },
  children: [
    {
      path: '',
      name: 'userssionIndex',
      component: () => import('@/views/userssion/index'),
    },
    {
      path: 'informationDetails',
      name: 'informationDetails',
      component: () => import('@/views/userssion/components/informationDetails.vue'),
      meta: { title: '详情-信息修改' },
    },
  ],
}
