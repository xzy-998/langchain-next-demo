import type { Plugin } from "../kernel";
import type { SystemPrompt } from "./system-prompt";
import { BUILTIN_SKILLS } from "../skill-catalog";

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
        // 键统一小写：触发提取正则带 i 标志，$REVIEW 与 $review 必须命中同一条目。
        const key = skill.name.toLowerCase();
        skills.set(key, skill);
        return () => skills.delete(key);
      },
      promptFor(names) {
        return names
          .map((name) => skills.get(name.replace(/^\$/, "").toLowerCase()))
          .filter((skill): skill is SkillRecord => Boolean(skill?.enabled))
          .map((skill) => `技能 ${skill.name}：${skill.prompt}`)
          .join("\n\n");
      },
    };
    // 内置技能从唯一事实源注册，与前端共用同一份数据。
    for (const skill of BUILTIN_SKILLS) service.register(skill);
    ctx.provide("skills", service);
    const systemPrompt = ctx.get<SystemPrompt>("systemPrompt");
    return systemPrompt.add("skills", "用户可用 $技能名 触发技能。若消息中出现 $review 或 $explain，按对应技能约束回答。");
  },
};
