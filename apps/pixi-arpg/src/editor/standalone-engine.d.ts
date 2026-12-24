// Vite 虚拟模块：内容为内联了 PixiJS 与游戏逻辑的独立运行脚本。
declare module 'virtual:standalone-engine' {
  const code: string;
  export default code;
}
