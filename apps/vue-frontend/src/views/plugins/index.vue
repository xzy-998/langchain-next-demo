<script setup lang="ts">
import { computed, ref } from "vue";
import { Lock, RefreshRight, Search } from "@element-plus/icons-vue";
import CapabilityCard from "../../components/desk/capability-card.vue";
import DeskHero from "../../components/desk/desk-hero.vue";
import { uiProfile } from "../../harness/plugins";
import { LANE_ICONS, presentPlugin } from "../../lib/plugin-visuals";
import { useChatStore } from "../../stores/chat";
import { isElectron } from "../../lib/runtime";

type LaneFilter = "all" | "host" | "ui" | "on" | "off";

const chat = useChatStore();
const query = ref("");
const filter = ref<LaneFilter>("all");
const uiCatalog = uiProfile
  .filter((plugin) => isElectron || !plugin.desktopOnly)
  .map((plugin) => ({
    name: plugin.name,
    description: plugin.description,
    kind: plugin.kind,
  }));

const runningUi = computed(() => uiCatalog.filter((plugin) => !chat.disabledPlugins.includes(plugin.name)).length);
const stats = computed(() => [
  { key: "host", value: chat.hostPlugins.length, label: "宿主内核" },
  { key: "on", value: runningUi.value, label: "界面运行中" },
  { key: "off", value: uiCatalog.length - runningUi.value, label: "已关闭" },
  { key: "all", value: chat.hostPlugins.length + uiCatalog.length, label: "全部插件" },
]);

function matches(plugin: { name: string; description: string; kind: string }, lane: "host" | "ui") {
  const presented = presentPlugin(plugin);
  const enabled = lane === "host" || !chat.disabledPlugins.includes(plugin.name);
  if (filter.value === "host" && lane !== "host") return false;
  if (filter.value === "ui" && lane !== "ui") return false;
  if (filter.value === "on" && !enabled) return false;
  if (filter.value === "off" && enabled) return false;
  const needle = query.value.trim().toLowerCase();
  if (!needle) return true;
  return [presented.name, presented.label, presented.description, presented.kindLabel, presented.commands.join(" ")].join(" ").toLowerCase().includes(needle);
}

const hostItems = computed(() => chat.hostPlugins.filter((plugin) => matches(plugin, "host")).map(presentPlugin));
const uiItems = computed(() => uiCatalog.filter((plugin) => matches(plugin, "ui")).map(presentPlugin));
const showHostLane = computed(() => {
  if (filter.value === "ui" || filter.value === "off") return false;
  if (query.value.trim()) return hostItems.value.length > 0;
  return true;
});
const showUiLane = computed(() => {
  if (filter.value === "host") return false;
  if (query.value.trim()) return uiItems.value.length > 0;
  return true;
});

function isOn(name: string) {
  return !chat.disabledPlugins.includes(name);
}
</script>

<template>
  <section class="desk-page wide plugins-page">
    <div class="plugins-head">
      <DeskHero
        eyebrow="Everything is a plugin"
        title="插件工作台"
        intro="内核只负责加载、卸载和依赖。模型、工具、会话、循环、沙箱、技能、斜杠命令和界面都是插件，可单独开关。"
      >
        <template #stats>
          <div v-for="item in stats" :key="item.key" class="desk-stat">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </div>
        </template>
      </DeskHero>

      <div class="desk-toolbar">
        <label class="desk-search">
          <el-icon><Search /></el-icon>
          <input v-model="query" type="search" placeholder="搜索插件、能力或 /命令" aria-label="搜索插件" />
        </label>
        <div class="desk-filters" role="tablist" aria-label="插件筛选">
          <button
            v-for="item in ([
              ['all', '全部'],
              ['host', '宿主'],
              ['ui', '界面'],
              ['on', '运行中'],
              ['off', '已关闭'],
            ] as Array<[LaneFilter, string]>)"
            :key="item[0]"
            type="button"
            role="tab"
            class="chip"
            :class="{ on: filter === item[0] }"
            :aria-selected="filter === item[0]"
            @click="filter = item[0]"
          >
            {{ item[1] }}
          </button>
        </div>
      </div>
    </div>

    <div class="plugins-body">
      <div class="plugin-lanes" :class="{ single: !(showHostLane && showUiLane) }">
        <section v-if="showHostLane" class="plugin-lane" data-lane="host">
          <header class="plugin-lane-head">
            <span class="capability-tile" data-tone="cyan" aria-hidden="true">
              <el-icon :size="16"><component :is="LANE_ICONS.host" /></el-icon>
            </span>
            <div>
              <h2>宿主插件</h2>
              <p>运行在 Nest 侧的 Agent 循环、工具表、轨迹日志和占位工作区。</p>
            </div>
            <span class="lane-count">{{ hostItems.length }}</span>
          </header>

          <CapabilityCard
            v-for="plugin in hostItems"
            :key="plugin.name"
            :title="plugin.name"
            :label="plugin.label"
            :description="plugin.description"
            :tone="plugin.tone"
            :kind="plugin.kindLabel"
            :icon="plugin.icon"
            locked
          >
            <template #meta>
              <span class="lock-pill">
                <el-icon :size="12"><Lock /></el-icon>
                锁定
              </span>
            </template>
          </CapabilityCard>

          <div v-if="!chat.hostPluginsReady" class="desk-empty">
            <p>正在探测 Nest 侧插件…</p>
          </div>
          <div v-else-if="!chat.hostPlugins.length" class="desk-empty">
            <p>后端未启动时无法读取宿主插件列表。</p>
            <button type="button" class="chip on" @click="chat.loadHostPlugins()">
              <el-icon><RefreshRight /></el-icon>
              重新探测
            </button>
          </div>
          <p v-else-if="!hostItems.length" class="desk-empty">没有匹配的宿主插件。</p>
        </section>

        <section v-if="showUiLane" class="plugin-lane" data-lane="ui">
          <header class="plugin-lane-head">
            <span class="capability-tile" data-tone="violet" aria-hidden="true">
              <el-icon :size="16"><component :is="LANE_ICONS.ui" /></el-icon>
            </span>
            <div>
              <h2>界面插件</h2>
              <p>关闭后会从斜杠命令和界面能力中卸载，核心内核不会被关掉。</p>
            </div>
            <span class="lane-count">{{ uiItems.length }}</span>
          </header>

          <CapabilityCard
            v-for="plugin in uiItems"
            :key="plugin.name"
            :title="plugin.name"
            :label="plugin.label"
            :description="plugin.description"
            :tone="plugin.tone"
            :kind="plugin.kindLabel"
            :icon="plugin.icon"
            :commands="plugin.commands"
            :off="!isOn(plugin.name)"
          >
            <template #meta>
              <button
                type="button"
                class="power-switch"
                :class="{ on: isOn(plugin.name) }"
                role="switch"
                :aria-checked="isOn(plugin.name)"
                :aria-label="`${plugin.name} ${isOn(plugin.name) ? '运行中' : '已关闭'}`"
                @click="chat.togglePlugin(plugin.name)"
              >
                {{ isOn(plugin.name) ? "运行中" : "已关闭" }}
              </button>
            </template>
          </CapabilityCard>
          <p v-if="!uiItems.length" class="desk-empty">没有匹配的界面插件。</p>
        </section>
      </div>
    </div>
  </section>
</template>
