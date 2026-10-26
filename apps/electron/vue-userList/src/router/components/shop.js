// 信息总览
import home from '@/views/home';
export default {
  path: '/shopList',
  username: 'shopList',
  component: home,
  children: [
    {
      path: '',
      component: () => import('@/views/shop/index'),meta: { title: '信息总览', icon: 'el-icon-s-promotion' },
    },
    {
      path: '/shopList/shopDetails',
      component: () => import('@/views/shop/components/shopDetails.vue'),meta: { title: '详情-信息总览'}
    },
  ],
};