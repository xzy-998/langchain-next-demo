// 统一导出 Electron 质量中心的体积、资源、快照、队列、发布和性能能力。
const { createSizeAnalysis } = require('./size-analysis')
const { createRuntimeResourceManager, createDefaultRuntimeResourcePaths } = require('./runtime-resource-manager')
const { createBuildSnapshot, createBuildSnapshotStore } = require('./build-snapshot')
const { createProjectBuildQueue } = require('./project-build-queue')
const { createReleaseVersionCenter } = require('./release-version-center')
const { createPerformanceObserver } = require('./performance-observer')

module.exports = {
  createSizeAnalysis,
  createRuntimeResourceManager,
  createDefaultRuntimeResourcePaths,
  createBuildSnapshot,
  createBuildSnapshotStore,
  createProjectBuildQueue,
  createReleaseVersionCenter,
  createPerformanceObserver
}
