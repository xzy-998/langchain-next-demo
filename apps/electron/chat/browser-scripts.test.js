const assert = require('node:assert/strict')
// 纯脚本构建器测试：不依赖 Electron，在 node 环境验证注入页面脚本的结构。
const scripts = require('./browser-scripts')

assert.equal(typeof scripts.buildSnapshotScript, 'function')
assert.equal(typeof scripts.buildClickScript, 'function')
assert.equal(typeof scripts.buildTypeScript, 'function')

const snapshot = scripts.buildSnapshotScript(80)
assert.match(snapshot, /data-bx-idx/, '快照脚本必须给元素打上 data-bx-idx 标签')
assert.match(snapshot, /querySelectorAll/, '快照脚本必须查询可交互元素')
assert.match(snapshot, /innerText/, '快照脚本必须收集可见文本')

const click = scripts.buildClickScript(3)
assert.match(click, /data-bx-idx="3"/, '点击脚本必须按快照 index 定位元素')
assert.match(click, /\.click\(\)/, '点击脚本必须触发点击')

const type = scripts.buildTypeScript(2, '关键词 with "quotes" & <tags>', true)
assert.match(type, /data-bx-idx="2"/, '输入脚本必须按快照 index 定位元素')
assert.ok(type.includes(`const value = ${JSON.stringify('关键词 with "quotes" & <tags>')};`), '文本必须经 JSON 序列化安全嵌入为字符串字面量')
assert.doesNotThrow(() => new Function(type), '输入脚本必须生成合法的 JavaScript')
assert.match(type, /requestSubmit|dispatchEvent/, '提交必须走表单提交或回车事件')

console.log('chat browser scripts passed')
