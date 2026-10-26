<script setup lang="ts">
import { computed } from "vue";
import { Box, Connection, Delete, FolderOpened } from "@element-plus/icons-vue";
import { normalizeWorkbenchArtifact } from "../utils/artifact-role";

const props = defineProps<{
  artifacts: workbenchArtifact[];
  loading: boolean;
  deletingPath?: string;
  clearing?: boolean;
  clearingRole?: artifactRole | "";
  emptyDescription?: string;
}>();

const emit = defineEmits<{
  refresh: [];
  open: [path: string];
  copy: [value: string];
  verify: [path: string];
  delete: [path: string];
  clear: [role?: artifactRole];
  rehearse: [platform: platformType];
}>();

// 统一产物展示信息，包含右上角的系统标识。
const normalizedArtifacts = computed(() => props.artifacts.map(normalizeWorkbenchArtifact));
// 安装包与本地更新镜像分别展示。
const installerArtifacts = computed(() => normalizedArtifacts.value.filter((item) => item.role !== "update-feed"));
const feedArtifacts = computed(() => normalizedArtifacts.value.filter((item) => item.role === "update-feed"));

function formatSize(value: number) {
  return `${(value / 1024 / 1024).toFixed(2)} MB`;
}

function formatTime(value?: string) {
  return value ? new Date(value).toLocaleString("zh-CN", { hour12: false }) : "";
}
</script>

<template>
  <section class="content-section" v-loading="loading" element-loading-text="正在读取产物…">
    <!-- 产物概览与批量操作区 -->
    <header class="content-header">
      <div>
        <p class="kicker">ARTIFACTS</p>
        <h1>产物中心</h1>
        <p>一次打包会出现两个文件，但只有上面「安装包」是给别人安装的。下面「更新镜像」是复制到 win 根目录的本地更新源，内容和安装包相同，不是第二次打包。不需要的产物可以逐条删除，也可以一键删除。</p>
      </div>
      <div class="content-header-actions">
        <el-button type="danger" plain :icon="Delete" :disabled="!artifacts.length || clearing" :loading="clearing && !clearingRole" @click="emit('clear')">一键删除</el-button>
        <el-button :icon="FolderOpened" :loading="loading" @click="emit('refresh')">刷新产物</el-button>
      </div>
    </header>
    <div v-if="loading && artifacts.length === 0" class="page-empty" />
    <div v-else-if="artifacts.length === 0" class="page-empty">
      <el-empty :description="emptyDescription || '当前项目还没有安装包产物'">
        <el-button type="primary" :icon="Box" @click="emit('refresh')">刷新产物</el-button>
      </el-empty>
    </div>
    <template v-else>
      <!-- 安装包列表区：标题右侧展示系统，Win7 通道单独标识 -->
      <section class="artifact-group">
        <div class="artifact-group-heading">
          <h2>安装包</h2>
          <el-button text type="danger" :icon="Delete" :disabled="!installerArtifacts.length || clearing" :loading="clearing && clearingRole === 'installer'" @click="emit('clear', 'installer')">一键删除</el-button>
        </div>
        <p>用于分发或安装。文件在带时间戳的目录里，例如 <code>win\20260908-133844</code>。</p>
        <div v-if="installerArtifacts.length === 0" class="page-empty">
          <el-empty description="还没有安装包" />
        </div>
        <div v-else class="check-list">
          <article
            v-for="item in installerArtifacts"
            :key="item.path"
            class="check-card artifact-card role-installer"
          >
            <el-icon class="status-passed"><Box /></el-icon>
            <div class="artifact-card-content">
              <div class="artifact-card-heading">
                <strong>
                  {{ item.productName || item.name }}
                  <el-tag size="small" type="primary" effect="plain">安装包</el-tag>
                  <el-tag v-if="item.latest" size="small" type="success" effect="plain">最新</el-tag>
                </strong>
                <el-tag v-if="item.systemLabel" class="artifact-card-system" size="small" :type="item.systemLabel === 'Win7' ? 'warning' : 'info'" effect="plain">{{ item.systemLabel }}</el-tag>
              </div>
              <p class="artifact-role-desc">{{ item.description }}</p>
              <p class="artifact-location">目录 {{ item.locationLabel }}</p>
              <p>{{ item.name }} · 版本 {{ item.version }} · {{ item.platform || "未知平台" }}</p>
              <p v-if="formatTime(item.createdAt || item.startedAt)">打包于 {{ formatTime(item.createdAt || item.startedAt) }}</p>
              <p>
                {{ formatSize(item.size) }}
                <span v-if="item.sizeDeltaPercent" :class="item.sizeDeltaPercent >= 20 ? 'size-warn' : 'size-delta'">
                  相对上次 {{ item.sizeDeltaPercent > 0 ? "+" : "" }}{{ item.sizeDeltaPercent }}%
                </span>
              </p>
              <code>SHA-256 {{ item.sha256 }}</code>
              <code class="artifact-path">{{ item.displayPath || item.path }}</code>
              <p>签名 {{ item.signature?.status || "未知" }} · 元数据 {{ item.metadata?.status || "无" }} · latest.yml 指向 {{ item.ymlTarget || item.name }}</p>
              <p v-if="item.partCount">分卷 {{ item.partCount }} 个</p>
              <div class="card-actions">
                <el-button text @click="emit('open', item.path)">打开目录</el-button>
                <el-button text @click="emit('copy', item.sha256)">复制摘要</el-button>
                <el-button text @click="emit('verify', item.path)">重新验证</el-button>
                <el-button v-if="item.platform === 'win' || item.platform === 'mac' || item.platform === 'linux'" text @click="emit('rehearse', item.platform)">本地更新演练</el-button>
                <el-button text type="danger" :icon="Delete" :loading="deletingPath === item.path" @click="emit('delete', item.path)">删除产物</el-button>
              </div>
            </div>
          </article>
        </div>
      </section>
      <!-- 本地更新镜像列表区：与安装包使用相同的系统标识 -->
      <section v-if="feedArtifacts.length" class="artifact-group artifact-group-feed">
        <div class="artifact-group-heading">
          <h2>本地更新镜像</h2>
          <el-button text type="danger" :icon="Delete" :disabled="!feedArtifacts.length || clearing" :loading="clearing && clearingRole === 'update-feed'" @click="emit('clear', 'update-feed')">一键删除</el-button>
        </div>
        <p>不是第二份安装包。从上面的安装包复制到平台根目录，例如 <code>win\llamp-web_Setup.exe</code>，给本机自动更新读取。</p>
        <div class="check-list">
          <article
            v-for="item in feedArtifacts"
            :key="item.path"
            class="check-card artifact-card role-update-feed"
          >
            <el-icon><Connection /></el-icon>
            <div class="artifact-card-content">
              <div class="artifact-card-heading">
                <strong>
                  本地更新镜像
                  <el-tag size="small" type="info" effect="plain">更新镜像</el-tag>
                </strong>
                <el-tag v-if="item.systemLabel" class="artifact-card-system" size="small" :type="item.systemLabel === 'Win7' ? 'warning' : 'info'" effect="plain">{{ item.systemLabel }}</el-tag>
              </div>
              <p class="artifact-role-desc">{{ item.description }}</p>
              <p class="artifact-location">目录 {{ item.locationLabel }}（平台根目录，没有时间戳）</p>
              <p>{{ item.name }} · 版本 {{ item.version }} · {{ item.platform || "未知平台" }}</p>
              <p v-if="formatTime(item.createdAt || item.startedAt)">同步于 {{ formatTime(item.createdAt || item.startedAt) }}</p>
              <p>{{ formatSize(item.size) }} · 与安装包内容相同</p>
              <code>SHA-256 {{ item.sha256 }}</code>
              <code class="artifact-path">{{ item.displayPath || item.path }}</code>
              <p>签名 {{ item.signature?.status || "未知" }} · 元数据 {{ item.metadata?.status || "无" }} · latest.yml 指向 {{ item.ymlTarget || item.name }}</p>
              <div class="card-actions">
                <el-button text @click="emit('open', item.path)">打开目录</el-button>
                <el-button text @click="emit('copy', item.sha256)">复制摘要</el-button>
                <el-button text @click="emit('verify', item.path)">重新验证</el-button>
                <el-button v-if="item.platform === 'win' || item.platform === 'mac' || item.platform === 'linux'" text @click="emit('rehearse', item.platform)">本地更新演练</el-button>
                <el-button text type="danger" :icon="Delete" :loading="deletingPath === item.path" @click="emit('delete', item.path)">删除镜像</el-button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </template>
  </section>
</template>
