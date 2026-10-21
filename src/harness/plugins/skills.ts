import type { Plugin } from "../kernel";
import type { SystemPrompt } from "./system-prompt";

export type SkillRecord = {
  name: string;
  description: string;
  prompt: string;
  enabled: boolean;
};

export type SkillRegistry = {
  list: () => SkillRecord[];
  register: (skill: SkillRecord) => () => void;
  promptFor: (names: string[]) => string;
};

export const skillsPlugin: Plugin = {
  name: "skills",
  description: "技能与自定义提示词注册表",
  kind: "core",
  inject: ["systemPrompt"],
  apply(ctx) {
    const skills = new Map<string, SkillRecord>();
    const service: SkillRegistry = {
      list: () => [...skills.values()],
      register(skill) {
        skills.set(skill.name, skill);
        return () => skills.delete(skill.name);
      },
      promptFor(names) {
        return names
          .map((name) => skills.get(name.replace(/^\$/, "")))
          .filter((skill): skill is SkillRecord => Boolean(skill?.enabled))
          .map((skill) => `技能 ${skill.name}：${skill.prompt}`)
          .join("\n\n");
      },
    };
    service.register({
      name: "review",
      description: "按代码审查方式查看当前问题",
      prompt: "请像代码审查一样指出风险、遗漏测试和可简化之处。",
      enabled: true,
    });
    service.register({
      name: "explain",
      description: "用更清楚的方式解释",
      prompt: "请用简洁的步骤解释，并补充一个最小例子。",
      enabled: true,
    });
    ctx.provide("skills", service);
    const systemPrompt = ctx.get<SystemPrompt>("systemPrompt");
    return systemPrompt.add("skills", "用户可用 $技能名 触发技能。若消息中出现 $review 或 $explain，按对应技能约束回答。");
  },
};
