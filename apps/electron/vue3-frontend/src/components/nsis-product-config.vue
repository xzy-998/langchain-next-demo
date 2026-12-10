<script setup lang="ts">
import { computed, markRaw, onBeforeUnmount, ref, watch } from "vue";
import { FolderOpened, Refresh, Upload } from "@element-plus/icons-vue";
import { ElMessage, type UploadFile, type UploadInstance } from "element-plus";
import { Editor as licenseEditor, Toolbar as licenseEditorToolbar } from "@wangeditor/editor-for-vue";
import { DomEditor, type IDomEditor } from "@wangeditor/editor";
import dompurify from "dompurify";
import "@wangeditor/editor/dist/css/style.css";
import { displayInstallerVersion, type localArtifactVersion } from "../utils/version-plan";
import localArtifactVersions from "./local-artifact-versions.vue";

type backgroundKey = "welcomeBackground" | "directoryBackground" | "finishBackground" | "uninstallBackground";
type iconKey = "appIcon" | "installIcon" | "uninstallIcon";

const props = defineProps<{
  modelValue: nsisConfig;
  disabled: boolean;
  standaloneMode: boolean;
  configSaving?: boolean;
  canSaveConfig?: boolean;
  defaultIcons?: { appIcon: string; installIcon: string; uninstallIcon: string };
  localVersions?: localArtifactVersion[];
  localVersionsLoading?: boolean;
  projectNodeHint?: string;
}>();
const emit = defineEmits<{
  "update:modelValue": [value: nsisConfig];
  templateChange: [value: templateType];
  chooseBackground: [key: backgroundKey];
  resetBackground: [key: backgroundKey];
  chooseIcon: [key: iconKey];
  resetIcon: [key: iconKey];
  chooseCertificate: [];
  resetCertificate: [];
  saveConfig: [];
}>();
// 复制安装配置并将版本号规范为界面展示格式。
function withDisplayVersion(value: nsisConfig): nsisConfig {
  const version = displayInstallerVersion(value.version);
  return version === value.version ? { ...value } : { ...value, version };
}

const localConfig = ref<nsisConfig>(withDisplayVersion(props.modelValue));
const licenseUploadRef = ref<UploadInstance>();
const licenseImporting = ref(false);
const licenseEditorRef = ref<IDomEditor>();
// 工具栏只提供安装协议 RTF 支持的文字排版功能。
const licenseToolbarConfig = { toolbarKeys: ["headerSelect", "bold", "italic", "underline", "through", "color", "bgColor", "fontSize", "bulletedList", "numberedList", "justifyLeft", "justifyCenter", "justifyRight", "undo", "redo"] };
// 关闭默认悬浮菜单，统一通过上方工具栏编辑安装器支持的格式。
const licenseEditorConfig = { placeholder: "填写协议正文，或上传 docx；留空时安装协议正文也为空", scroll: true, hoverbarKeys: { text: { menuKeys: [] }, table: { menuKeys: [] } } };

// 清理导入及回显内容，仅保留协议支持的文字节点和排版属性。
function sanitizeLicenseHtml(value: string) {
  const content = dompurify.sanitize(value, {
    ALLOWED_TAGS: ["p", "div", "br", "span", "strong", "b", "em", "i", "u", "s", "del", "sup", "sub", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["style", "start", "colspan", "rowspan"],
    RETURN_DOM: true,
  }) as HTMLElement;
  // 仅保留 RTF 已实现的内联样式，去掉外部背景、定位等网页专用样式。
  content.querySelectorAll<HTMLElement>("[style]").forEach((element) => {
    const style = element.style;
    // 按受支持的属性名称提取样式值，并重新拼接内联样式声明。
    const declarations = ["color", "background-color", "font-size", "text-align"].map((name) => `${name}:${style.getPropertyValue(name)}`).join(";");
    element.setAttribute("style", declarations);
  });
  return content.innerHTML;
}

// 按保存格式回显正文，旧的纯文本经转义后显示为段落。
const licenseHtml = computed({
  // 为编辑器读取安全 HTML，避免旧协议中的尖括号被识别为标签。
  get() {
    if (localConfig.value.licenseFormat === "html") return sanitizeLicenseHtml(localConfig.value.licenseContent);
    const text = document.createElement("div");
    text.textContent = localConfig.value.licenseContent;
    // 将原有正文逐行包装成段落，空行保留换行占位。
    return text.innerHTML.split(/\r?\n/).map((line) => `<p>${line || "<br>"}</p>`).join("");
  },
  // 将富文本与格式标识一起保存，空编辑器保持空正文。
  set(value: string) {
    localConfig.value.licenseContent = licenseEditorRef.value?.getText().trim() ? sanitizeLicenseHtml(value) : "";
    localConfig.value.licenseFormat = "html";
  },
});

// 保留编辑器原始实例，沿用参考组件的实例管理方式。
function handleLicenseEditorCreated(editor: IDomEditor) {
  licenseEditorRef.value = markRaw(editor);
  syncLicenseEditorDisabled();
}

// 构建及文档导入期间禁止修改正文。
function syncLicenseEditorDisabled() {
  if (props.disabled || licenseImporting.value) licenseEditorRef.value?.disable();
  else licenseEditorRef.value?.enable();
}

// 先取消当前编辑器尚未执行的选区节流回调，避免销毁后访问已移除的实例。
function destroyLicenseEditor() {
  const editor = licenseEditorRef.value;
  if (!editor) return;
  const textArea = DomEditor.getTextarea(editor) as unknown as { onDOMSelectionChange: { cancel: () => void } };
  textArea.onDOMSelectionChange.cancel();
  editor.destroy();
  licenseEditorRef.value = undefined;
}

// 监听构建和导入状态变化，同步编辑器的可编辑状态。
watch(() => props.disabled || licenseImporting.value, syncLicenseEditorDisabled);
// 页面卸载前调用统一销毁方法，释放编辑器资源。
onBeforeUnmount(destroyLicenseEditor);

// 从本机 docx 导入标题、段落、强调和列表等富文本内容。
async function importLicense(file: UploadFile) {
  if (!file.raw || props.disabled || licenseImporting.value) return;
  const config = localConfig.value;
  licenseImporting.value = true;
  try {
    if (!/\.docx$/i.test(file.name)) throw new Error("请选择 .docx 格式的 Word 文档");
    if (file.raw.size > 10 * 1024 * 1024) throw new Error("协议文档不能超过 10 MB");
    const { convertToHtml } = await import("mammoth");
    const result = await convertToHtml({ arrayBuffer: await file.raw.arrayBuffer() }, { styleMap: ["u => u", "strike => s"] });
    const content = sanitizeLicenseHtml(result.value);
    if (!new DOMParser().parseFromString(content, "text/html").body.textContent?.trim()) throw new Error("文档中没有可导入的文字，请检查文档内容");
    // 项目或模板切换后不再写回旧文件，避免覆盖另一个项目的协议。
    if (localConfig.value !== config || props.disabled) return;
    localConfig.value = { ...config, licenseContent: content, licenseFormat: "html" };
    ElMessage.success("协议正文已导入，可继续编辑");
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    ElMessage.error(/^(请选择|协议文档|文档中)/.test(message) ? message : "无法读取该 docx，请确认文件未损坏且未加密");
  } finally {
    licenseImporting.value = false;
    licenseUploadRef.value?.clearFiles();
  }
}

const iconFields: Array<{ key: iconKey; label: string; help: string }> = [
  { key: "appIcon", label: "应用图标", help: "用于已安装程序的窗口、任务栏、快捷方式和 app.ico。上传后覆盖内置默认图标。" },
  { key: "installIcon", label: "安装程序图标", help: "用于安装包 exe 和安装向导。上传后覆盖模板默认图标。" },
  { key: "uninstallIcon", label: "卸载程序图标", help: "用于卸载程序和卸载向导。上传后覆盖模板默认图标。" },
];

const backgroundFields: Array<{ key: backgroundKey; label: string; help: string }> = [
  { key: "welcomeBackground", label: "安装首页背景", help: "用于安装首页和正在安装页顶部 480×250 图，留空使用模板默认图片。" },
  { key: "directoryBackground", label: "安装目录背景", help: "只替换展开后的路径面板背景，不改变顶部横幅。" },
  { key: "finishBackground", label: "安装完成背景", help: "用于安装成功后的完成页面。" },
  { key: "uninstallBackground", label: "卸载页面背景", help: "用于卸载确认、进度与完成页面。" },
];

// 判断两份 NSIS 表单配置是否包含相同内容，避免父子组件重复写回。
function isSameConfig(left: nsisConfig, right: nsisConfig) {
  return JSON.stringify(left) === JSON.stringify(right);
}

// 同步父组件切换模板或方案后的配置，内容未变化时不重复克隆。
watch(() => props.modelValue, (value) => {
  const next = withDisplayVersion(value);
  if (!isSameConfig(localConfig.value, next)) localConfig.value = next;
}, { deep: true });

// 将用户编辑后的表单值同步给主页面，父组件已有相同内容时不重复触发。
watch(localConfig, (value) => {
  if (!isSameConfig(value, props.modelValue)) emit("update:modelValue", { ...value });
}, { deep: true });

// 切换皮肤模板并请求主页面载入默认资源。
function changeTemplate(value: templateType) {
  emit("templateChange", value);
}

// 切换 Windows 运行时，并同步该运行时允许的默认架构。
function changeWindowsRuntime(value: string | number | boolean | undefined) {
  const runtime = value === "win7" ? "win7" : "current";
  localConfig.value.windowsRuntime = runtime;
  localConfig.value.windowsArch = runtime === "win7" ? (localConfig.value.windowsArch || "x64") : "x64";
}

// 仅接受 x64 或 ia32 架构选项并写入安装配置。
function changeWindowsArch(value: string | number | boolean | undefined) {
  if (value === "x64" || value === "ia32") localConfig.value.windowsArch = value;
}

// 打包配置可选的标题栏预设颜色，覆盖常见品牌色。
const headerColorPresets = ["#FFC0CB", "#F56C6C", "#E6A23C", "#67C23A", "#409EFF", "#0F172A", "#FFFFFF"];

// 更新标题栏颜色并请求开发窗口实时预览；安装包窗口没有预览通道时静默忽略。
function changeHeaderColor(value: string | null | undefined) {
  const color = String(value || "").trim();
  localConfig.value.headerColor = color;
  const preview = window.workbenchApi?.previewHeaderColor?.({ color });
  if (preview && typeof preview.catch === "function") preview.catch(() => {});
}

// 返回图标输入框展示文案，未自定义时显示默认说明。
function getIconDisplay(key: iconKey) {
  const value = String(localConfig.value[key] || "");
  const fallback = String(props.defaultIcons?.[key] || "");
  if (!value || value === fallback) return "使用默认图标";
  return value;
}

// 判断当前图标是否已被用户替换，用于启用恢复默认。
function canResetIcon(key: iconKey) {
  const value = String(localConfig.value[key] || "");
  const fallback = String(props.defaultIcons?.[key] || "");
  return Boolean(value && value !== fallback);
}

</script>

<template>
  <div class="nsis-config-content">
    <div class="section-heading">
      <div>
        <h1>{{ standaloneMode ? "内置 NestJS 安装包" : "安装包配置" }}</h1>
        <p v-if="standaloneMode">安装包包含动漫前端和 NestJS，打开应用时自动启动后端。</p>
        <p v-else>保存到当前项目 .electron-workbench/config.json，不纳入 Git；普通打包与流水线共用。</p>
      </div>
      <!-- 模板切换与项目本机配置保存入口。 -->
      <div class="project-config-actions">
        <el-button type="primary" plain :loading="configSaving" :disabled="disabled || !canSaveConfig" @click="emit('saveConfig')">保存配置</el-button>
        <el-segmented v-if="!standaloneMode" v-model="localConfig.template" :options="[{ label: 'Demo 1', value: 'demo1' }, { label: 'Demo 2', value: 'demo2' }]" :disabled="disabled" @change="changeTemplate" />
      </div>
    </div>

    <el-form :model="localConfig" :disabled="disabled || licenseImporting" label-position="top">
      <div class="form-section">
        <h2>产品信息</h2>
        <p v-if="!standaloneMode" class="section-help">设置应用名称、版本及发布者信息。</p>
        <div class="form-grid">
          <el-form-item v-if="!standaloneMode" label="产品名称" required><el-input v-model="localConfig.productName" /><p class="field-help">显示在安装界面、开始菜单和卸载列表中。</p></el-form-item>
          <el-form-item label="产品版本" required>
            <el-input v-model="localConfig.version" placeholder="例如 1.0.12" />
            <p class="field-help">{{ standaloneMode ? "只允许三段，例如 1.0.12。写入逐帧动漫工坊安装包。" : "只允许三段，例如 1.0.12。写入安装包、latest.yml 和应用内版本比较。" }}</p>
            <local-artifact-versions :versions="localVersions || []" :current="localConfig.version" :loading="localVersionsLoading" @select="localConfig.version = $event" />
          </el-form-item>
          <template v-if="!standaloneMode">
            <el-form-item label="系统通知名称"><el-input v-model="localConfig.notificationTitle" placeholder="通知" /><p class="field-help">显示在系统通知左上角。留空则为「通知」，通知内容不再重复该名称。</p></el-form-item>
            <el-form-item label="发布者"><el-input v-model="localConfig.publisher" /><p class="field-help">显示在系统应用与功能中。</p></el-form-item>
            <el-form-item label="工作区标识"><el-input model-value="按项目工作区自动生成" disabled /><p class="field-help">同一工作区保持一致，名称与安装信息可修改，禁止跨工作区更新。</p></el-form-item>
            <el-form-item label="法律声明"><el-input v-model="localConfig.legal" /><p class="field-help">写入主程序版本信息。</p></el-form-item>
          </template>
          <el-form-item label="标题栏颜色">
            <div class="header-color-field">
              <el-color-picker :model-value="localConfig.headerColor || ''" :predefine="headerColorPresets" @change="changeHeaderColor" />
              <span class="header-color-value">{{ localConfig.headerColor || "默认粉色" }}</span>
              <el-button v-if="localConfig.headerColor" link type="primary" @click="changeHeaderColor('')">恢复默认</el-button>
            </div>
            <div class="header-color-preview" :style="{ backgroundColor: localConfig.headerColor || '#ffc0cb' }">
              <span class="header-color-preview-label">标题栏预览</span>
              <span class="header-color-preview-title">{{ localConfig.productName || "应用名称" }}</span>
            </div>
            <p class="field-help">打包后应用顶部标题栏的背景颜色，选色即可在上方预览条查看效果，打包前记得保存配置。留空使用默认粉色。</p>
          </el-form-item>
          <el-form-item v-if="!standaloneMode" class="full-width-field" label="页面构建命令">
            <el-input v-model="localConfig.buildCommand" placeholder="留空默认 npm run build" clearable />
            <p class="field-help">打包时用来构建业务页面。留空则执行 npm run build。可填写 npm run build:prod、pnpm run build:h5、yarn build 等。</p>
            <p v-if="projectNodeHint" class="field-help">{{ projectNodeHint }}</p>
          </el-form-item>
        </div>
      </div>

      <div class="form-section">
        <h2>{{ standaloneMode ? "目标系统" : "安装与更新" }}</h2>
        <p v-if="!standaloneMode" class="section-help">配置目标系统、安装位置和应用更新目录。</p>
        <div class="form-grid">
          <el-form-item label="Windows 兼容">
            <el-radio-group :model-value="localConfig.windowsRuntime || 'current'" @update:model-value="changeWindowsRuntime">
              <el-radio-button value="current">Windows 10+</el-radio-button>
              <el-radio-button value="win7">Windows 7</el-radio-button>
            </el-radio-group>
            <p class="field-help">默认生成 Windows 10+ 64 位包。Windows 7 使用 Electron 22，可选 32 位或 64 位。</p>
          </el-form-item>
          <el-form-item v-if="(localConfig.windowsRuntime || 'current') === 'win7'" label="Windows 架构">
            <el-radio-group :model-value="localConfig.windowsArch || 'x64'" @update:model-value="changeWindowsArch">
              <el-radio-button value="x64">64 位</el-radio-button>
              <el-radio-button value="ia32">32 位</el-radio-button>
            </el-radio-group>
            <p class="field-help">老电脑如果是 32 位系统，选 32 位。产物和更新目录会与 64 位分开。</p>
          </el-form-item>
          <template v-if="!standaloneMode">
            <el-form-item label="安装包文件名" required><el-input v-model="localConfig.outputName" /><p class="field-help">Windows 安装程序建议以 .exe 结尾。</p></el-form-item>
            <el-form-item label="安装目录名称"><el-input v-model="localConfig.installAppendPath" /><p class="field-help">追加到用户选择安装路径后的目录名。</p></el-form-item>
            <el-form-item label="默认安装路径"><el-input v-model="localConfig.defaultSetupPath" placeholder="留空使用系统默认安装目录" /><p class="field-help">填写完整路径可自定义安装目录；留空时由安装程序读取系统 Program Files 目录。</p></el-form-item>
            <el-form-item class="full-width-field" label="自动更新地址"><el-input v-model="localConfig.updateFeedUrl" placeholder="留空则使用本地更新" /><p class="field-help">填写 http(s) 更新目录，应用从中下载更新信息和安装包；留空使用本机更新目录。</p></el-form-item>
          </template>
        </div>
      </div>

      <div v-if="!standaloneMode" class="form-section">
        <h2>许可协议</h2>
        <p class="section-help">设置安装向导中的协议入口与正文。</p>
        <div class="form-grid">
          <el-form-item label="许可协议显示文字"><el-input v-model="localConfig.licenseAgreementText" /><p class="field-help">安装页协议入口显示的名称。</p></el-form-item>
          <el-form-item class="full-width-field license-content-field" label="许可协议正文">
            <div class="license-toolbar">
              <span>可直接填写，也可从 Word 文档导入</span>
              <el-upload ref="licenseUploadRef" accept=".docx" :auto-upload="false" :show-file-list="false" :disabled="disabled || licenseImporting" :on-change="importLicense">
                <el-button type="primary" plain :icon="Upload" :loading="licenseImporting" :disabled="disabled">上传 docx</el-button>
              </el-upload>
            </div>
            <!-- 沿用 tender 项目 WangEditor 的工具栏与编辑区域结构。 -->
            <div class="license-editor-box" :class="{ 'editor-disabled': disabled || licenseImporting }">
              <license-editor-toolbar class="editor-toolbar" :editor="licenseEditorRef" :default-config="licenseToolbarConfig" mode="default" />
              <license-editor v-model="licenseHtml" class="editor-content" :style="{ height: '340px' }" :default-config="licenseEditorConfig" mode="default" @on-created="handleLicenseEditorCreated" />
            </div>
            <p id="license-content-help" class="field-help">支持 10 MB 以内的 .docx，导入后替换正文。安装时保留标题、加粗、斜体、下划线、颜色、字号、对齐、列表与基础表格；不保留图片及 Word 页面布局。</p>
          </el-form-item>
        </div>
      </div>

      <div class="form-section">
        <h2>代码签名</h2>
        <p class="section-help">配置证书和签名检查策略。</p>
        <div class="form-grid">
          <el-form-item label="产物签名策略">
            <el-radio-group v-model="localConfig.signaturePolicy">
              <el-radio-button value="warning">仅提示</el-radio-button>
              <el-radio-button value="blocked">未通过则阻断</el-radio-button>
            </el-radio-group>
            <p class="field-help">构建后自动签名并检查；发布方案建议使用阻断。</p>
          </el-form-item>
          <el-form-item label="代码签名证书">
            <div class="background-controls">
              <el-input :model-value="localConfig.signCertificatePath || '未选择，构建时跳过签名'" readonly />
              <el-tooltip content="选择 PFX/P12/CER"><el-button :icon="FolderOpened" aria-label="选择签名证书" :disabled="disabled" @click="emit('chooseCertificate')" /></el-tooltip>
              <el-tooltip content="清除证书"><el-button text :icon="Refresh" aria-label="清除签名证书" :disabled="disabled || !localConfig.signCertificatePath" @click="emit('resetCertificate')" /></el-tooltip>
            </div>
            <p class="field-help">密码只从环境变量 WINDOWS_CERTIFICATE_PASSWORD 或 CSC_KEY_PASSWORD 读取，不会写入项目。</p>
          </el-form-item>
          <el-form-item label="时间戳服务器">
            <el-input v-model="localConfig.signTimestampUrl" placeholder="http://timestamp.digicert.com" />
            <p class="field-help">留空使用 DigiCert RFC3161 时间戳。</p>
          </el-form-item>
        </div>
      </div>

      <div v-if="!standaloneMode" class="form-section background-section">
        <h2>应用图标</h2>
        <p class="section-help">可分别更换应用、安装程序和卸载程序图标。支持 ICO、PNG、JPG、BMP；未上传时继续使用默认图标。</p>
        <div class="background-grid">
          <div v-for="field in iconFields" :key="field.key" class="background-item">
            <label>{{ field.label }}</label>
            <div class="background-controls">
              <el-input :model-value="getIconDisplay(field.key)" readonly />
              <el-tooltip content="选择图标"><el-button :icon="FolderOpened" aria-label="选择图标" :disabled="disabled" @click="emit('chooseIcon', field.key)" /></el-tooltip>
              <el-tooltip content="恢复默认"><el-button text :icon="Refresh" aria-label="恢复默认图标" :disabled="disabled || !canResetIcon(field.key)" @click="emit('resetIcon', field.key)" /></el-tooltip>
            </div>
            <p class="field-help">{{ field.help }}</p>
          </div>
        </div>
      </div>

      <div v-if="!standaloneMode" class="form-section background-section">
        <h2>安装界面背景</h2>
        <p class="section-help">选择图片后立即更新下方预览，构建只修改临时皮肤目录。</p>
        <div class="background-grid">
          <div v-for="field in backgroundFields" :key="field.key" class="background-item">
            <label>{{ field.label }}</label>
            <div class="background-controls">
              <el-input :model-value="localConfig[field.key] || '使用模板默认图片'" readonly />
              <el-tooltip content="选择图片"><el-button :icon="FolderOpened" aria-label="选择背景图片" @click="emit('chooseBackground', field.key)" /></el-tooltip>
              <el-tooltip content="恢复默认"><el-button text :icon="Refresh" aria-label="恢复默认背景" :disabled="!localConfig[field.key]" @click="emit('resetBackground', field.key)" /></el-tooltip>
            </div>
            <p class="field-help">{{ field.help }}</p>
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<style scoped>
.project-config-actions { display: flex; align-items: center; flex-shrink: 0; }
.project-config-actions > .el-button { margin-right: 12px; }
.header-color-field { display: flex; align-items: center; gap: 12px; width: 100%; }
.header-color-value { font-size: 13px; color: var(--el-text-color-regular); }
.header-color-preview { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; height: 40px; box-sizing: border-box; padding: 0 14px; margin-top: 10px; border-radius: 8px; }
.header-color-preview-label, .header-color-preview-title { font-size: 12px; color: #fff; mix-blend-mode: difference; }
</style>
