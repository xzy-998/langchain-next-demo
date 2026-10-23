<script setup>
import { ref } from 'vue';
const count = ref(0);
// 点击计数验证生产部署后 Vue 响应式和事件绑定仍正常工作。
function increment() { count.value++; }
</script>
<template>
  <!-- 演示页面用于验证扫描、Git 历史、生产构建与本机 HTTP 部署。 -->
  <main><small>LOCAL PROJECT MANAGER / DEPLOYMENT CHECK</small><h1>Vue 3 部署成功</h1><p>这个页面来自全新创建的 Vue 项目。</p><button @click="increment">已验证交互 {{ count }} 次</button><footer>Vue 3 · Vite · 本机静态部署</footer></main>
</template>
<style scoped>
main{font-family:"Segoe UI","Microsoft YaHei",sans-serif;color:#dce8e3;background:#13231c;min-height:100vh;box-sizing:border-box;padding:15vh 10vw}small{color:#8eb7a3;letter-spacing:2px;font-size:11px}h1{font-size:44px;font-weight:550;color:#9be9c3;margin:30px 0 15px}p{color:#a3b9ad}button{margin-top:30px;padding:14px 24px;border:1px solid #8ed9b5;border-radius:8px;background:#9be9c3;color:#133622;cursor:pointer;font-size:15px}footer{margin-top:90px;color:#6e9581;font-size:12px}
</style>
