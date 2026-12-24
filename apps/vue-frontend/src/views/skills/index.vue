<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import CapabilityCard from "../../components/desk/capability-card.vue";
import DeskHero from "../../components/desk/desk-hero.vue";
import { SKILL_ICON } from "../../lib/plugin-visuals";
import { BUILTIN_SKILLS } from "../../lib/workbench-helpers";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();
const router = useRouter();
const name = ref("");
const description = ref("");
const prompt = ref("");
const builtin = BUILTIN_SKILLS.map((skill, index) => ({
  ...skill,
  tone: index ? "cyan" : "amber",
}));
const skills = computed(() => [
  ...builtin.map((skill) => ({ ...skill, kind: "内置", custom: false })),
  ...chat.customSkills.map((skill) => ({ ...skill, kind: "自定义", custom: true, tone: "violet" })),
]);

function save() {
  const normalized = name.value.trim().replace(/^\$/, "").toLowerCase();
  if (!normalized || !prompt.value.trim()) {
    chat.notify("请填写技能名称和技能提示词");
    return;
  }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(normalized)) {
    chat.notify("技能名只能包含小写字母、数字和短横线，且以字母或数字开头");
    return;
  }
  if ([...BUILTIN_SKILLS, ...chat.customSkills].some((skill) => skill.name.toLowerCase() === normalized)) {
    chat.notify("同名技能已存在，请换一个名称");
    return;
  }
  chat.addSkill({
    name: normalized,
    description: description.value.trim() || normalized,
    prompt: prompt.value.trim(),
    enabled: true,
  });
  name.value = "";
  description.value = "";
  prompt.value = "";
  chat.notify("技能已保存");
}

// 插入技能到会话时保留已有草稿，避免覆盖正在输入的内容。
function useSkill(skillName: string) {
  const current = chat.input;
  const separator = current && !/\s$/.test(current) ? " " : "";
  chat.input = `${current}${separator}$${skillName} `;
  chat.focusComposer();
  void router.push("/chat");
}

// 删除自定义技能前二次确认，避免误触丢失已保存的提示词。
async function removeSkill(skillName: string) {
  try {
    await ElMessageBox.confirm(`删除自定义技能 $${skillName}？删除后无法恢复，已插入的消息不受影响。`, "删除技能", {
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    return;
  }
  chat.removeSkill(skillName);
  chat.notify("技能已删除");
}
</script>

<template>
  <section class="desk-page wide">
    <DeskHero
      eyebrow="Skills"
      title="技能"
      intro="技能是可复用的提示包。在输入框用 $名称 触发，相当于给当前会话临时换一套工作方式。"
    >
      <template #stats>
        <div class="desk-stat">
          <strong>{{ builtin.length }}</strong>
          <span>内置技能</span>
        </div>
        <div class="desk-stat">
          <strong>{{ chat.customSkills.length }}</strong>
          <span>我的技能</span>
        </div>
        <div class="desk-stat">
          <strong>{{ skills.length }}</strong>
          <span>可触发</span>
        </div>
      </template>
    </DeskHero>

    <div class="capability-grid">
      <CapabilityCard
        v-for="skill in skills"
        :key="skill.name"
        :title="`$${skill.name}`"
        :label="skill.custom ? '自定义提示包' : '内置提示包'"
        :description="skill.description"
        :tone="skill.tone"
        :kind="skill.kind"
        :icon="SKILL_ICON"
      >
        <template #footer>
          <button type="button" class="chip on" @click="useSkill(skill.name)">插入到会话</button>
          <button v-if="skill.custom" type="button" class="chip" @click="removeSkill(skill.name)">删除</button>
        </template>
      </CapabilityCard>
    </div>

    <form class="skill-editor" @submit.prevent="save">
      <header class="skill-editor-head">
        <span class="capability-tile" data-tone="violet" aria-hidden="true">
          <el-icon :size="16"><Plus /></el-icon>
        </span>
        <div>
          <h2>新建技能</h2>
          <p>保存后会出现在上面的技能卡里，输入 $名称 即可调用。</p>
        </div>
      </header>
      <el-input v-model="name" class="field" placeholder="名称，例如 refactor" />
      <el-input v-model="description" class="field" placeholder="简介" />
      <el-input v-model="prompt" class="field" type="textarea" :rows="5" placeholder="技能提示词" />
      <button type="submit" class="rail-new">保存技能</button>
    </form>
  </section>
</template>
