import { displayInstallerVersion } from "./version-plan";

export interface projectDifference {
  key: string;
  label: string;
  previousValue: string;
  nextValue: string;
}

// 表单只保留三段版本；旧的 1.0.12.0 按 1.0.12 显示。
function normalizeNsisVersion(version: string) {
  const value = displayInstallerVersion(version);
  // 项目脚手架常用 0.0.0 占位，不能直接写入 Windows 应用版本信息。
  if (/^0(?:\.0){2}$/.test(value)) return "";
  return value;
}

// 返回安装包表单使用的项目显示名，优先目录名而不是 package.json 的 name。
function getProjectProductName(project: any) {
  return String(project?.displayName || project?.name || "").trim();
}

// 去掉不能写入 Windows 安装路径和安装包文件名的字符。
function createSafeProductName(project: any) {
  const raw = getProjectProductName(project);
  return raw.replace(/[\\/:*?"<>|]/g, "-").replace(/[. ]+$/g, "") || "";
}

// 根据首次识别结果填充项目与 NSIS 默认配置。
export function createProjectDefaults(project: any, nsisDefaults: any) {
  const productName = createSafeProductName(project) || nsisDefaults.productName;
  return {
    ...nsisDefaults,
    productName,
    productPathname: `${productName}_PC`,
    installAppendPath: productName,
    defaultSetupPath: "",
    outputName: `${productName}_Setup.exe`,
    version: normalizeNsisVersion(project.version) || nsisDefaults.version,
    packageManager: project.packageManager || "npm",
    // 构建命令由用户填写，留空时执行 npm run build。
    buildCommand: "",
    packageCommand: project.commands?.package || "",
    packager: project.packager || "",
    artifactOutputDirectory: project.outputDirectories?.package?.[0] || "release",
    appIcon: nsisDefaults.appIcon || "",
  };
}

// 比较重新识别结果，只更新项目构建字段并保留用户的 NSIS 配置。
export function mergeProjectDetection(current: any, previousProject: any, nextProject: any) {
  const mapping = [
    { key: "productName", label: "产品名称", previousValue: getProjectProductName(previousProject), nextValue: getProjectProductName(nextProject) },
    { key: "version", label: "产品版本", previousValue: normalizeNsisVersion(previousProject?.version), nextValue: normalizeNsisVersion(nextProject?.version) },
    { key: "packageManager", label: "包管理器", previousValue: previousProject?.packageManager, nextValue: nextProject?.packageManager },
    { key: "buildCommand", label: "业务构建命令", previousValue: previousProject?.commands?.build, nextValue: nextProject?.commands?.build },
    { key: "packageCommand", label: "安装包构建命令", previousValue: previousProject?.commands?.package, nextValue: nextProject?.commands?.package },
    { key: "packager", label: "桌面打包器", previousValue: previousProject?.packager, nextValue: nextProject?.packager },
    { key: "artifactOutputDirectory", label: "产物目录", previousValue: previousProject?.outputDirectories?.package?.[0], nextValue: nextProject?.outputDirectories?.package?.[0] },
  ];
  const differences = mapping
    .filter((item) => String(item.previousValue || "") !== String(item.nextValue || ""))
    .map((item) => ({ ...item, previousValue: String(item.previousValue || ""), nextValue: String(item.nextValue || "") }));
  return {
    config: {
      // 保留用户填写或主动清空的构建命令，重新识别不覆盖。
      ...current,
      packageManager: nextProject.packageManager || current.packageManager,
      packageCommand: nextProject.commands?.package || current.packageCommand,
      packager: nextProject.packager || current.packager,
      artifactOutputDirectory: nextProject.outputDirectories?.package?.[0] || current.artifactOutputDirectory,
    },
    differences,
  };
}
