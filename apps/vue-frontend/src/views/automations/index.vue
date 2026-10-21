<script setup lang="ts">
import CapabilityCard from "../../components/desk/capability-card.vue";
import DeskHero from "../../components/desk/desk-hero.vue";
import { AUTOMATION_ICONS } from "../../lib/plugin-visuals";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();
</script>

<template>
  <section class="desk-page wide">
    <DeskHero
      eyebrow="Automations"
      title="自动化"
      intro="对应桌面端的定时任务和后台循环。当前为插件占位，不接入 Electron 调度，先把入口和能力说明留在工作台。"
    >
      <template #stats>
        <div class="desk-stat">
          <strong>2</strong>
          <span>规划中的任务</span>
        </div>
        <div class="desk-stat">
          <strong>0</strong>
          <span>已接入调度</span>
        </div>
      </template>
    </DeskHero>

    <div class="capability-grid">
      <CapabilityCard
        title="定时唤醒"
        label="按间隔检查同一个线程"
        description="到点后唤醒指定会话，做巡检、补洞或继续未完成的修复。调度器后续由工作区宿主挂上。"
        tone="amber"
        kind="占位"
        :icon="AUTOMATION_ICONS.timer"
      >
        <template #footer>
          <button type="button" class="chip on" @click="chat.workspaceStub('自动化调度')">保留入口</button>
        </template>
      </CapabilityCard>
      <CapabilityCard
        title="后台 Monitor"
        label="盯日志和 CI，失败后回 Inbox"
        description="监视构建日志或持续集成。发现失败时把摘要送回 Inbox，而不是打断当前正在写的会话。"
        tone="cyan"
        kind="占位"
        :icon="AUTOMATION_ICONS.monitor"
      />
    </div>
  </section>
</template>
