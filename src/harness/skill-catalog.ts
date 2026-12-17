// 内置技能唯一事实源：前端（$技能展开、技能页）与后端（skillsPlugin 注册）共用，
// 两端各自的结构类型与之结构兼容，避免逐字重复维护。

export type SkillCatalogRecord = {
  name: string;
  description: string;
  prompt: string;
  enabled: boolean;
};

export const BUILTIN_SKILLS: SkillCatalogRecord[] = [
  {
    name: "review",
    description: "按代码审查方式查看当前问题",
    prompt: "请像代码审查一样指出风险、遗漏测试和可简化之处。",
    enabled: true,
  },
  {
    name: "explain",
    description: "用更清楚的方式解释",
    prompt: "请用简洁的步骤解释，并补充一个最小例子。",
    enabled: true,
  },
];
