import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// 使用 Vue 官方插件编译演示页面，静态产物输出到明确的 dist 目录。
export default defineConfig({ plugins: [vue()], base: '/' });
