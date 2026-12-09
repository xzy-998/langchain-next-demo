// 注入目标页面的纯脚本构建器：不依赖 Electron，可在 node 环境测试。
// 快照给可交互元素打 data-bx-idx 标签并收集清单；点击/输入按标签定位。

// 快照：查询可交互元素，过滤不可见，打标签并收集摘要；返回 JSON 字符串由主进程解析。
function buildSnapshotScript (limit = 80) {
  return `(() => {
    const LIMIT = ${Number(limit) || 80};
    for (const el of document.querySelectorAll('[data-bx-idx]')) el.removeAttribute('data-bx-idx');
    const selector = 'a[href], button, input, textarea, select, [role="button"], [role="link"], [role="tab"], [contenteditable="true"], [onclick]';
    const elements = [];
    let index = 0;
    for (const el of document.querySelectorAll(selector)) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      if (index >= LIMIT) break;
      const label = (el.innerText || el.value || el.placeholder || el.getAttribute('aria-label') || el.getAttribute('title') || '').trim().replace(/\\s+/g, ' ').slice(0, 60);
      el.setAttribute('data-bx-idx', String(index));
      elements.push({ i: index, tag: el.tagName.toLowerCase(), text: label });
      index += 1;
    }
    const text = ((document.body && document.body.innerText) || '').replace(/[ \\t]+/g, ' ').replace(/\\n{3,}/g, '\\n\\n').trim().slice(0, 6000);
    return JSON.stringify({ title: document.title, url: location.href, text, elements });
  })()`
}

// 点击：按快照 index 定位并触发点击；元素消失时要求重新快照。
function buildClickScript (index) {
  return `(() => {
    const el = document.querySelector('[data-bx-idx="${Number(index)}"]');
    if (!el) return JSON.stringify({ error: '元素不存在或页面已变化，请重新 browser_snapshot' });
    el.scrollIntoView({ block: 'center' });
    el.click();
    return JSON.stringify({ ok: true, clicked: (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 60) });
  })()`
}

// 输入：定位后用原生 setter 赋值并派发 input/change 事件（兼容 Vue/React），可选提交表单。
function buildTypeScript (index, text, submit) {
  const literal = JSON.stringify(String(text ?? ''))
  return `(() => {
    const el = document.querySelector('[data-bx-idx="${Number(index)}"]');
    if (!el) return JSON.stringify({ error: '元素不存在或页面已变化，请重新 browser_snapshot' });
    const value = JSON.parse(${literal});
    el.focus();
    if (el.isContentEditable) {
      el.textContent = value;
    } else {
      const setter = Object.getOwnPropertyDescriptor(el.__proto__, 'value')?.set;
      if (setter) setter.call(el, value); else el.value = value;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    ${submit ? 'if (el.form && el.form.requestSubmit) el.form.requestSubmit(); else { el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); el.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", bubbles: true })); }' : ''}
    return JSON.stringify({ ok: true });
  })()`
}

module.exports = { buildSnapshotScript, buildClickScript, buildTypeScript }
