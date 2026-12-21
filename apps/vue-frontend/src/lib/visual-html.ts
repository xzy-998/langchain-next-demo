// 交互视图（内联可交互 HTML）公共工具：分段解析、沙箱文档构建、高度约束、数量限制与外链校验。
// 本模块保持纯函数，可在 Node 环境直接导入（仅 openExternalUrl 内部检查 window）。

/** 交互视图 iframe 与宿主页面通信使用的消息通道名。 */
export const VISUAL_CHANNEL = "998-visual";

/** 交互视图内联渲染允许的最大源码长度（字符，ASCII 文本约 400 KB）。 */
export const VISUAL_MAX_SOURCE_LENGTH = 400000;

/** 单条消息内最多内联渲染的交互视图数量，超出的块降级为代码块。 */
export const VISUAL_MAX_BLOCKS_PER_MESSAGE = 4;

/** 单条消息内所有交互视图源码允许的累计长度（字符），超出的块降级为代码块。 */
export const VISUAL_MAX_TOTAL_SOURCE_LENGTH = 800000;

/** 错误提示中源码预览允许的最大字符数，避免超长源码整段挂载到页面。 */
export const VISUAL_SOURCE_PREVIEW_LENGTH = 12000;

/** 超出数量或体积上限时，附加在降级代码块前的说明文字。 */
export const VISUAL_OVERFLOW_NOTICE = "交互视图超出显示上限，已改为代码块显示：";

/** 交互视图卡片最小高度（像素）。 */
export const VISUAL_MIN_HEIGHT = 160;

/** 交互视图卡片最大高度（像素）。 */
export const VISUAL_MAX_HEIGHT = 640;

/** 交互视图卡片默认高度（像素）。 */
export const VISUAL_DEFAULT_HEIGHT = 320;

/** 交互视图沙箱文档的内容安全策略：禁止外部资源与页面跳转，仅允许内联样式、内联脚本与 data/blob 媒体；webrtc 指令用于未来内核支持时封禁 WebRTC（引导脚本同时封禁相关接口）。 */
export const VISUAL_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; webrtc 'block'";

/** 聊天消息分段：普通 Markdown 文本段或交互视图源码段。 */
export type VisualSegment =
  | { kind: "markdown"; text: string }
  | { kind: "visual"; source: string; pending: boolean };

/** 围栏起始行：最多 3 个空格缩进，3 个以上反引号或波浪号，后接信息串（制表符缩进按 4 空格处理，不匹配）。 */
const FENCE_OPEN = /^( {0,3})(`{3,}|~{3,})(.*)$/;

/** 匹配文档最开头的 doctype（允许 BOM 与前导空白），用于在其后注入且不重复输出 doctype。 */
const LEADING_DOCTYPE = /^\uFEFF?\s*<!doctype[^>]*>/i;

/** 判断围栏信息串是否为 html-render（大小写不敏感，忽略首尾空白）；反引号围栏的信息串不允许含反引号。 */
function isVisualFenceInfo(fenceChar: string, info: string): boolean {
  if (fenceChar === "`" && info.includes("`")) return false;
  return info.trim().toLowerCase() === "html-render";
}

/** 按起始围栏字符与数量构造结束围栏正则：最多 3 个空格缩进、同字符数量不少于起始、仅允许尾随空白。 */
function createCloseFence(fenceChar: string, fenceLength: number): RegExp {
  return new RegExp("^ {0,3}" + fenceChar + "{" + fenceLength + ",}[ \\t]*$");
}

/** 去掉围栏内容首尾仅含空白的行，内部各行的原样缩进与空行保持不变。 */
function trimBlankBoundaryLines(lines: string[]): string[] {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === "") start += 1;
  while (end > start && lines[end - 1].trim() === "") end -= 1;
  return lines.slice(start, end);
}

/**
 * 解析消息文本中的 html-render 围栏，按出现顺序切分为 Markdown 文本段与交互视图段。
 * 逐行状态机兼容 LF/CRLF/CR；普通代码围栏（反引号或波浪号）整体按 Markdown 处理，不会把其中的示例误判为视觉块。
 */
export function parseVisualSegments(text: string): VisualSegment[] {
  const raw = typeof text === "string" ? text : "";
  const lines = raw.split(/\r\n|\r|\n/);
  const segments: VisualSegment[] = [];
  const markdownLines: string[] = [];
  let hasVisual = false;

  // 将已收集的 Markdown 行按 \n 合并为一段；纯空白段直接丢弃。
  const flushMarkdown = () => {
    const joined = markdownLines.join("\n");
    markdownLines.length = 0;
    if (joined.trim() !== "") {
      segments.push({ kind: "markdown", text: joined });
    }
  };

  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    const open = FENCE_OPEN.exec(line);
    // 反引号围栏的信息串中再出现反引号时该行不是合法围栏（CommonMark 规则），按普通文本保留。
    if (open && !(open[2].charAt(0) === "`" && open[3].includes("`"))) {
      const fenceChar = open[2].charAt(0);
      const closeFence = createCloseFence(fenceChar, open[2].length);
      const visual = isVisualFenceInfo(fenceChar, open[3]);
      if (visual) hasVisual = true;
      const bodyLines: string[] = [];
      if (!visual) markdownLines.push(line);
      index += 1;
      let closed = false;
      while (index < lines.length) {
        const isClose = closeFence.test(lines[index]);
        if (!visual) markdownLines.push(lines[index]);
        else if (!isClose) bodyLines.push(lines[index]);
        index += 1;
        if (isClose) {
          closed = true;
          break;
        }
      }
      if (!visual) continue;
      flushMarkdown();
      segments.push({
        kind: "visual",
        source: trimBlankBoundaryLines(bodyLines).join("\n"),
        pending: !closed,
      });
      continue;
    }
    markdownLines.push(line);
    index += 1;
  }
  flushMarkdown();

  // 没有任何视觉块时保持原文原样（不规范化换行）。
  if (!hasVisual || segments.length === 0) {
    return [{ kind: "markdown", text: raw }];
  }
  return segments;
}

/** 沙箱文档引导脚本：同步主题、提供内存 Storage 兜底、拦截外链与表单提交、转发 Escape 并持续向宿主上报内容高度。 */
const VISUAL_BOOTSTRAP_SCRIPT = `(function () {
  var CHANNEL = "998-visual";
  var TOKEN = __VISUAL_TOKEN__;
  // 立即移除自身脚本节点，避免用户脚本从 DOM 读取令牌；并在用户脚本运行前捕获父窗口引用，防止被改写。
  try {
    var selfScript = document.currentScript;
    if (selfScript && selfScript.parentNode) selfScript.parentNode.removeChild(selfScript);
  } catch (error) {}
  // CSP 在解析阶段已生效，随即移除注入的 CSP 元标签，避免其被脚本克隆或改写为刷新跳转。
  try {
    var cspMeta = document.querySelector("meta[http-equiv]");
    if (cspMeta && cspMeta.parentNode) cspMeta.parentNode.removeChild(cspMeta);
  } catch (error) {}
  // 在用户脚本运行前捕获内置方法，避免其被后续改写。
  var createNullObject = Object.create;
  var defineGlobal = Object.defineProperty;
  var host = null;
  try {
    host = window.parent;
  } catch (error) {
    host = null;
  }
  // 封禁 CSP 无法约束的联网接口（WebRTC、WebTransport 等）：这些接口不受 connect-src 限制，必须在用户脚本前置为不可用且不可恢复。
  var BLOCKED_GLOBALS = ["RTCPeerConnection", "webkitRTCPeerConnection", "mozRTCPeerConnection", "msRTCPeerConnection", "WebTransport", "WebSocketStream", "TCPSocket"];
  for (var globalIndex = 0; globalIndex < BLOCKED_GLOBALS.length; globalIndex += 1) {
    try {
      defineGlobal(window, BLOCKED_GLOBALS[globalIndex], { value: undefined, configurable: false, writable: false });
    } catch (error) {}
  }
  // 禁止创建嵌套浏览上下文：嵌套 iframe/object/embed 及其 srcdoc 会获得新的 JS 全局环境，可绕过上面的接口封禁与 CSP。
  // link/base 与 meta 一并拦截：meta refresh 在插入时会立即排队跳转，link 预连接不受 CSP 约束。
  var BLOCKED_FRAME_TAG = /^(iframe|frame|frameset|object|embed|applet|portal|fencedframe|webview|link|base|meta)$/;
  var BLOCKED_FRAME_SELECTOR = "iframe,frame,frameset,object,embed,applet,portal,fencedframe,webview,link,base,meta";
  // 判断元素是否为被禁止的嵌套框架、外部资源或元信息节点。
  function isBlockedFrameNode(node) {
    try {
      if (!node || node.nodeType !== 1) return false;
      return BLOCKED_FRAME_TAG.test(String(node.localName || node.nodeName || "").toLowerCase());
    } catch (error) {}
    return false;
  }
  // 在 HTML 字符串解析前移除 meta/link/base 标签，避免延迟为 0 的 meta refresh 在变动观察清理前立即触发跳转。
  function stripDangerousTagsFromHtml(html) {
    var text = String(html);
    var lower = text.toLowerCase();
    if (lower.indexOf("<meta") < 0 && lower.indexOf("<link") < 0 && lower.indexOf("<base") < 0) return text;
    var result = "";
    var cursor = 0;
    var index = 0;
    while (index < text.length) {
      var lt = lower.indexOf("<", index);
      if (lt < 0) break;
      var nameEnd = lt + 1;
      while (nameEnd < text.length) {
        var code = lower.charCodeAt(nameEnd);
        var isNameChar = (code >= 97 && code <= 122) || (code >= 48 && code <= 57) || code === 45;
        if (!isNameChar) break;
        nameEnd += 1;
      }
      var tagName = lower.slice(lt + 1, nameEnd);
      if (tagName !== "meta" && tagName !== "link" && tagName !== "base") {
        index = lt + 1;
        continue;
      }
      var afterName = nameEnd < text.length ? lower.charAt(nameEnd) : "";
      var afterCode = afterName === "" ? 0 : lower.charCodeAt(nameEnd);
      var boundary = afterName === "" || afterName === ">" || afterName === "/" || afterCode === 32 || (afterCode >= 9 && afterCode <= 13);
      if (!boundary) {
        index = nameEnd;
        continue;
      }
      var quote = "";
      var pos = nameEnd;
      var tagEnd = -1;
      while (pos < text.length) {
        var ch = text.charAt(pos);
        if (quote) {
          if (ch === quote) quote = "";
        } else if (ch === '"' || ch === "'") {
          quote = ch;
        } else if (ch === ">") {
          tagEnd = pos + 1;
          break;
        }
        pos += 1;
      }
      if (tagEnd < 0) break;
      result += text.slice(cursor, lt);
      cursor = tagEnd;
      index = tagEnd;
    }
    return cursor === 0 ? text : result + text.slice(cursor);
  }
  // 移除节点自身及子树内的所有违规元素，并递归清理 template 内容。
  function removeBlockedFrames(root) {
    try {
      if (!root) return;
      if (isBlockedFrameNode(root)) {
        var rootParent = root.parentNode;
        if (rootParent) rootParent.removeChild(root);
        else if (typeof root.remove === "function") root.remove();
        return;
      }
      if (typeof root.querySelectorAll === "function") {
        var blockedList = root.querySelectorAll(BLOCKED_FRAME_SELECTOR);
        for (var blockedIndex = 0; blockedIndex < blockedList.length; blockedIndex += 1) {
          var blockedNode = blockedList[blockedIndex];
          if (!isBlockedFrameNode(blockedNode)) continue;
          var blockedParent = blockedNode.parentNode;
          if (blockedParent) blockedParent.removeChild(blockedNode);
        }
      }
      if (root.nodeType === 1 && String(root.localName || "").toLowerCase() === "template" && root.content) {
        removeBlockedFrames(root.content);
      }
    } catch (error) {}
  }
  var frameObserver = null;
  // 为指定根节点安装变动观察，覆盖普通 DOM、Shadow DOM 与声明式 Shadow Root。
  function watchFrameRoot(root) {
    try {
      if (frameObserver && root) frameObserver.observe(root, { childList: true, subtree: true });
    } catch (error) {}
  }
  // 在微任务阶段清理新插入的违规节点，早于嵌套 srcdoc 的脚本执行；同时持续观察其 Shadow Root。
  try {
    if (typeof MutationObserver === "function") {
      frameObserver = new MutationObserver(function (records) {
        for (var recordIndex = 0; recordIndex < records.length; recordIndex += 1) {
          var record = records[recordIndex];
          if (!record || !record.addedNodes) continue;
          for (var addedIndex = 0; addedIndex < record.addedNodes.length; addedIndex += 1) {
            var addedNode = record.addedNodes[addedIndex];
            removeBlockedFrames(addedNode);
            try {
              if (addedNode && addedNode.nodeType === 1 && addedNode.shadowRoot) {
                watchFrameRoot(addedNode.shadowRoot);
                removeBlockedFrames(addedNode.shadowRoot);
              }
            } catch (error) {}
          }
          if (record.target && record.target.host) removeBlockedFrames(record.target);
        }
      });
      watchFrameRoot(document);
    }
  } catch (error) {
    frameObserver = null;
  }
  // 在创建入口拦截违规标签：命中时返回普通 div，后续设置 srcdoc/src 或插入都不会产生嵌套浏览上下文。
  try {
    var nativeCreateElement = Document.prototype.createElement;
    var nativeCreateElementNS = Document.prototype.createElementNS;
    if (typeof nativeCreateElement === "function" && typeof nativeCreateElementNS === "function") {
      defineGlobal(Document.prototype, "createElement", {
        configurable: false,
        writable: false,
        value: function (tagName) {
          try {
            if (BLOCKED_FRAME_TAG.test(String(tagName || "").toLowerCase())) return nativeCreateElement.call(this, "div");
          } catch (error) {}
          return nativeCreateElement.apply(this, arguments);
        }
      });
      defineGlobal(Document.prototype, "createElementNS", {
        configurable: false,
        writable: false,
        value: function (namespaceURI, qualifiedName) {
          try {
            var qualifiedText = String(qualifiedName || "");
            var colonIndex = qualifiedText.indexOf(":");
            var localName = colonIndex >= 0 ? qualifiedText.slice(colonIndex + 1) : qualifiedText;
            if (BLOCKED_FRAME_TAG.test(localName.toLowerCase())) return nativeCreateElementNS.call(this, namespaceURI, "div");
          } catch (error) {}
          return nativeCreateElementNS.apply(this, arguments);
        }
      });
    }
  } catch (error) {}
  // 拦截脚本创建的 Shadow Root：创建后立即安装观察，防止在其中插入嵌套 iframe。
  try {
    var nativeAttachShadow = Element.prototype.attachShadow;
    if (typeof nativeAttachShadow === "function") {
      defineGlobal(Element.prototype, "attachShadow", {
        configurable: false,
        writable: false,
        value: function (init) {
          var createdShadowRoot = nativeAttachShadow.apply(this, arguments);
          watchFrameRoot(createdShadowRoot);
          return createdShadowRoot;
        }
      });
    }
  } catch (error) {}
  // 包装 HTML 解析入口：在交给浏览器解析前移除 meta/link/base 标签，堵住 innerHTML、Range、DOMParser、document.write 等路径的即时刷新跳转。
  function sanitizeHtmlArgument(value) {
    return typeof value === "string" ? stripDangerousTagsFromHtml(value) : value;
  }
  // 替换指定原型上的 HTML 访问器（innerHTML/outerHTML），保留原 getter，setter 先清理标签。
  function patchHtmlAccessor(proto, property) {
    try {
      var descriptor = Object.getOwnPropertyDescriptor(proto, property);
      if (!descriptor || typeof descriptor.set !== "function") return;
      defineGlobal(proto, property, {
        configurable: false,
        enumerable: descriptor.enumerable,
        get: descriptor.get,
        set: function (value) {
          return descriptor.set.call(this, sanitizeHtmlArgument(value));
        }
      });
    } catch (error) {}
  }
  // 包装指定方法，对固定参数位置的 HTML 字符串先清理再调用原生实现。
  function patchHtmlMethod(target, name, argIndex) {
    try {
      var original = target && target[name];
      if (typeof original !== "function") return;
      defineGlobal(target, name, {
        configurable: false,
        writable: false,
        value: function () {
          var args = [];
          for (var argIndexLoop = 0; argIndexLoop < arguments.length; argIndexLoop += 1) args.push(arguments[argIndexLoop]);
          if (argIndex < args.length) args[argIndex] = sanitizeHtmlArgument(args[argIndex]);
          return original.apply(this, args);
        }
      });
    } catch (error) {}
  }
  // 包装 document.write/writeln：清理所有字符串参数。
  function patchHtmlWriteMethod(target, name) {
    try {
      var original = target && target[name];
      if (typeof original !== "function") return;
      defineGlobal(target, name, {
        configurable: false,
        writable: false,
        value: function () {
          var args = [];
          for (var argIndexLoop = 0; argIndexLoop < arguments.length; argIndexLoop += 1) args.push(sanitizeHtmlArgument(arguments[argIndexLoop]));
          return original.apply(this, args);
        }
      });
    } catch (error) {}
  }
  patchHtmlAccessor(Element.prototype, "innerHTML");
  patchHtmlAccessor(Element.prototype, "outerHTML");
  try {
    if (typeof ShadowRoot === "function") patchHtmlAccessor(ShadowRoot.prototype, "innerHTML");
  } catch (error) {}
  patchHtmlMethod(Element.prototype, "insertAdjacentHTML", 1);
  patchHtmlMethod(Element.prototype, "setHTML", 0);
  patchHtmlMethod(Element.prototype, "setHTMLUnsafe", 0);
  try {
    if (typeof ShadowRoot === "function") {
      patchHtmlMethod(ShadowRoot.prototype, "setHTML", 0);
      patchHtmlMethod(ShadowRoot.prototype, "setHTMLUnsafe", 0);
    }
  } catch (error) {}
  patchHtmlMethod(Range.prototype, "createContextualFragment", 0);
  patchHtmlMethod(DOMParser.prototype, "parseFromString", 0);
  patchHtmlMethod(Document, "parseHTML", 0);
  patchHtmlMethod(Document, "parseHTMLUnsafe", 0);
  patchHtmlWriteMethod(Document.prototype, "write");
  patchHtmlWriteMethod(Document.prototype, "writeln");
  patchHtmlMethod(Document.prototype, "execCommand", 2);
  // 向宿主页面发送消息并附带校验令牌，宿主只接受令牌匹配的消息；消息对象使用无原型对象，避免被篡改的原型 setter 截获令牌；
  // 目标源使用 * 以兼容 srcdoc 的不透明源。
  function postToParent(payload) {
    try {
      if (host && typeof host.postMessage === "function") {
        var message = createNullObject(null);
        message.channel = CHANNEL;
        message.type = payload.type;
        message.token = TOKEN;
        if (payload.type === "height") message.height = payload.height;
        else if (payload.type === "open") message.url = payload.url;
        host.postMessage(message, "*");
      }
    } catch (error) {}
  }
  // 记录上一次测量的视口与 body 高度，用于识别体高随视口联动（100vh/height:100%）的布局。
  var lastViewportHeight = -1;
  var lastBodyHeight = -1;
  // 测量 body 内容高度并上报：包含 body 外边距与滚动高度；当视口变化后 body 高度同步变化（100vh/height:100%）时
  // 只报 body 高度，避免外边距在视口变化后再次叠加导致高度持续增长；常规内容始终按内容高度加外边距上报。
  function reportHeight() {
    try {
      var body = document.body;
      if (!body) return;
      var rect = body.getBoundingClientRect();
      var bodyHeight = rect && typeof rect.height === "number" && isFinite(rect.height) ? rect.height : 0;
      var marginTop = 0;
      var marginBottom = 0;
      try {
        var computed = window.getComputedStyle(body);
        marginTop = parseFloat(computed.marginTop);
        marginBottom = parseFloat(computed.marginBottom);
      } catch (error) {
        marginTop = 0;
        marginBottom = 0;
      }
      if (!isFinite(marginTop)) marginTop = 0;
      if (!isFinite(marginBottom)) marginBottom = 0;
      var scrollHeight = body.scrollHeight;
      if (typeof scrollHeight !== "number" || !isFinite(scrollHeight)) scrollHeight = 0;
      var viewportHeight = typeof window.innerHeight === "number" && isFinite(window.innerHeight) ? window.innerHeight : 0;
      var viewportDriven = false;
      if (lastViewportHeight > 0 && Math.abs(viewportHeight - lastViewportHeight) > 1) {
        var viewportDelta = viewportHeight - lastViewportHeight;
        var bodyDelta = bodyHeight - lastBodyHeight;
        if (Math.abs(bodyDelta - viewportDelta) <= 1) viewportDriven = true;
      }
      lastViewportHeight = viewportHeight;
      lastBodyHeight = bodyHeight;
      var measured = bodyHeight + marginTop + marginBottom;
      if (scrollHeight > measured) measured = scrollHeight;
      if (viewportDriven && bodyHeight >= viewportHeight - 1) {
        measured = bodyHeight;
      }
      var height = Math.ceil(measured);
      if (!isFinite(height) || height <= 0) return;
      postToParent({ channel: CHANNEL, type: "height", height: height });
    } catch (error) {}
  }
  // 合并同帧内的多次高度上报请求；同时设超时兜底，保证窗口被遮挡或后台节流导致 rAF 不触发时仍能上报。
  var heightScheduled = false;
  var heightFrame = null;
  var heightTimer = null;
  function flushHeight() {
    if (!heightScheduled) return;
    heightScheduled = false;
    if (heightFrame !== null) {
      try {
        if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(heightFrame);
      } catch (error) {}
      heightFrame = null;
    }
    if (heightTimer !== null) {
      try {
        clearTimeout(heightTimer);
      } catch (error) {}
      heightTimer = null;
    }
    reportHeight();
  }
  function scheduleHeight() {
    if (heightScheduled) return;
    heightScheduled = true;
    try {
      if (typeof requestAnimationFrame === "function") {
        heightFrame = requestAnimationFrame(flushHeight);
      }
      heightTimer = setTimeout(flushHeight, 80);
    } catch (error) {
      heightScheduled = false;
    }
  }
  // 把主题写入根元素的 data-theme 属性与 color-scheme 样式。
  function applyTheme(next) {
    try {
      var value = next === "dark" ? "dark" : "light";
      var root = document.documentElement;
      if (!root) return;
      root.setAttribute("data-theme", value);
      if (root.style) root.style.colorScheme = value;
    } catch (error) {}
  }
  // 从 window.name 读取宿主写入的初始主题，默认亮色。
  function readInitialTheme() {
    try {
      var match = /^visual-theme:(light|dark)$/.exec(String(window.name || ""));
      if (match) return match[1];
    } catch (error) {}
    return "light";
  }
  applyTheme(readInitialTheme());
  // 监听宿主发来的主题切换与重新测量消息，仅接受来自 parent 且通道合法的消息。
  try {
    window.addEventListener("message", function (event) {
      try {
        if (!event || event.source !== host) return;
        var data = event.data;
        if (!data || data.channel !== CHANNEL) return;
        if (data.type === "theme") {
          var next = null;
          if (data.theme === "light" || data.theme === "dark") next = data.theme;
          else if (data.value === "light" || data.value === "dark") next = data.value;
          if (!next) return;
          applyTheme(next);
          scheduleHeight();
        } else if (data.type === "measure") {
          scheduleHeight();
        }
      } catch (error) {}
    });
  } catch (error) {}
  // 在存储访问被禁用时安装内存 Storage 兜底实现，避免沙箱内脚本读写存储直接抛错。
  function installMemoryStorage(name) {
    try {
      var store = {};
      var memoryStorage = {
        getItem: function (key) {
          var normalized = String(key);
          return Object.prototype.hasOwnProperty.call(store, normalized) ? store[normalized] : null;
        },
        setItem: function (key, value) {
          store[String(key)] = String(value);
        },
        removeItem: function (key) {
          delete store[String(key)];
        },
        clear: function () {
          store = {};
        },
        key: function (index) {
          var keys = Object.keys(store);
          if (typeof index !== "number" || index < 0 || index >= keys.length) return null;
          return keys[index];
        }
      };
      try {
        Object.defineProperty(memoryStorage, "length", {
          configurable: true,
          get: function () {
            return Object.keys(store).length;
          }
        });
      } catch (error) {}
      Object.defineProperty(window, name, {
        configurable: true,
        get: function () {
          return memoryStorage;
        }
      });
    } catch (error) {}
  }
  try {
    window.localStorage.getItem("visual-storage-probe");
  } catch (error) {
    installMemoryStorage("localStorage");
  }
  try {
    window.sessionStorage.getItem("visual-storage-probe");
  } catch (error) {
    installMemoryStorage("sessionStorage");
  }
  // 捕获阶段拦截链接点击：页内锚点放行，http/https 外链交给宿主打开，其余协议与相对路径一律阻止。
  try {
    document.addEventListener("click", function (event) {
      try {
        var target = event && event.target;
        if (target && target.nodeType === 3) target = target.parentNode;
        var anchor = target && typeof target.closest === "function" ? target.closest("a[href]") : null;
        if (!anchor) return;
        var href = anchor.getAttribute("href");
        if (href === null) return;
        if (href.charAt(0) === "#") return;
        if (event.preventDefault) event.preventDefault();
        var parsed = null;
        try {
          parsed = new URL(href.trim());
        } catch (error) {
          parsed = null;
        }
        // 仅响应真实用户点击（isTrusted），脚本自动 click() 或伪造事件不触发外链打开。
        if (event.isTrusted === false) return;
        if (parsed && (parsed.protocol === "http:" || parsed.protocol === "https:")) {
          postToParent({ channel: CHANNEL, type: "open", url: parsed.href });
        }
      } catch (error) {}
    }, true);
  } catch (error) {}
  // 捕获阶段阻止表单提交，避免沙箱文档向外部发起导航。
  try {
    document.addEventListener("submit", function (event) {
      try {
        if (event && event.preventDefault) event.preventDefault();
      } catch (error) {}
    }, true);
  } catch (error) {}
  // 内嵌文档持有焦点时也要能把 Escape 转交宿主，用于退出宿主的全屏展开态。
  try {
    document.addEventListener("keydown", function (event) {
      try {
        if (event && event.key === "Escape") {
          postToParent({ channel: CHANNEL, type: "escape" });
        }
      } catch (error) {}
    }, true);
  } catch (error) {}
  // 观察根元素与 body 尺寸变化，内容或布局变化时重新上报高度。
  var resizeObserver = null;
  var observingBody = false;
  function observeBody() {
    try {
      if (resizeObserver && document.body && !observingBody) {
        observingBody = true;
        resizeObserver.observe(document.body);
      }
    } catch (error) {}
  }
  try {
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(function () {
        scheduleHeight();
      });
      try {
        resizeObserver.observe(document.documentElement);
      } catch (error) {}
      observeBody();
    }
  } catch (error) {
    resizeObserver = null;
  }
  // DOM 就绪后补观察 body 并上报一次高度；随后分几次复测，兜底被遮挡或后台节流时 ResizeObserver 与 rAF 不触发的环境。
  function onDomReady() {
    observeBody();
    scheduleHeight();
    try {
      setTimeout(scheduleHeight, 150);
      setTimeout(scheduleHeight, 500);
      setTimeout(scheduleHeight, 1200);
    } catch (error) {}
  }
  try {
    document.addEventListener("DOMContentLoaded", onDomReady);
  } catch (error) {}
  try {
    if (document.readyState !== "loading") onDomReady();
  } catch (error) {}
  try {
    window.addEventListener("load", function () {
      scheduleHeight();
    });
  } catch (error) {}
  try {
    window.addEventListener("resize", function () {
      scheduleHeight();
    });
  } catch (error) {}
  try {
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
      document.fonts.ready.then(function () {
        scheduleHeight();
      }, function () {});
    }
  } catch (error) {}
  try {
    document.addEventListener("transitionend", function () {
      scheduleHeight();
    }, true);
  } catch (error) {}
  try {
    document.addEventListener("animationend", function () {
      scheduleHeight();
    }, true);
  } catch (error) {}
  scheduleHeight();
})();`;

/**
 * 注入到用户内容最前面的片段：CSP 元标签、零特异性基础样式与引导脚本。
 * 浏览器解析器会把开头的 meta/style/script 放进隐式 head 并先于后续用户内容执行，确保 CSP 与引导脚本无法被
 * 注释、template 或畸形标签绕过；基础样式使用 :where() 保持零特异性，用户自己的 :root/html/body 样式可覆盖。
 * 引导脚本中的令牌占位符替换为 JSON 字符串字面量，并转义尖括号防止提前闭合脚本标签。
 */
function buildHeadInjection(token: string): string {
  const tokenLiteral = JSON.stringify(typeof token === "string" ? token : "").replace(/</g, "\\u003c");
  const script = VISUAL_BOOTSTRAP_SCRIPT.replace("__VISUAL_TOKEN__", () => tokenLiteral);
  return (
    `<meta http-equiv="Content-Security-Policy" content="${VISUAL_CSP}">` +
    `<style id="visual-host-base">` +
    `:where(html[data-theme="light"]) { background: #ffffff; color: #0d0d0d; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif; }` +
    `:where(html[data-theme="dark"]) { background: #212121; color: #ececec; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif; }` +
    `:where(body) { display: flow-root; margin: 0; }` +
    `</style>` +
    `<script>` +
    script +
    `</script>`
  );
}

/**
 * 在浏览器解析前移除源码中的 meta、link 与 base 标签：
 * - meta refresh 在解析阶段即触发跳转，变动观察来不及拦截；其余 meta 在本沙箱文档中无必要（字符集随 srcdoc 继承、桌面 iframe 无视口需求），统一移除也避免被克隆或改写为刷新跳转；
 * - link 的外链预连接（preconnect/prefetch 等）不受 default-src 约束，可能在微任务清理前建立连接；
 * - base 会改变相对地址解析（CSP base-uri 之外再加一层防护）。
 * 标签扫描遵守属性引号内的 >，大小写不敏感，仅移除命中标签本身，其余用户内容原样保留。
 */
function stripDangerousSourceTags(html: string): string {
  const lower = html.toLowerCase();
  const stripNames = new Set(["meta", "link", "base"]);
  let result = "";
  let cursor = 0;
  let index = 0;
  while (index < html.length) {
    const lt = lower.indexOf("<", index);
    if (lt < 0) break;
    let nameEnd = lt + 1;
    while (nameEnd < html.length && /[a-z0-9-]/.test(lower.charAt(nameEnd))) nameEnd += 1;
    const name = lower.slice(lt + 1, nameEnd);
    const afterName = lower.charAt(nameEnd);
    if (!name || (afterName !== "" && !/[\s/>]/.test(afterName))) {
      index = lt + 1;
      continue;
    }
    let quote = "";
    let pos = nameEnd;
    let tagEnd = -1;
    while (pos < html.length) {
      const ch = html.charAt(pos);
      if (quote) {
        if (ch === quote) quote = "";
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        tagEnd = pos + 1;
        break;
      }
      pos += 1;
    }
    if (tagEnd < 0) break;
    if (stripNames.has(name)) {
      result += html.slice(cursor, lt);
      cursor = tagEnd;
    }
    index = tagEnd;
  }
  return cursor === 0 ? html : result + html.slice(cursor);
}

/**
 * 为交互视图源码构建可直接赋给 iframe.srcdoc 的沙箱文档。
 * 保留源码开头的 doctype，在其后（或文档最前补全 doctype 后）立即注入 CSP、基础样式与引导脚本，之后原样拼接用户内容；
 * token 为宿主与该 iframe 约定的随机令牌，引导脚本上报的消息须携带匹配令牌才会被宿主接受。
 * 使用正则 exec 的 index 与 slice 拼接，避免 String.replace 解释 $ 替换模式。
 */
export function buildVisualSrcdoc(source: string, token: string = ""): string {
  const html = typeof source === "string" ? stripDangerousSourceTags(source) : "";
  const injection = buildHeadInjection(token);
  const doctype = LEADING_DOCTYPE.exec(html);
  if (doctype) {
    return doctype[0] + injection + html.slice(doctype[0].length);
  }
  return "<!DOCTYPE html>" + injection + html;
}

/**
 * 将上报高度约束到卡片允许范围：四舍五入；非有限或 <= 0 返回最小高度；
 * 默认上限为 VISUAL_MAX_HEIGHT，传入上限小于下限时按下限处理。
 */
export function clampVisualHeight(value: number, maxHeight: number = VISUAL_MAX_HEIGHT): number {
  const rounded = Math.round(value);
  if (!Number.isFinite(value) || !Number.isFinite(rounded) || rounded <= 0) {
    return VISUAL_MIN_HEIGHT;
  }
  const roundedMax = Number.isFinite(maxHeight) ? Math.round(maxHeight) : VISUAL_MAX_HEIGHT;
  const upper = Math.max(VISUAL_MIN_HEIGHT, roundedMax);
  return Math.min(Math.max(rounded, VISUAL_MIN_HEIGHT), upper);
}

/** 用长于源码内最长连续反引号数量的围栏包裹源码，避免源码中的反引号提前结束代码块。 */
function wrapCodeFence(source: string, language: string): string {
  let longest = 0;
  const runs = source.match(/`+/g) || [];
  for (const run of runs) {
    if (run.length > longest) longest = run.length;
  }
  const fence = "`".repeat(Math.max(3, longest + 1));
  return fence + language + "\n" + source + "\n" + fence;
}

/**
 * 限制单条消息内联渲染的交互视图数量与累计源码长度：超出上限的块降级为 Markdown 代码块并附加说明，
 * 避免一条消息挂载过多 iframe 或占用过多内存。
 */
export function limitVisualSegments(
  segments: VisualSegment[],
  options: { maxBlocks?: number; maxTotalLength?: number } = {},
): VisualSegment[] {
  const maxBlocks =
    typeof options.maxBlocks === "number" && options.maxBlocks >= 0 ? options.maxBlocks : VISUAL_MAX_BLOCKS_PER_MESSAGE;
  const maxTotalLength =
    typeof options.maxTotalLength === "number" && options.maxTotalLength >= 0
      ? options.maxTotalLength
      : VISUAL_MAX_TOTAL_SOURCE_LENGTH;
  let renderedBlocks = 0;
  let renderedLength = 0;
  const result: VisualSegment[] = [];
  for (const segment of segments) {
    if (segment.kind === "markdown") {
      result.push(segment);
      continue;
    }
    if (renderedBlocks >= maxBlocks || renderedLength + segment.source.length > maxTotalLength) {
      result.push({ kind: "markdown", text: VISUAL_OVERFLOW_NOTICE + "\n\n" + wrapCodeFence(segment.source, "html") });
      continue;
    }
    renderedBlocks += 1;
    renderedLength += segment.source.length;
    result.push(segment);
  }
  return result;
}

/** 判断主机名是否指向本机或内网（localhost、私有/回环/链路本地 IPv4 与 IPv6 地址），外链打开一律拒绝。 */
function isPrivateHostname(rawHostname: string): boolean {
  const hostname = rawHostname.toLowerCase().replace(/\.+$/, "");
  if (!hostname) return true;
  if (hostname === "localhost" || hostname.endsWith(".localhost")) return true;
  if (hostname.endsWith(".local")) return true;
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    const inner = hostname.slice(1, -1);
    if (inner === "::" || inner === "::1") return true;
    if (/^f[cd][0-9a-f]{2}(:|$)/.test(inner)) return true;
    if (/^fe[89ab][0-9a-f](:|$)/.test(inner)) return true;
    if (/^ff[0-9a-f]{2}(:|$)/.test(inner)) return true;
    if (inner.startsWith("::ffff:")) return true;
    return false;
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
  if (ipv4) {
    const octets = ipv4.slice(1).map(Number);
    if (octets.some((value) => value > 255)) return true;
    const [a, b] = octets;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
  }
  return false;
}

/** 校验外部链接地址：仅接受可被 URL 解析且主机名不是本机/内网地址的 http: 或 https: 绝对地址。 */
export function isSafeExternalUrl(value: string): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    if (!parsed.hostname) return false;
    return !isPrivateHostname(parsed.hostname);
  } catch {
    return false;
  }
}

/** 校验外链合法且存在 window 时，以 noopener,noreferrer 打开新窗口并返回 true，否则返回 false。 */
export function openExternalUrl(value: string): boolean {
  if (!isSafeExternalUrl(value)) return false;
  if (typeof window === "undefined" || !window || typeof window.open !== "function") return false;
  try {
    window.open(value.trim(), "_blank", "noopener,noreferrer");
    return true;
  } catch {
    return false;
  }
}
