<script setup lang="ts">
// MCP 服务器管理面板：cc-switch 卡片风格，配置本地 stdio 进程或远程 HTTP 服务，
// 状态与工具清单来自后端 /api/mcp 接口；接口尚未就绪时展示空态而不抛错。
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Delete, Edit, Plus, Refresh } from "@element-plus/icons-vue";

const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

type McpTransport = "stdio" | "http";
type ServerState = "connected" | "connecting" | "disconnected" | "error" | "disabled";

interface McpServer {
  id: string;
  name: string;
  transport: McpTransport;
  enabled: boolean;
  command: string;
  args: string[];
  env: Record<string, string>;
  cwd: string;
  url: string;
  headers: Record<string, string>;
}

interface McpServerPayload {
  id?: string;
  name: string;
  transport: McpTransport;
  enabled: boolean;
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  cwd?: string;
  url?: string;
  headers?: Record<string, string>;
}

interface McpStatusEntry {
  state: "connected" | "connecting" | "disconnected" | "error";
  error?: string;
  toolCount?: number;
}

interface McpTool {
  serverId: string;
  serverName: string;
  name: string;
  description: string;
}

const stateLabels: Record<ServerState, string> = { connected: "已连接", connecting: "连接中", disconnected: "已断开", error: "连接失败", disabled: "已停用" };

const servers = ref<McpServer[]>([]);
const statusMap = ref<Map<string, McpStatusEntry>>(new Map());
const tools = ref<McpTool[]>([]);
const checked = ref(false); // 是否完成过第一次加载尝试
const ready = ref(false); // 后端 MCP 接口是否可用
const loadError = ref("");
const loading = ref(false);

const editorOpen = ref(false);
const editingId = ref<string | null>(null); // null 表示新建
const saving = ref(false);
const formError = ref("");
const togglingId = ref("");
const deletingId = ref("");
const expanded = ref<Record<string, boolean>>({});

const form = ref({
  name: "",
  transport: "stdio" as McpTransport,
  command: "",
  argsText: "",
  envText: "",
  cwd: "",
  url: "",
  headersText: "",
});

const transportHint = computed(() =>
  form.value.transport === "stdio"
    ? "在本地启动一个子进程，通过标准输入输出交换工具信息，适合 npx / uvx 启动的本地服务。"
    : "连接远程 Streamable HTTP 服务，适合已经部署在线上的 MCP 服务器。",
);

// ---------- 数据归一化：后端响应形状宽松兼容，避免接口字段微调导致前端崩 ----------

function listOf(payload: unknown, keys: string[]): Record<string, unknown>[] {
  let source: unknown = payload;
  if (source && typeof source === "object" && !Array.isArray(source)) {
    const record = source as Record<string, unknown>;
    const firstArray = keys.map((key) => record[key]).find((value) => Array.isArray(value));
    if (firstArray) source = firstArray;
    else return [];
  }
  if (!Array.isArray(source)) return [];
  return source.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item));
}

function asStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (entry === undefined || entry === null) continue;
    result[key] = typeof entry === "string" ? entry : String(entry);
  }
  return result;
}

function normalizeServers(payload: unknown): McpServer[] {
  return listOf(payload, ["servers", "items", "list", "data"])
    .map((record) => {
      const transport: McpTransport = record.transport === "http" ? "http" : "stdio";
      const id = typeof record.id === "string" && record.id ? record.id : typeof record.name === "string" ? record.name : "";
      return {
        id,
        name: typeof record.name === "string" && record.name ? record.name : "未命名服务器",
        transport,
        enabled: record.enabled === undefined ? true : Boolean(record.enabled),
        command: typeof record.command === "string" ? record.command : "",
        args: Array.isArray(record.args) ? record.args.map(String) : [],
        env: asStringRecord(record.env),
        cwd: typeof record.cwd === "string" ? record.cwd : "",
        url: typeof record.url === "string" ? record.url : "",
        headers: asStringRecord(record.headers),
      } satisfies McpServer;
    })
    .filter((server) => server.id);
}

function buildStatusMap(payload: unknown): Map<string, McpStatusEntry> {
  const map = new Map<string, McpStatusEntry>();
  for (const record of listOf(payload, ["servers", "items", "list", "data"])) {
    const rawState = typeof record.state === "string" ? record.state : typeof record.status === "string" ? record.status : "";
    const state: McpStatusEntry["state"] =
      rawState === "connected" || rawState === "connecting" || rawState === "disconnected" || rawState === "error" ? rawState : "disconnected";
    const entry: McpStatusEntry = {
      state,
      error: typeof record.error === "string" && record.error ? record.error : undefined,
      toolCount: typeof record.toolCount === "number" ? record.toolCount : undefined,
    };
    const id = typeof record.id === "string" ? record.id : "";
    if (id) map.set(id, entry);
    const name = typeof record.name === "string" ? record.name : "";
    if (name && !map.has(name)) map.set(name, entry);
  }
  return map;
}

// 后端工具是扁平列表 { tools: [{ serverId, serverName, name: "mcp__<key>__<tool>", toolName, description }] }；兼容分组形状。
function normalizeTools(payload: unknown): McpTool[] {
  const flat = listOf(payload, ["tools", "groups", "items", "data"]);
  const result: McpTool[] = [];
  for (const record of flat) {
    const nested = Array.isArray(record.tools) ? record.tools : [record];
    const serverId = typeof record.serverId === "string" ? record.serverId : "";
    const serverName = typeof record.serverName === "string" ? record.serverName : typeof record.server === "string" ? record.server : "";
    for (const entry of nested) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const item = entry as Record<string, unknown>;
      const name = typeof item.name === "string" ? item.name : "";
      if (!name) continue;
      result.push({
        serverId: typeof item.serverId === "string" ? item.serverId : serverId,
        serverName: typeof item.serverName === "string" ? item.serverName : serverName,
        name,
        description: typeof item.description === "string" ? item.description : "",
      });
    }
  }
  return result;
}
// ---------- 请求封装：统一解析 JSON 与错误信息，失败都走可展示的错误 ----------

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (init?.body) headers["Content-Type"] = "application/json";
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!response.ok) {
    const record = data && typeof data === "object" ? data as Record<string, unknown> : null;
    const message = typeof record?.error === "string" && record.error
      ? record.error
      : typeof record?.message === "string" && record.message
        ? record.message
        : `请求失败（${response.status}）`;
    throw new Error(message);
  }
  return data;
}

async function loadAll() {
  loading.value = true;
  try {
    const [serverResult, statusResult, toolsResult] = await Promise.allSettled([
      requestJson("/api/mcp/servers"),
      requestJson("/api/mcp/status"),
      requestJson("/api/mcp/tools"),
    ]);
    if (serverResult.status === "rejected") throw serverResult.reason;
    servers.value = normalizeServers(serverResult.value);
    statusMap.value = statusResult.status === "fulfilled" ? buildStatusMap(statusResult.value) : new Map();
    tools.value = toolsResult.status === "fulfilled" ? normalizeTools(toolsResult.value) : [];
    ready.value = true;
    loadError.value = "";
  } catch (loadFailure) {
    ready.value = false;
    loadError.value = loadFailure instanceof Error ? loadFailure.message : "";
  } finally {
    checked.value = true;
    loading.value = false;
  }
}

onMounted(() => {
  void loadAll();
});

// ---------- 卡片展示 ----------

function statusFor(server: McpServer): McpStatusEntry | undefined {
  return statusMap.value.get(server.id) ?? statusMap.value.get(server.name);
}

function serverState(server: McpServer): ServerState {
  if (!server.enabled) return "disabled";
  return statusFor(server)?.state || "disconnected";
}

function detailMain(server: McpServer): string {
  if (server.transport === "http") return server.url;
  return [server.command, ...server.args].filter(Boolean).join(" ");
}

function detailExtra(server: McpServer): string {
  const parts: string[] = [];
  if (server.transport === "stdio") {
    if (server.cwd) parts.push(`工作目录 ${server.cwd}`);
    const envCount = Object.keys(server.env).length;
    if (envCount) parts.push(`${envCount} 个环境变量`);
  } else {
    const headerCount = Object.keys(server.headers).length;
    if (headerCount) parts.push(`${headerCount} 个请求头`);
  }
  return parts.join(" · ");
}

function errorFor(server: McpServer): string {
  return statusFor(server)?.error ?? "";
}

function toolsFor(server: McpServer): McpTool[] {
  return tools.value.filter((tool) => (tool.serverId ? tool.serverId === server.id : tool.serverName === server.name));
}

function visibleTools(server: McpServer): McpTool[] {
  const tools = toolsFor(server);
  return expanded.value[server.id] ? tools : tools.slice(0, 4);
}

function toggleTools(id: string) {
  expanded.value[id] = !expanded.value[id];
}

// ---------- 编辑表单 ----------

function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseKeyValueLines(text: string, separator: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of parseLines(text)) {
    const index = line.indexOf(separator);
    if (index <= 0) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + separator.length).trim();
    if (key) result[key] = value;
  }
  return result;
}

function serializeKeyValue(map: Record<string, string>, separator: string): string {
  return Object.entries(map)
    .map(([key, value]) => `${key}${separator}${value}`)
    .join("\n");
}

function closeEditor() {
  editorOpen.value = false;
  editingId.value = null;
  formError.value = "";
}

function openCreate() {
  editingId.value = null;
  form.value = { name: "", transport: "stdio", command: "", argsText: "", envText: "", cwd: "", url: "", headersText: "" };
  formError.value = "";
  editorOpen.value = true;
}

function openEdit(server: McpServer) {
  editingId.value = server.id;
  form.value = {
    name: server.name,
    transport: server.transport,
    command: server.command,
    argsText: server.args.join("\n"),
    envText: serializeKeyValue(server.env, "="),
    cwd: server.cwd,
    url: server.url,
    headersText: serializeKeyValue(server.headers, ":"),
  };
  formError.value = "";
  editorOpen.value = true;
}

function buildPayload(): McpServerPayload {
  const payload: McpServerPayload = {
    id: editingId.value ?? undefined,
    name: form.value.name.trim(),
    transport: form.value.transport,
    enabled: true,
  };
  if (editingId.value) {
    const existing = servers.value.find((server) => server.id === editingId.value);
    if (existing) payload.enabled = existing.enabled;
  }
  if (form.value.transport === "stdio") {
    payload.command = form.value.command.trim();
    payload.args = parseLines(form.value.argsText);
    payload.env = parseKeyValueLines(form.value.envText, "=");
    payload.cwd = form.value.cwd.trim();
  } else {
    payload.url = form.value.url.trim();
    payload.headers = parseKeyValueLines(form.value.headersText, ":");
  }
  return payload;
}

function payloadFromServer(server: McpServer): McpServerPayload {
  return {
    id: server.id,
    name: server.name,
    transport: server.transport,
    enabled: server.enabled,
    command: server.command || undefined,
    args: server.args.length ? server.args : undefined,
    env: Object.keys(server.env).length ? server.env : undefined,
    cwd: server.cwd || undefined,
    url: server.url || undefined,
    headers: Object.keys(server.headers).length ? server.headers : undefined,
  };
}

async function save() {
  const name = form.value.name.trim();
  if (!name) {
    formError.value = "请填写服务器名称";
    return;
  }
  if (form.value.transport === "stdio" && !form.value.command.trim()) {
    formError.value = "stdio 服务器需要填写启动命令";
    return;
  }
  if (form.value.transport === "http") {
    const url = form.value.url.trim();
    if (!url) {
      formError.value = "HTTP 服务器需要填写服务地址";
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      formError.value = "服务地址需要以 http:// 或 https:// 开头";
      return;
    }
  }
  saving.value = true;
  formError.value = "";
  try {
    const body = JSON.stringify(buildPayload());
    if (editingId.value) {
      await requestJson(`/api/mcp/servers/${encodeURIComponent(editingId.value)}`, { method: "PUT", body });
      ElMessage.success("服务器配置已更新");
    } else {
      await requestJson("/api/mcp/servers", { method: "POST", body });
      ElMessage.success("服务器已添加");
    }
    closeEditor();
    await loadAll();
  } catch (saveError) {
    formError.value = saveError instanceof Error ? saveError.message : "保存失败，请稍后重试";
  } finally {
    saving.value = false;
  }
}

// ---------- 卡片操作 ----------

async function toggleServer(server: McpServer) {
  togglingId.value = server.id;
  try {
    await requestJson(`/api/mcp/servers/${encodeURIComponent(server.id)}`, { method: "PUT", body: JSON.stringify(payloadFromServer(server)) });
    ElMessage.success(server.enabled ? "已启用，正在重新连接" : "已停用");
    await loadAll();
  } catch (toggleError) {
    server.enabled = !server.enabled; // 保存失败时回滚开关
    ElMessage.error(toggleError instanceof Error ? toggleError.message : "操作失败，请稍后重试");
  } finally {
    togglingId.value = "";
  }
}

async function removeServer(server: McpServer) {
  try {
    await ElMessageBox.confirm(`删除「${server.name}」的 MCP 配置？该服务器的工具将不再接入智能体。`, "删除服务器", {
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    return;
  }
  deletingId.value = server.id;
  try {
    await requestJson(`/api/mcp/servers/${encodeURIComponent(server.id)}`, { method: "DELETE" });
    ElMessage.success("已删除");
    if (editingId.value === server.id) closeEditor();
    await loadAll();
  } catch (deleteError) {
    ElMessage.error(deleteError instanceof Error ? deleteError.message : "删除失败，请稍后重试");
  } finally {
    deletingId.value = "";
  }
}
</script>

<template>
  <!-- MCP 服务器管理：cc-switch 卡片风。列表、编辑、工具清单均来自 /api/mcp 接口。 -->
  <section class="mcp-panel">
    <header>
      <div>
        <h2>MCP 服务器</h2>
        <p>接入多个 MCP 服务器（本地 stdio 进程或远程 HTTP 服务），启用后其工具以 mcp__服务器__工具 的形式进入智能体工具列表。</p>
      </div>
      <div class="head-actions">
        <button type="button" class="btn" :disabled="loading" @click="loadAll"><el-icon><Refresh /></el-icon>{{ loading ? "刷新中…" : "刷新" }}</button>
        <button type="button" class="btn primary" :disabled="!ready || editorOpen" @click="openCreate"><el-icon><Plus /></el-icon>添加服务器</button>
      </div>
    </header>

    <p v-if="!checked" class="empty-note">正在连接后端服务…</p>

    <div v-else-if="!ready" class="empty-note">
      <p class="empty-title">后端服务未就绪</p>
      <p class="empty-sub">{{ loadError || "无法访问 /api/mcp 接口，请确认后端已启动并支持 MCP 服务。" }}</p>
      <button type="button" class="btn" :disabled="loading" @click="loadAll">{{ loading ? "重试中…" : "重试" }}</button>
    </div>

    <template v-else>
      <div v-if="editorOpen" class="editor">
        <p class="editor-title">{{ editingId ? "编辑服务器" : "添加服务器" }}</p>
        <div class="form-grid">
          <label class="form-field">
            名称
            <el-input v-model="form.name" aria-label="服务器名称" placeholder="如 filesystem" />
          </label>
          <div class="form-field">
            <span class="field-label">传输类型</span>
            <div class="transport-chips">
              <button type="button" :class="['transport-chip', { on: form.transport === 'stdio' }]" @click="form.transport = 'stdio'">stdio 进程</button>
              <button type="button" :class="['transport-chip', { on: form.transport === 'http' }]" @click="form.transport = 'http'">HTTP 服务</button>
            </div>
          </div>
        </div>
        <p class="transport-hint">{{ transportHint }}</p>

        <template v-if="form.transport === 'stdio'">
          <div class="form-grid">
            <label class="form-field">
              启动命令
              <el-input v-model="form.command" aria-label="启动命令" placeholder="npx" />
            </label>
            <label class="form-field">
              工作目录（选填）
              <el-input v-model="form.cwd" aria-label="工作目录" placeholder="留空使用默认目录" />
            </label>
          </div>
          <label class="form-field form-block">
            启动参数（每行一个）
            <el-input v-model="form.argsText" type="textarea" :rows="3" aria-label="启动参数" placeholder="-y&#10;@modelcontextprotocol/server-filesystem&#10;D:\workspace" />
          </label>
          <label class="form-field form-block">
            环境变量（每行 KEY=VALUE，选填）
            <el-input v-model="form.envText" type="textarea" :rows="2" aria-label="环境变量" placeholder="API_KEY=sk-..." />
          </label>
        </template>

        <template v-else>
          <label class="form-field form-block">
            服务地址
            <el-input v-model="form.url" aria-label="服务地址" placeholder="https://example.com/mcp" />
          </label>
          <label class="form-field form-block">
            请求头（每行 Key: Value，选填）
            <el-input v-model="form.headersText" type="textarea" :rows="2" aria-label="请求头" placeholder="Authorization: Bearer ..." />
          </label>
        </template>

        <p v-if="formError" class="form-error">{{ formError }}</p>
        <div class="editor-actions">
          <button type="button" class="btn primary" :disabled="saving" @click="save">{{ saving ? "保存中…" : "保存" }}</button>
          <button type="button" class="btn" @click="closeEditor">取消</button>
        </div>
      </div>

      <div v-if="!servers.length" class="empty-note">还没有 MCP 服务器。点击「添加服务器」接入第一个 MCP 服务。</div>

      <div v-else class="server-list">
        <div v-for="server in servers" :key="server.id" class="server-card">
          <div class="card-head">
            <span class="status-dot" :data-state="serverState(server)" aria-hidden="true"></span>
            <span class="status-text" :data-state="serverState(server)">{{ stateLabels[serverState(server)] }}</span>
            <span class="card-name">{{ server.name }}</span>
            <span class="transport-tag">{{ server.transport === "stdio" ? "stdio" : "HTTP" }}</span>
            <span class="card-meta">{{ statusFor(server)?.toolCount ? `${statusFor(server)?.toolCount} 个工具` : "" }}</span>
            <span class="card-actions">
              <el-switch v-model="server.enabled" :disabled="togglingId === server.id" aria-label="启用服务器" @change="toggleServer(server)" />
              <button type="button" class="icon-btn" title="编辑" :aria-label="`编辑 ${server.name}`" @click="openEdit(server)">
                <el-icon><Edit /></el-icon>
              </button>
              <button type="button" class="icon-btn danger" title="删除" :disabled="deletingId === server.id" :aria-label="`删除 ${server.name}`" @click="removeServer(server)">
                <el-icon><Delete /></el-icon>
              </button>
            </span>
          </div>
          <p class="card-detail">
            <span class="detail-main">{{ detailMain(server) }}</span>
            <span v-if="detailExtra(server)" class="detail-extra"> · {{ detailExtra(server) }}</span>
          </p>
          <p v-if="serverState(server) === 'error'" class="card-error">{{ errorFor(server) || "未能连接该服务器，请检查配置或稍后重试。" }}</p>
          <div v-if="serverState(server) === 'connected'" class="card-tools">
            <div class="tools-head">
              <span class="tools-title">工具清单<span class="tools-naming">（智能体按下方接入名调用）</span></span>
              <button v-if="toolsFor(server).length > 4" type="button" class="tools-toggle" @click="toggleTools(server.id)">
                {{ expanded[server.id] ? "收起" : `展开全部 ${toolsFor(server).length} 个` }}
              </button>
            </div>
            <p v-if="!toolsFor(server).length" class="tools-empty">该服务器暂未上报工具。</p>
            <ul v-else class="tool-list">
              <li v-for="tool in visibleTools(server)" :key="tool.name" class="tool-item">
                <span class="tool-name">{{ tool.name }}</span>
                <span v-if="tool.description" class="tool-desc">{{ tool.description }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <p class="panel-hint">修改或增删服务器后点「刷新」即可看到最新连接状态；已连接服务器的工具自动注入智能体模式，无需其他配置。</p>
    </template>
  </section>
</template>

<style scoped>
.mcp-panel {
  margin-top: 28px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 16px;
}
.mcp-panel header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.mcp-panel h2 {
  margin: 0;
  font-size: 15px;
}
.mcp-panel header p {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: var(--muted);
}
.head-actions {
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
}
/* cc-switch 按钮：墨色实心主按钮 + 发丝描边次按钮。 */
.btn {
  display: inline-flex;
  height: 30px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
  border-radius: 9px;
  background: transparent;
  color: var(--ink);
  font-size: 13px;
  cursor: pointer;
}
.btn:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--ink) 32%, transparent);
}
.btn.primary {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--bg);
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
/* 空态：后端未就绪或尚无服务器时给出明确指引。 */
.empty-note {
  padding: 18px 16px;
  border: 1px dashed color-mix(in srgb, var(--ink) 18%, transparent);
  border-radius: 14px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}
.empty-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}
.empty-sub {
  margin: 6px auto 0;
  max-width: 520px;
  font-size: 12px;
  color: var(--muted);
  overflow-wrap: anywhere;
}
.empty-note .btn {
  margin-top: 12px;
}
/* 编辑表单：surface-2 底色与卡片区分。 */
.editor {
  margin-bottom: 16px;
  padding: 16px;
  border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent);
  border-radius: 14px;
  background: var(--surface-2);
}
.editor-title {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}
.form-field {
  display: block;
  margin: 0;
  font-size: 12px;
  color: var(--ink);
}
.form-field :deep(.el-input),
.form-field :deep(.el-textarea) {
  margin-top: 6px;
}
.field-label {
  display: block;
  margin-bottom: 6px;
}
.form-block {
  margin-top: 12px;
}
.transport-chips {
  display: flex;
  gap: 8px;
}
.transport-chip {
  padding: 5px 13px;
  border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
  border-radius: 999px;
  background: transparent;
  color: var(--ink);
  font-size: 12.5px;
  cursor: pointer;
}
.transport-chip:hover {
  background: color-mix(in srgb, var(--ink) 8%, transparent);
}
.transport-chip.on {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--bg);
}
.transport-hint {
  margin: 10px 2px 0;
  font-size: 12px;
  color: var(--muted);
}
.form-error {
  margin: 10px 2px 0;
  font-size: 12px;
  color: var(--danger);
}
.editor-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
/* 服务器卡片：圆角 14、发丝边框、状态点 + 行内开关与图标操作。 */
.server-list {
  display: grid;
  gap: 12px;
}
.server-card {
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
}
.card-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.status-dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--muted);
}
.status-dot[data-state="connected"] {
  background: var(--ok);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ok) 16%, transparent);
}
.status-dot[data-state="connecting"] {
  background: var(--warn, #d97706);
  animation: status-pulse 1.2s ease infinite;
}
.status-dot[data-state="error"] {
  background: var(--danger);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--danger) 16%, transparent);
}
@keyframes status-pulse {
  50% {
    opacity: 0.35;
  }
}
.status-text {
  flex: 0 0 auto;
  font-size: 12px;
  color: var(--muted);
}
.status-text[data-state="connected"] {
  color: var(--ok);
}
.status-text[data-state="connecting"] {
  color: var(--warn, #d97706);
}
.status-text[data-state="error"] {
  color: var(--danger);
}
.card-name {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.transport-tag {
  flex: 0 0 auto;
  padding: 2px 8px;
  border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
  border-radius: 999px;
  font-size: 11px;
  color: var(--muted);
}
.card-meta {
  flex: 1;
  text-align: right;
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
}
.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-btn {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
.icon-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ink) 8%, transparent);
  color: var(--ink);
}
.icon-btn.danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--danger) 14%, transparent);
  color: var(--danger);
}
.icon-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.card-detail {
  margin: 8px 2px 0;
  font-size: 12px;
  color: var(--muted);
  overflow-wrap: anywhere;
}
.detail-main {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
.card-error {
  margin: 8px 2px 0;
  padding: 8px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  color: var(--danger);
  font-size: 12px;
  overflow-wrap: anywhere;
}
/* 工具清单：仅在已连接的卡片内展开，默认折叠到 4 条。 */
.card-tools {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}
.tools-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.tools-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}
.tools-naming {
  font-weight: 400;
  color: var(--muted);
}
.tools-toggle {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
}
.tools-toggle:hover {
  color: var(--ink);
}
.tools-empty {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}
.tool-list {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.tool-item {
  display: grid;
  gap: 2px;
  padding: 7px 10px;
  border-radius: 10px;
  background: var(--surface-2);
}
.tool-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  color: var(--ink);
  overflow-wrap: anywhere;
}
.tool-desc {
  font-size: 12px;
  color: var(--muted);
  overflow-wrap: anywhere;
}
.panel-hint {
  margin: 14px 2px 0;
  font-size: 12px;
  color: var(--muted);
}
@media (max-width: 900px) {
  .mcp-panel {
    padding: 16px;
  }
  .mcp-panel header {
    flex-direction: column;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
  .card-meta {
    display: none;
  }
}
</style>
