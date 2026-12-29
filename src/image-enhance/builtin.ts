import { builtinEnhanceProfiles } from "./models";
import type { BuiltinEnhanceProfile, BuiltinEnhanceProfileInfo } from "./types";

// 读取随代码分发的内置训练配置或开发环境临时注册的配置。
export function listBuiltinEnhanceProfiles(): BuiltinEnhanceProfileInfo[] {
  return builtinEnhanceProfiles.map(profile => ({
    id: profile.id, builtin: true as const, createdAt: profile.createdAt, items: profile.items,
    samples: profile.samples, description: profile.description, ...(profile.label ? { label: profile.label } : {}),
    ...(profile.renderer ? { renderer: profile.renderer } : {}),
  }));
}

export function findBuiltinEnhanceProfile(id: string | undefined) {
  if (!id) return undefined;
  return builtinEnhanceProfiles.find(profile => profile.id === id);
}

// 开发环境自动训练后立即注册，无需重启服务即可在当前进程选用。
export function registerBuiltinEnhanceProfile(profile: BuiltinEnhanceProfile) {
  const index = builtinEnhanceProfiles.findIndex(item => item.id === profile.id);
  if (index >= 0) builtinEnhanceProfiles[index] = profile;
  else builtinEnhanceProfiles.push(profile);
}

// 将训练结果写成 TypeScript 源码并重建注册表，供后续构建直接打包。
export async function embedBuiltinEnhanceProfile(modelsDir: string, profile: BuiltinEnhanceProfile) {
  const { mkdir, readdir, writeFile } = await import("node:fs/promises");
  const { join, resolve } = await import("node:path");
  if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(profile.id)) throw new Error("内置配置编号须为小写字母、数字和连字符");
  const directory = resolve(modelsDir);
  await mkdir(directory, { recursive: true });
  const fileName = `${profile.id}.ts`;
  const data = JSON.stringify({
    id: profile.id, ...(profile.label ? { label: profile.label } : {}), description: profile.description,
    createdAt: profile.createdAt, items: profile.items, samples: profile.samples, lutSize: profile.lutSize,
    matrix: profile.matrix, bias: profile.bias, ...(profile.polynomial ? { polynomial: profile.polynomial } : {}), sharpen: profile.sharpen, denoise: profile.denoise, ...(profile.renderer ? { renderer: profile.renderer } : {}), cube: profile.cube,
  }, null, 2);
  const source = `import type { BuiltinEnhanceProfile } from "../types";\n\n// 训练入口生成的内置增强配置，包含色彩映射 LUT 与锐化参数。\nexport const profile: BuiltinEnhanceProfile = ${data};\n`;
  await writeFile(join(directory, fileName), source, "utf8");
  const names = (await readdir(directory)).filter(name => name.endsWith(".ts") && name !== "index.ts").sort();
  const identifiers = names.map((name, index) => ({ name, identifier: `profile${index}` }));
  const lines = ['import type { BuiltinEnhanceProfile } from "../types";'];
  for (const { name, identifier } of identifiers) lines.push(`import { profile as ${identifier} } from "./${name.slice(0, -3)}";`);
  lines.push("");
  lines.push("// 由开发训练入口自动生成，汇总随代码分发的内置增强配置。");
  lines.push(`export const builtinEnhanceProfiles: BuiltinEnhanceProfile[] = [${identifiers.map(item => item.identifier).join(", ")}];`);
  lines.push("");
  await writeFile(join(directory, "index.ts"), lines.join("\n"), "utf8");
  registerBuiltinEnhanceProfile(profile);
  return { codeFile: join(directory, fileName), registryFile: join(directory, "index.ts") };
}
