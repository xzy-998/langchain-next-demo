<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();
const router = useRouter();
const inputRef = ref<HTMLInputElement>();
const active = ref(0);

type PaletteItem = { id: string; label: string; group: string; run: () => void | Promise<void> };

const items = computed(() => {
  const query = chat.paletteQuery.trim().toLowerCase();
  const nav: PaletteItem[] = [
    { id: "nav-chat", group: "页面", label: "打开会话", run: () => router.push("/chat") },
    { id: "nav-model", group: "页面", label: "打开模型配置", run: () => router.push("/model") },
    { id: "nav-dashboard", group: "页面", label: "打开仪表盘", run: () => router.push("/dashboard") },
    { id: "nav-plugins", group: "页面", label: "打开插件", run: () => router.push("/plugins") },
    ...(chat.featureToggles.skills ? [{ id: "nav-skills", group: "页面", label: "打开技能", run: () => router.push("/skills") }] : []),
    ...(chat.isElectron ? [{ id: "nav-automations", group: "页面", label: "打开自动化", run: () => router.push("/automations") }] : []),
    ...(import.meta.env.DEV ? [{ id: "nav-training", group: "页面", label: "打开训练场（开发环境）", run: () => router.push("/training") }] : []),
    { id: "nav-settings", group: "页面", label: "打开设置", run: () => router.push("/settings") },
    { id: "nav-memory", group: "页面", label: "打开长期记忆", run: () => chat.openMemoryManager() },
    { id: "nav-new", group: "会话", label: "新会话", run: () => { chat.newThread(); void router.push("/chat"); } },
    { id: "nav-inspector", group: "会话", label: "切换任务侧栏", run: () => { chat.toggleInspector(); void router.push("/chat"); } },
    { id: "nav-browser", group: "会话", label: "切换内置浏览器", run: () => { void chat.toggleBrowserPanel(); void router.push("/chat"); } },
    { id: "nav-terminal", group: "会话", label: "切换内置终端", run: () => { chat.toggleTerminal(); void router.push("/chat"); } },
    { id: "nav-files", group: "会话", label: "打开工作区文件", run: () => { chat.openRightSidebarTool("files"); void router.push("/chat"); } },
    { id: "nav-export", group: "会话", label: "导出当前会话 Markdown", run: () => chat.exportThread("markdown") },
    { id: "nav-pin", group: "会话", label: chat.thread.pinned ? "取消置顶" : "置顶当前会话", run: () => chat.togglePin() },
  ];
  const commands: PaletteItem[] = chat.commands.list().map((item) => ({
    id: `/${item.name}`,
    group: "命令",
    label: `/${item.name}  ${item.description}`,
    run: () => {
      void item.run("");
      if (item.name === "new" || item.name === "clear") void router.push("/chat");
    },
  }));
  const threads: PaletteItem[] = chat.visibleThreads.slice(0, 12).map((item) => ({
    id: `thread-${item.id}`,
    group: "会话列表",
    label: item.title,
    run: () => {
      chat.selectThread(item.id);
      void router.push("/chat");
    },
  }));
  const recents: PaletteItem[] = chat.promptHistory.slice(0, 6).map((text, index) => ({
    id: `recent-${index}`,
    group: "最近输入",
    label: text.slice(0, 72),
    run: () => {
      chat.input = text;
      chat.focusComposer();
      void router.push("/chat");
    },
  }));
  return [...nav, ...commands, ...threads, ...recents].filter((item) => !query || item.label.toLowerCase().includes(query) || item.group.includes(query));
});

const grouped = computed(() => {
  const groups: Array<{ name: string; items: Array<PaletteItem & { index: number }> }> = [];
  items.value.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (!last || last.name !== item.group) groups.push({ name: item.group, items: [{ ...item, index }] });
    else last.items.push({ ...item, index });
  });
  return groups;
});

// 面板首次按需挂载时，将焦点移到搜索框。
watch(() => chat.paletteOpen, async (open) => {
  if (!open) return;
  active.value = 0;
  await nextTick();
  inputRef.value?.focus();
}, { immediate: true });

watch(items, () => {
  if (active.value >= items.value.length) active.value = 0;
});

function run(index: number) {
  const item = items.value[index];
  if (!item) return;
  chat.togglePalette(false);
  void item.run();
}

function onKey(event: KeyboardEvent) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    active.value = (active.value + 1) % Math.max(items.value.length, 1);
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    active.value = (active.value + items.value.length - 1) % Math.max(items.value.length, 1);
  }
  if (event.key === "Enter") {
    event.preventDefault();
    run(active.value);
  }
  if (event.key === "Escape") chat.togglePalette(false);
}
</script>

<template>
  <div v-if="chat.paletteOpen === true" class="palette-overlay" @click.self="chat.togglePalette(false)">
    <div class="command-palette" role="dialog" aria-label="命令面板">
      <input ref="inputRef" v-model="chat.paletteQuery" placeholder="搜索命令、会话、页面和最近输入" aria-label="搜索命令" @keydown="onKey" />
      <div class="palette-body">
        <section v-for="group in grouped" :key="group.name">
          <h2>{{ group.name }}</h2>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            :class="{ active: item.index === active }"
            @click="run(item.index)"
          >
            {{ item.label }}
          </button>
        </section>
        <p v-if="!items.length" class="palette-empty">没有匹配项</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 命令面板：留白 + 内嵌圆角行，层级靠灰度分组标题。 */
.command-palette input {
  padding: 0 18px;
  border-bottom-color: color-mix(in srgb, var(--ink) 8%, transparent);
  font-size: 15px;
}
.command-palette h2 {
  margin: 14px 18px 6px;
  font-weight: 600;
  letter-spacing: 0.08em;
}
.command-palette section:first-of-type h2 { margin-top: 12px; }
.command-palette button {
  width: auto;
  margin: 1px 8px;
  padding: 9px 10px;
  border-radius: 10px;
}
.command-palette .palette-empty { padding: 24px 18px 28px; text-align: center; }
.palette-body { padding-bottom: 8px; }
</style>
