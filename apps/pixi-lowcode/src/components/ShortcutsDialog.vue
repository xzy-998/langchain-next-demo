<script setup lang="ts">
/**
 * 快捷键说明弹窗：列出编辑器常用快捷键与演示放映按键。
 */
import { onBeforeUnmount, onMounted } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';

const emit = defineEmits<{ (e: 'close'): void }>();

const groups: { title: string; items: { keys: string[]; desc: string }[] }[] = [
  {
    title: '编辑',
    items: [
      { keys: ['Ctrl', 'Z'], desc: '撤销' },
      { keys: ['Ctrl', 'Shift', 'Z'], desc: '重做（也可用 Ctrl+Y）' },
      { keys: ['Ctrl / Cmd', 'F'], desc: '查找与替换' },
      { keys: ['Ctrl', 'C'], desc: '复制选中节点' },
      { keys: ['Ctrl', 'X'], desc: '剪切选中节点' },
      { keys: ['Ctrl', 'V'], desc: '粘贴节点（可跨页面）' },
      { keys: ['Ctrl', 'D'], desc: '原地偏移创建副本' },
      { keys: ['Delete'], desc: '删除选中节点（Backspace 同样可用）' },
      { keys: ['Ctrl', 'A'], desc: '全选当前页面未锁定节点' },
      { keys: ['Enter'], desc: '编辑选中的文字节点' },
      { keys: ['Esc'], desc: '结束文字编辑 / 取消选中' },
    ],
  },
  {
    title: '排列与变换',
    items: [
      { keys: ['↑', '↓', '←', '→'], desc: '移动选中节点 1px（按住 Shift 为 10px）' },
      { keys: [']'], desc: '上移一层（Shift+] 置于顶层）' },
      { keys: ['['], desc: '下移一层（Shift+[ 置于底层）' },
      { keys: ['Ctrl', 'G'], desc: '把多个顶层节点编组' },
      { keys: ['Ctrl', 'Shift', 'G'], desc: '取消编组' },
      { keys: ['Alt', '拖动'], desc: '暂时忽略吸附参考线（也可关闭底栏吸附开关）' },
      { keys: ['Shift', '旋转'], desc: '旋转时吸附到 15° 整数倍' },
      { keys: ['Shift', '缩放手柄'], desc: '等比缩放（保持宽高比）' },
    ],
  },
  {
    title: '画布与视图',
    items: [
      { keys: ['滚轮'], desc: '以鼠标位置为中心缩放画布' },
      { keys: ['Shift', '滚轮'], desc: '上下平移视图' },
      { keys: ['空格', '拖动'], desc: '平移画布（或按住鼠标中键拖动）' },
      { keys: ['Ctrl', '0'], desc: '画布适应窗口' },
      { keys: ['Ctrl', '='], desc: '放大视图' },
      { keys: ['Ctrl', '-'], desc: '缩小视图' },
      { keys: ['Shift', '点击'], desc: '追加 / 取消选中节点' },
      { keys: ['空白处拖动'], desc: '框选多个节点' },
    ],
  },
  {
    title: '项目与播放',
    items: [
      { keys: ['Ctrl', 'S'], desc: '立即保存项目到本地' },
      { keys: ['Ctrl', 'Enter'], desc: '打开演示预览' },
      { keys: ['Ctrl', 'E'], desc: '打开导出 HTML 弹窗' },
      { keys: ['?'], desc: '打开本快捷键说明' },
      { keys: ['F1'], desc: '打开使用帮助中心' },
      { keys: ['F'], desc: '预览时切换全屏' },
    ],
  },
  {
    title: '放映（导出 HTML 后）',
    items: [
      { keys: ['→', '↓', '空格', 'PageDown'], desc: '下一页' },
      { keys: ['←', '↑', 'PageUp'], desc: '上一页' },
      { keys: ['Home', 'End'], desc: '跳到第一页 / 最后一页' },
      { keys: ['F'], desc: '切换全屏' },
      { keys: ['N'], desc: '显示 / 隐藏演讲者备注（需导出时开启）' },
      { keys: ['P'], desc: '打开演讲者视图（备注、计时与下一页预览）' },
      { keys: ['A'], desc: '打开 / 关闭标注与激光笔工具条' },
      { keys: ['L'], desc: '直接使用激光笔' },
      { keys: ['B'], desc: '黑屏 / 恢复画面' },
      { keys: ['W'], desc: '白屏 / 恢复画面' },
      { keys: ['Ctrl', 'Z'], desc: '标注时撤销最后一笔' },
      { keys: ['Esc'], desc: '关闭标注 / 目录 / 备注，或退出预览' },
      { keys: ['左右滑动'], desc: '触屏设备上滑动翻页' },
    ],
  },
];

/** 按内容量把快捷键分组均衡拆分到三列显示，避免长列表被弹窗底部裁切 */
const columns = [groups.slice(0, 2), groups.slice(2, 4), groups.slice(4)];

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    emit('close');
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <div v-modal-focus class="modal-mask" @click.self="emit('close')">
    <div class="modal-card shortcuts-modal" role="dialog" aria-modal="true" aria-label="快捷键说明">
      <div class="modal-head">
        <div>
          <div class="modal-title">快捷键与操作速查</div>
          <div class="modal-sub">熟练使用这些按键，可以大幅提升排版与动画编排效率</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="emit('close')">
          <UiIcon name="close" :size="18" />
        </button>
      </div>
      <div class="modal-body shortcuts-body">
        <div v-for="(column, columnIndex) in columns" :key="columnIndex" class="shortcut-col">
          <div v-for="group in column" :key="group.title" class="shortcut-group">
            <h3 class="shortcut-group-title">{{ group.title }}</h3>
            <div class="shortcut-list">
              <div v-for="item in group.items" :key="item.desc" class="shortcut-row">
                <span class="shortcut-desc">{{ item.desc }}</span>
                <span class="shortcut-keys">
                  <template v-for="(key, index) in item.keys" :key="index">
                    <span v-if="index > 0" class="shortcut-plus">+</span>
                    <kbd class="kbd">{{ key }}</kbd>
                  </template>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-primary" @click="emit('close')">知道了</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shortcuts-modal {
  max-width: 1040px;
  width: 100%;
}
.shortcuts-body {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: start;
  padding-top: 14px;
  padding-bottom: 14px;
}
.shortcut-col + .shortcut-col {
  border-left: 1px solid var(--line-soft);
  padding-left: 20px;
}
.shortcut-group {
  margin-bottom: 12px;
}
.shortcut-group:last-child {
  margin-bottom: 0;
}
.shortcut-group-title {
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line-soft);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--pine);
  letter-spacing: 0.04em;
}
.shortcut-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
  font-size: 12.5px;
  color: var(--text-2);
}
.shortcut-desc {
  padding-right: 12px;
  line-height: 1.45;
}
.shortcut-keys {
  display: inline-flex;
  align-items: center;
  flex: none;
}
.shortcut-plus {
  margin: 0 3px;
  color: var(--faint);
  font-size: 11px;
}
@media (max-width: 900px) {
  .shortcuts-body {
    display: block;
  }
  .shortcut-col + .shortcut-col {
    border-left: none;
    padding-left: 0;
  }
}
</style>
