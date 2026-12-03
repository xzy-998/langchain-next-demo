<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { Graph, Node, Shape } from "@antv/x6";
import { statusLabels, type ContextInput, type ProjectSummary } from "../anime-types";

const props = defineProps<{ projects: ProjectSummary[]; activeProjectId: string; active: boolean; apiBase: string; busy: boolean; saveContext: (id: string, value: ContextInput | null) => Promise<boolean> }>();
const emit = defineEmits<{ open: [id: string]; continue: [id: string]; duplicate: [id: string]; create: []; edit: [id: string] }>();
const container = ref<HTMLDivElement | null>(null);
const surface = ref<HTMLDivElement | null>(null);
const selectedId = ref(props.activeProjectId);
const drafts = ref<Record<string, ContextInput>>({});
const zoom = ref(100);
let graph: Graph | undefined;
let observer: ResizeObserver | undefined;
let positions: Record<string, { x: number; y: number }> = {};
let rendering = false;
// 轮询期间只重建内容真正变化的画布，拖拽节点时把重建推迟到松手之后。
let interacting = false;
let pendingRender = false;
let renderedSignature = "";
let releaseInteraction: (() => void) | undefined;

// 每个节点保留独立草稿，切换节点不会覆盖尚未保存的改动要求。
const selected = computed(() => props.projects.find((item) => item.id === selectedId.value));
// 只读取当前节点对应的草稿，不串联其他片段的要求。
const draft = computed(() => drafts.value[selectedId.value]);
// 上文只允许选择原画齐全且当前空闲的片段。
const sources = computed(() => props.projects.filter((item) => canConnect(item.id, selectedId.value) || item.id === selected.value?.context?.projectId));
// 标出本节点尚未落盘的输入，保存成功后由服务端数据消除标记。
const dirty = computed(() => Boolean(draft.value && selected.value && (draft.value.projectId !== (selected.value.context?.projectId || "") || draft.value.instruction !== (selected.value.context?.instruction || ""))));
// 已有原画仍可修改要求，改变上文关系则须先复制一个新版本。
const locked = computed(() => !selected.value || props.busy || ["planning", "generating", "exporting"].includes(selected.value.status));

// 检查连线方向与祖先链，前端即时反馈，服务端仍执行同样的业务校验。
function canConnect(sourceId: string, targetId: string) {
  const source = props.projects.find((item) => item.id === sourceId);
  const target = props.projects.find((item) => item.id === targetId);
  if (!source || !target || props.busy || sourceId === targetId || target.completedFrames || !source.completedFrames || source.completedFrames !== source.frameCount
    || [source.status, target.status].some((status) => ["planning", "generating", "exporting"].includes(status))) return false;
  let ancestor: ProjectSummary | undefined = source;
  const visited = new Set([targetId]);
  while (ancestor) { if (visited.has(ancestor.id)) return false; visited.add(ancestor.id); const parentId: string | undefined = ancestor.context?.projectId; ancestor = parentId ? props.projects.find((item) => item.id === parentId) : undefined; }
  return true;
}

// 更新选中片段和节点高亮，清空选择时保留已有草稿。
function selectNode(id: string) {
  if (id) {
    const item = props.projects.find((project) => project.id === id);
    if (!item) return;
    if (!drafts.value[id]) drafts.value[id] = { projectId: item.context?.projectId || "", instruction: item.context?.instruction || "" };
  }
  selectedId.value = id;
  graph?.getNodes().forEach((node) => node.attr("body/stroke", node.id === id ? "#8759ed" : "#c3cad8"));
}

// 浏览器只保存节点坐标；上下文关系和改动要求始终由服务端保存。
function savePositions() {
  if (!graph || rendering) return;
  for (const node of graph.getNodes()) positions[node.id] = node.position();
  try { localStorage.setItem("anime-context-positions", JSON.stringify(positions)); } catch { /* 不能保存布局时仍可正常制作。 */ }
}

// 根据上下文深度生成上下排布，分叉片段在同一层横向排列。
function arrangePositions() {
  const columns = new Map<number, number>();
  positions = {};
  for (const item of [...props.projects].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    let depth = 0;
    let parentId = item.context?.projectId;
    const visited = new Set([item.id]);
    while (parentId && !visited.has(parentId)) { visited.add(parentId); depth++; parentId = props.projects.find((project) => project.id === parentId)?.context?.projectId; }
    const column = columns.get(depth) || 0;
    positions[item.id] = { x: 36 + column * 292, y: 40 + depth * 246 };
    columns.set(depth, column + 1);
  }
}

// 只用任务摘要绘制节点和已确认的连线，图片按业务版本读取。
function renderGraph() {
  if (!graph) return;
  rendering = true;
  const existing = positions;
  arrangePositions();
  positions = { ...positions, ...existing };
  const nodes = props.projects.map((item) => {
    const point = positions[item.id];
    const validPoint = point && Number.isFinite(point.x) && Number.isFinite(point.y) ? point : { x: 36, y: 40 };
    return new Node({ id: item.id, ...validPoint, width: 248, height: 154,
      markup: [{ tagName: "rect", selector: "body" }, { tagName: "rect", selector: "coverBg" }, { tagName: "image", selector: "cover" }, { tagName: "text", selector: "title" }, { tagName: "text", selector: "meta" }, { tagName: "text", selector: "context" }, { tagName: "text", selector: "changes" }],
      attrs: {
        body: { width: 248, height: 154, rx: 12, ry: 12, fill: "#f8faff", stroke: item.id === selectedId.value ? "#8759ed" : "#c3cad8", strokeWidth: 1.5 },
        coverBg: { x: 14, y: 14, width: 52, height: 46, rx: 5, fill: "#e6eaf2" },
        cover: { x: 14, y: 14, width: 52, height: 46, preserveAspectRatio: "xMidYMid slice", xlinkHref: item.completedFrames ? `${props.apiBase}/api/anime/projects/${item.id}/frames/1?v=${encodeURIComponent(item.updatedAt)}` : "", visibility: item.completedFrames ? "visible" : "hidden" },
        title: { x: 78, y: 24, text: item.title, textWrap: { width: 156, height: 42, ellipsis: true }, fontSize: 12, fontWeight: 600, fill: "#243047", textAnchor: "start", textVerticalAnchor: "top" },
        meta: { x: 14, y: 80, text: `${item.completedFrames}/${item.frameCount} 原画 · ${statusLabels[item.status]}`, fontSize: 10, fill: "#67758d", textAnchor: "start" },
        context: { x: 14, y: 105, text: item.context ? `承接 · ${item.context.title}` : "独立片段 · 可作为故事起点", textWrap: { width: 220, height: 18, ellipsis: true }, fontSize: 10, fill: "#7956bc", textAnchor: "start" },
        changes: { x: 14, y: 132, text: item.context?.instruction ? `改动：${item.context.instruction}` : "选中后配置上文与本段改动", textWrap: { width: 220, height: 18, ellipsis: true }, fontSize: 10, fill: "#67758d", textAnchor: "start" },
      },
      ports: {
        groups: {
          input: { position: "top", attrs: { circle: { r: 6, magnet: "passive", fill: "#fff", stroke: "#8759ed", strokeWidth: 2 } } },
          // 放大底部连线起点，降低拖线被误识别为平移的概率。
          output: { position: "bottom", attrs: { circle: { r: 12, magnet: true, fill: "#8759ed", stroke: "#fff", strokeWidth: 2 } } },
        },
        items: [{ id: "input", group: "input" }, { id: "output", group: "output" }],
      },
    });
  });
  // 已保存的连线画在节点下方，避免连线的点击区域挡住分叉拖动。
  const edges = props.projects.filter((item) => item.context && props.projects.some((source) => source.id === item.context!.projectId)).map((item) => new Shape.Edge({ id: `context-${item.id}`, zIndex: 0, source: { cell: item.context!.projectId, port: "output" }, target: { cell: item.id, port: "input" }, attrs: { line: { stroke: "#8759ed", strokeWidth: 2, targetMarker: { name: "classic", size: 7 } } }, labels: [{ attrs: { label: { text: "上下文", fontSize: 10, fill: "#7956bc" }, body: { fill: "#f8faff", stroke: "#d8c9f5", rx: 4, ry: 4 } } }] }));
  graph.resetCells([...nodes, ...edges]);
  renderedSignature = graphSignature();
  rendering = false;
}

// 画布只展示这些字段；纯时间戳或轮询噪声不触发重建。
function graphSignature() {
  return props.projects.map((item) => `${item.id}\n${item.title}\n${item.status}\n${item.completedFrames}/${item.frameCount}\n${item.context?.projectId || ""}\n${item.context?.instruction || ""}\n${item.updatedAt}`).join("\u0001");
}

// 数据变化时进入统一入口：内容未变不重建，拖拽中先记下待渲染标记。
function scheduleRender() {
  const signature = graphSignature();
  if (!graph || signature === renderedSignature) return;
  if (interacting) { pendingRender = true; return; }
  pendingRender = false;
  renderGraph();
}

// 适应当前节点范围，保持少量片段时也不会被放得过大。
function fitGraph() { if (graph?.getNodes().length) graph.zoomToFit({ padding: 32, maxScale: 1 }); }

// 手动整理后保存布局，业务连线不作任何修改。
function arrangeGraph() { arrangePositions(); renderGraph(); savePositions(); fitGraph(); }

// 新建连线把下文放在上文下方，并避开同层已有片段，保留更下方的手动位置。
function placeDownstream(sourceId: string, targetId: string) {
  const source = positions[sourceId]; const target = positions[targetId];
  if (!source || !target) return;
  const point = { x: target.x, y: Math.max(target.y, source.y + 246) };
  // 仅比较当前画布内真实节点，历史坐标不会占用新片段的位置。
  while (props.projects.some((item) => item.id !== targetId && positions[item.id] && Math.abs(positions[item.id].y - point.y) < 202 && Math.abs(positions[item.id].x - point.x) < 280)) point.x += 292;
  positions[targetId] = point;
}

// 只有保存成功才确认连线，失败仍按服务端关系绘制。
async function saveSelected() {
  if (!selected.value || !draft.value || locked.value || !draft.value.projectId) return;
  const id = selected.value.id;
  const value = { projectId: draft.value.projectId, instruction: draft.value.instruction.trim() };
  const reconnect = selected.value.context?.projectId !== value.projectId;
  if (await props.saveContext(id, value)) { drafts.value[id] = value; if (reconnect) placeDownstream(value.projectId, id); renderGraph(); savePositions(); if (reconnect) fitGraph(); }
}

// 解除关联仅针对未生成原画的草稿，成功后清空本节点的关联表单。
async function disconnectSelected() {
  if (!selected.value || locked.value || selected.value.completedFrames) return;
  const id = selected.value.id;
  if (await props.saveContext(id, null)) drafts.value[id] = { projectId: "", instruction: "" };
}

// 还原当前节点尚未保存的内容，不影响其他节点的独立草稿。
function resetDraft() { if (selected.value) { const item = selected.value; drafts.value[item.id] = { projectId: item.context?.projectId || "", instruction: item.context?.instruction || "" }; } }

// 按当前节点的改动复制新版本，先保存其独立要求，避免复制到旧的服务端内容。
async function duplicateSelected() {
  if (!selected.value || locked.value) return;
  const id = selected.value.id;
  if (dirty.value && draft.value?.projectId) {
    const value = { projectId: draft.value.projectId, instruction: draft.value.instruction.trim() };
    if (!await props.saveContext(id, value)) return;
    drafts.value[id] = value;
  }
  emit("duplicate", id);
}

// 外部进度或关联保存完成后同步图，当前节点草稿继续由使用者决定是否保存。
watch(() => props.projects, (items, previous) => {
  // 服务端更新只同步原本未编辑的节点草稿，保留其他节点尚未保存的要求。
  for (const item of items) {
    const old = previous.find((entry) => entry.id === item.id); const local = drafts.value[item.id];
    if (old && local && local.projectId === (old.context?.projectId || "") && local.instruction === (old.context?.instruction || "")) drafts.value[item.id] = { projectId: item.context?.projectId || "", instruction: item.context?.instruction || "" };
  }
  // 首次收到片段或当前片段被移除时选择可用片段，保留主动取消的状态。
  if ((!previous.length || selectedId.value) && !items.some((item) => item.id === selectedId.value)) {
    const next = items.find((item) => item.id === props.activeProjectId) || items[0];
    selectNode(next?.id || "");
  }
  scheduleRender();
});

// 仅在真实可见且容器尺寸就绪时初始化，慢加载后已切走的画布不会被 X6 写入零宽度。
function initializeGraph() {
  if (graph || !props.active || !container.value || !surface.value?.clientWidth || !surface.value.clientHeight) return;
  try { const saved = JSON.parse(localStorage.getItem("anime-context-positions") || "{}"); if (saved && typeof saved === "object" && !Array.isArray(saved)) positions = saved; } catch { /* 无有效坐标时按故事层级整理。 */ }
  graph = new Graph({ container: container.value, width: surface.value.clientWidth, height: surface.value.clientHeight, background: { color: "#edf1f8" }, grid: { visible: true, size: 20, type: "dot", args: { color: "#bec8d8", thickness: 1 } },
    panning: true, mousewheel: { enabled: true, modifiers: "ctrl", minScale: 0.25, maxScale: 1.6 }, interacting: { edgeMovable: false, arrowheadMovable: false },
    connecting: { allowBlank: false, allowLoop: false, allowNode: true, allowEdge: false, allowMulti: false, snap: false, highlight: true,
      // 拖动和保存后的连线共用纵向贝塞尔曲线，落在卡片上时仍从顶部接入。
      connector: { name: "smooth", args: { direction: "V" } }, targetAnchor: "top",
      // 接受下文卡片或顶部接点，仍按原规则校验片段状态和关联方向。
      validateConnection: ({ sourceCell, targetCell, sourcePort, targetPort }) => sourcePort === "output" && (targetPort === "input" || targetPort == null) && canConnect(sourceCell?.id || "", targetCell?.id || ""),
      // 创建拖动预览，保存成功后由服务端关联绘制正式曲线。
      createEdge: () => new Shape.Edge({ attrs: { line: { stroke: "#8759ed", strokeWidth: 2, targetMarker: "classic" } } }),
    },
  });
  // 单击切换选中状态，再次点击同一个节点时清空选择。
  graph.on("node:click", ({ node }) => selectNode(selectedId.value === node.id ? "" : node.id));
  // 双击打开制作页，并保留该片段供返回画布时查看。
  graph.on("node:dblclick", ({ node }) => {
    if (props.busy) return;
    selectNode(node.id);
    emit("open", node.id);
  });
  // 松手后先把预览接到顶部，保存结束再按服务端状态绘制正式曲线。
  graph.on("edge:connected", async ({ edge, isNew }) => {
    if (!isNew) return;
    const sourceId = edge.getSourceCellId(); const targetId = edge.getTargetCellId();
    edge.setTarget({ cell: targetId, port: "input" });
    selectNode(targetId);
    const value = { projectId: sourceId, instruction: drafts.value[targetId]?.instruction.trim() || "" };
    const saved = await props.saveContext(targetId, value);
    graph?.removeEdge(edge);
    if (saved) { drafts.value[targetId] = value; placeDownstream(sourceId, targetId); }
    renderGraph(); savePositions(); fitGraph();
  });
  // 拖动仅更新浏览器坐标；缩放事件同步工具栏读数。
  graph.on("node:moved", savePositions);
  graph.on("scale", ({ sx }) => { zoom.value = Math.round(sx * 100); });
  // 拖拽或拖线期间推迟数据同步重建，松手后再渲染待更新的内容，操作不会被重置。
  const endInteraction = () => { interacting = false; if (pendingRender) scheduleRender(); };
  graph.on("node:mousedown", () => { interacting = true; });
  graph.on("node:moved", endInteraction);
  graph.on("edge:connected", endInteraction);
  // 拖线在空白处松手或窗口失焦时不会派发节点事件，窗口级释放兜底结束交互，避免重建被永久推迟。
  const release = () => endInteraction();
  window.addEventListener("pointerup", release);
  window.addEventListener("blur", release);
  releaseInteraction = () => { window.removeEventListener("pointerup", release); window.removeEventListener("blur", release); };
  selectNode(selected.value?.id || props.projects[0]?.id || ""); renderGraph(); fitGraph();
}

// 再次进入保留草稿的画布时，等本轮可见布局提交后创建或更新图形尺寸。
watch(() => props.active, (active) => { if (active) { initializeGraph(); if (surface.value?.clientWidth && surface.value.clientHeight) graph?.resize(surface.value.clientWidth, surface.value.clientHeight); } }, { flush: "post" });

// 观察外层可伸缩区域，避免图形自身的内联宽度阻止手机或窗口尺寸更新。
onMounted(() => {
  observer = new ResizeObserver(() => { if (props.active) { initializeGraph(); if (surface.value?.clientWidth && surface.value.clientHeight) graph?.resize(surface.value.clientWidth, surface.value.clientHeight); } });
  if (surface.value) observer.observe(surface.value);
  initializeGraph();
});

// 离开画布释放观察器、事件和 SVG，保留已保存的业务连线与浏览器坐标。
onUnmounted(() => { savePositions(); releaseInteraction?.(); observer?.disconnect(); graph?.dispose(); graph = undefined; });
</script>

<template>
  <section class="context-canvas" aria-label="短视频上下文画布">
    <!-- 画布工具与连接方向说明 -->
    <div class="canvas-toolbar"><div><h2>让故事顺着连线生长</h2><p>从原画齐全片段的底部圆点拖到下文卡片。下文须尚未生成原画。</p></div><div class="canvas-tools"><label class="node-picker">选择片段<select aria-label="选择画布片段" :value="selectedId" @change="selectNode(($event.target as HTMLSelectElement).value)"><option value="">选择一个片段</option><option v-for="item in projects" :key="item.id" :value="item.id">{{ item.title }}</option></select></label><button type="button" aria-label="缩小画布" @click="graph?.zoom(-0.1)">−</button><span>{{ zoom }}%</span><button type="button" aria-label="放大画布" @click="graph?.zoom(0.1)">＋</button><button type="button" @click="fitGraph">适应画布</button><button type="button" @click="arrangeGraph">按上下文整理</button></div></div>
    <div class="canvas-workspace"><div ref="surface" class="canvas-surface"><div ref="container" class="graph-container" /><div v-if="!projects.length" class="graph-empty"><h3>先创建第一个故事片段</h3><p>完成原画后，可从它续接后续视频，或把草稿连到它的下方。</p><button type="button" @click="emit('create')">创建片段</button></div><span class="canvas-legend">拖动空白处平移 · Ctrl + 滚轮缩放 · 双击节点打开片段</span></div>
      <!-- 每个被链接片段各自的上下文与改动要求 -->
      <aside class="node-inspector" aria-label="片段上下文设置"><template v-if="selected && draft"><p class="inspector-eyebrow">SELECTED CLIP</p><h3>{{ selected.title }}</h3><p class="node-state">{{ statusLabels[selected.status] }} · {{ selected.completedFrames }}/{{ selected.frameCount }} 帧</p><div class="node-actions"><button type="button" :disabled="busy" @click="emit('open', selected.id)">打开片段</button><button type="button" :disabled="locked || selected.completedFrames !== selected.frameCount" @click="emit('continue', selected.id)">续接下一片段</button><button type="button" :disabled="locked || !selected.frameCount" @click="duplicateSelected">复制新版本</button><button type="button" :disabled="locked || selected.completedFrames !== selected.frameCount" @click="emit('edit', selected.id)">加入视频剪辑</button></div><label>承接哪个上文<select aria-label="承接哪个上文" v-model="draft.projectId" :disabled="locked || Boolean(selected.completedFrames)"><option value="">选择上文片段</option><option v-for="source in sources" :key="source.id" :value="source.id">{{ source.title }}</option></select></label><label>本段改动要求 <span v-if="dirty" class="unsaved">未保存</span><textarea aria-label="本段改动要求" v-model="draft.instruction" rows="6" maxlength="16000" :readonly="locked" placeholder="例如：沿用人物和服装，把背景改为黄昏；镜头拉近，角色转身回望。" /></label><p class="instruction-help">仅对这个片段生效，保存不会自动调用模型。生成与重绘使用当前要求；原有画面保留，整段修改可复制新版本。</p><div class="save-actions"><button type="button" class="save-button" :disabled="locked || !draft.projectId || (!selected.context && Boolean(selected.completedFrames))" @click="saveSelected">{{ busy ? '正在保存…' : '保存关联与改动要求' }}</button><button v-if="dirty" type="button" :disabled="locked" @click="resetDraft">还原输入</button></div><button v-if="selected.context" type="button" class="disconnect-button" :disabled="locked || Boolean(selected.completedFrames)" @click="disconnectSelected">解除上下文连线</button><p v-if="selected.completedFrames" class="instruction-help">已有原画后固定上文快照，改动要求仍可独立修改。</p></template><template v-else><h3>选择一个片段</h3><p class="instruction-help">节点上方接收上文，下方可分叉连接多个后续片段。点击节点配置各自的改动要求。</p></template></aside>
    </div>
  </section>
</template>

<style scoped>
.context-canvas { margin-top: 24px; min-width: 0; }
.canvas-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; margin-bottom: 16px; }
.canvas-toolbar h2 { margin: 0; font-size: 19px; font-weight: 600; }
.canvas-toolbar p { margin: 8px 0 0; color: var(--muted); font-size: 13px; line-height: 1.7; }
.canvas-tools { display: flex; flex-wrap: wrap; align-items: center; margin: 12px 0; }
.canvas-tools > * + * { margin-left: 6px; }
.canvas-tools > span { min-width: 38px; color: var(--muted); font: 13px monospace; text-align: center; }
button { padding: 8px 10px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--ink); font-size: 13px; cursor: pointer; }
button:disabled { opacity: .45; cursor: not-allowed; }
button:not(:disabled):hover { border-color: var(--accent); }
.canvas-workspace { display: flex; min-width: 0; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
/* 尺寸同步前将图层限制在画布内，避免覆盖侧栏控件。 */
.canvas-surface { position: relative; flex: 1; min-width: 0; overflow: hidden; background: #edf1f8; }
.graph-container { width: 100%; height: min(68vh, 760px); min-height: 480px; }
.canvas-legend { position: absolute; left: 12px; bottom: 10px; padding: 6px 9px; border: 1px solid #d6ddea; border-radius: 6px; background: #f8faffeb; color: #69778d; font-size: 12px; pointer-events: none; }
.graph-empty { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center; color: #35425a; background: #edf1f8e6; }
.graph-empty h3 { font-size: 18px; }.graph-empty p { max-width: 300px; font-size: 14px; line-height: 1.8; }.graph-empty button { margin-top: 10px; }
.node-inspector { width: 280px; flex-shrink: 0; min-width: 0; padding: 20px; border-left: 1px solid var(--line); background: var(--bg-2); }
.inspector-eyebrow { margin: 0 0 10px; color: var(--muted); font: 12px monospace; letter-spacing: 2px; }
.node-inspector h3 { margin: 0; font-size: 17px; overflow-wrap: anywhere; }.node-state { margin: 9px 0 17px; color: var(--muted); font-size: 13px; }
.node-actions { display: flex; flex-wrap: wrap; margin: -3px -3px 18px; }.node-actions button { margin: 3px; padding: 7px 8px; font-size: 12px; }
label { display: block; margin: 18px 0 8px; color: var(--muted); font-size: 13px; }
select, textarea { display: block; box-sizing: border-box; width: 100%; margin-top: 9px; padding: 9px 10px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--ink); font: inherit; line-height: 1.8; }
textarea { resize: vertical; }.unsaved { margin-left: 6px; color: var(--warn); font-size: 12px; }
.node-picker { display: flex; align-items: center; margin: 4px 8px 4px 0; white-space: nowrap; font-size: 12px; }.node-picker select { width: 150px; margin: 0 0 0 8px; padding: 6px; font-size: 12px; }
.instruction-help { color: var(--muted); font-size: 12px; line-height: 1.9; }
.save-actions { display: flex; flex-wrap: wrap; margin: 16px -3px 0; }.save-actions button { margin: 3px; }.save-button { background: var(--accent); color: var(--bg); border-color: var(--accent); }
.disconnect-button { margin-top: 17px; color: var(--danger); background: transparent; }
@media (max-width: 1000px) { .canvas-workspace { display: block; }.node-inspector { width: auto; border-left: 0; border-top: 1px solid var(--line); }.graph-container { min-height: 390px; height: 52vh; } }
@media (max-width: 760px) { .canvas-toolbar h2 { font-size: 17px; }.canvas-tools button { padding: 7px; font-size: 12px; }.canvas-tools .node-picker { width: 100%; margin-bottom: 10px; }.canvas-legend { left: 6px; right: 6px; font-size: 11px; }.node-inspector { padding: 16px; } }
</style>
