import type { BuiltinEnhanceProfile } from "../types";
import { profile as profile0 } from "./builtin-image-enhance";
import { profile as profile1 } from "./builtin-painterly";

// 由开发训练入口自动生成，汇总随代码分发的内置增强配置。
export const builtinEnhanceProfiles: BuiltinEnhanceProfile[] = [profile0, profile1];
