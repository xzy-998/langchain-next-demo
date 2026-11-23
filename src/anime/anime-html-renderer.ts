import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import type { Readable, Writable } from "node:stream";

export type HtmlFrameRenderer = { render(html: string): Promise<{ bytes: Buffer; html: string }>; close(): Promise<void> };
export const threeFrameRuntimeFile = "three-runtime.js";
type DevToolsReply = {
  id?: number; result?: unknown; error?: { message: string };
  method?: string; sessionId?: string; params?: { name: string; loaderId: string };
};

// 优先采用显式配置的浏览器，其余位置沿用本机已安装的 Chrome、Chromium 或 Edge。
function findBrowser() {
  const configured = process.env.ANIME_BROWSER_PATH?.trim();
  if (configured) return configured;
  if (process.platform === "win32") {
    const roots = [process.env.ProgramW6432, process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA];
    for (const root of roots) {
      if (!root) continue;
      for (const executable of ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"]) {
        const file = join(root, executable);
        if (existsSync(file)) return file;
      }
    }
  }
  if (process.platform === "darwin") {
    const file = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"].find(existsSync);
    if (file) return file;
  }
  for (const directory of (process.env.PATH || "").split(delimiter)) {
    if (!directory) continue;
    for (const executable of process.platform === "win32" ? ["chrome.exe", "msedge.exe"] : ["chromium", "chromium-browser", "google-chrome", "microsoft-edge"]) {
      const file = resolve(directory.replace(/^"|"$/g, ""), executable);
      if (existsSync(file)) return file;
    }
  }
}

// 在浏览器的可信外层页面中运行，仅把静态标记放进无脚本权限的 iframe。
function displayFrame(html: string) {
  const source = new DOMParser().parseFromString(html, "text/html");
  source.querySelectorAll("script, iframe, frame, object, embed, portal, base, link, meta, audio, video, animate, animateMotion, animateTransform, set").forEach(node => node.remove());
  const policy = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";
  const charset = source.createElement("meta");
  charset.setAttribute("charset", "utf-8");
  const contentSecurity = source.createElement("meta");
  contentSecurity.httpEquiv = "Content-Security-Policy";
  contentSecurity.content = policy;
  const still = source.createElement("style");
  still.textContent = "*, *::before, *::after { animation: none !important; transition: none !important; }";
  source.head.prepend(charset, contentSecurity);
  source.head.append(still);
  const markup = "<!doctype html>" + source.documentElement.outerHTML;
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "");
  frame.style.cssText = "display:block;width:100vw;height:100vh;border:0";
  return new Promise<string>(resolveFrame => {
    frame.addEventListener("load", () => requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame(markup))), { once: true });
    frame.srcdoc = markup;
    document.body.replaceChildren(frame);
  });
}

// 在独立沙箱中按原画尺寸渲染，服务端读取 PNG，离线页面等比显示画布。
function displayThreeFrame(source: { script: string; width: number; height: number }, library: string, capturePng = false) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.cssText = "display:block;width:100vw;height:100vh;border:0";
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";
  const sceneCode = JSON.stringify(source.script).replace(/</g, "\\u003c");
  const bootstrap = `
    try {
      const sceneScript = document.createElement("script");
      sceneScript.text = ${sceneCode};
      document.head.append(sceneScript);
      if (typeof createScene !== "function") throw new Error("缺少 createScene 函数");
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); }
      catch { throw new Error("无法初始化 WebGL，请检查渲染浏览器是否支持 WebGL"); }
      const width = ${Number(source.width)}, height = ${Number(source.height)};
      const { scene, camera } = createScene(THREE, width, height, renderer);
      if (!(scene instanceof THREE.Scene) || !(camera instanceof THREE.Camera)) throw new Error("createScene 须返回 Three.js 场景和相机");
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      document.body.append(renderer.domElement);
      renderer.render(scene, camera);
      if (renderer.getContext().isContextLost()) throw new Error("WebGL 上下文已丢失");
      const png = ${capturePng} ? renderer.domElement.toDataURL("image/png") : "";
      parent.postMessage({ type: "anime-three-frame", png }, "*");
    } catch (error) {
      parent.postMessage({ type: "anime-three-frame", error: String(error && error.message || error).slice(0, 240) }, "*");
    }
  `;
  frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">
    <style>body{display:grid;place-items:center;height:100vh;margin:0;overflow:hidden}
    canvas{display:block;max-width:100vw;max-height:100vh}</style></head><body>
    <script>${library.replace(/<\/script/gi, "<\\/script")}</script>
    <script>${bootstrap}</script></body></html>`;
  return new Promise<string>((resolveFrame, rejectFrame) => {
    // 只接收当前沙箱的结果，忽略已经移除的帧或其他窗口发来的消息。
    function receive(event: MessageEvent) {
      if (event.source !== frame.contentWindow || event.data?.type !== "anime-three-frame") return;
      window.removeEventListener("message", receive);
      if (typeof event.data.error === "string") rejectFrame(new Error(event.data.error));
      else if (typeof event.data.png === "string") resolveFrame(event.data.png);
      else rejectFrame(new Error("WebGL 画布未返回图像"));
    }
    window.addEventListener("message", receive);
    document.body.append(frame);
  });
}

// 同一目录共用一份带 MIT 许可的本地运行库，供导出的 HTML 离线打开。
export async function prepareThreeFrameRuntime(directory: string) {
  const build = dirname(require.resolve("three"));
  const library = await readFile(join(build, "three.min.js"), "utf8");
  const file = join(directory, threeFrameRuntimeFile);
  if (!existsSync(file)) {
    const license = await readFile(join(build, "..", "LICENSE"), "utf8");
    const script = `/*\n${license.trim()}\n*/\n(${displayThreeFrame.toString()})(JSON.parse(document.getElementById("anime-three-source").textContent), ${JSON.stringify(library)}).catch(error => { document.body.textContent = "Three.js 渲染失败：" + error.message; });`;
    const temporary = file + ".tmp";
    try {
      await writeFile(temporary, script);
      await rename(temporary, file);
    } finally { await rm(temporary, { force: true }); }
  }
  return library;
}

// 只接受约定的内联场景脚本，导出时将源码作为惰性文本交给本地运行库。
function compileThreeFrame(html: string, width: number, height: number) {
  const scripts = Array.from(html.matchAll(/<script\s+id=["']anime-three-scene["']\s*>([\s\S]*?)<\/script\s*>/gi));
  if (scripts.length !== 1 || !scripts[0][1].trim()) throw new Error("Three.js HTML 须包含一个非空的 anime-three-scene 脚本");
  const source = { script: scripts[0][1], width, height };
  const encoded = JSON.stringify(source).replace(/</g, "\\u003c");
  const markup = `<!doctype html><html><head><meta charset="utf-8"><title>Three.js 原画</title><style>body{margin:0;overflow:hidden}</style></head>
    <body><script type="application/json" id="anime-three-source">${encoded}</script><script src="./${threeFrameRuntimeFile}"></script></body></html>`;
  return { source, markup };
}

// 每个任务只启动一个浏览器，按生成方式隔离渲染，并回收独立的浏览器配置目录。
export async function startHtmlFrameRenderer(size: string, signal: AbortSignal, threeDirectory?: string): Promise<HtmlFrameRenderer> {
  signal.throwIfAborted();
  const browser = findBrowser();
  if (!browser) throw new Error("找不到 HTML 渲染浏览器，请配置 ANIME_BROWSER_PATH 指向本机 Chrome、Chromium 或 Edge");
  const threeLibrary = threeDirectory ? await prepareThreeFrameRuntime(threeDirectory) : undefined;
  signal.throwIfAborted();
  const temporaryRoot = resolve(tmpdir());
  const profile = await mkdtemp(join(temporaryRoot, "anime-html-browser-"));
  const child = spawn(browser, [
    "--headless", "--remote-debugging-pipe", "--disable-background-networking", "--disable-default-apps",
    "--disable-extensions", "--no-first-run", "--no-default-browser-check", "--mute-audio", `--user-data-dir=${profile}`,
    "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"], windowsHide: true });
  const commands = child.stdio[3] as Writable;
  const replies = child.stdio[4] as Readable;
  const pending = new Map<number, { resolve(value: unknown): void; reject(error: Error): void }>();
  let nextId = 0;
  let buffered = "";
  let diagnostic = "";
  let failure: Error | undefined;
  let closing: Promise<void> | undefined;
  let exited = false;
  let onPageLoad: ((reply: DevToolsReply) => void) | undefined;
  let cancelPageLoad: ((error: Error) => void) | undefined;

  // 浏览器或管道异常时统一结束所有等待中的指令。
  function fail(error: Error) {
    failure ??= error;
    cancelPageLoad?.(failure);
    for (const entry of pending.values()) entry.reject(failure);
    pending.clear();
  }

  child.stderr?.on("data", chunk => { diagnostic = (diagnostic + chunk).slice(-1600); });
  child.once("error", error => fail(new Error(`HTML 渲染浏览器启动失败：${error.message}`)));
  const closed = new Promise<void>(resolveClose => child.once("close", () => {
    exited = true;
    fail(new Error(`HTML 渲染浏览器已退出${diagnostic.trim() ? "：" + diagnostic.trim() : ""}`));
    resolveClose();
  }));
  commands.on("error", fail);
  replies.on("error", fail);
  replies.setEncoding("utf8");
  // Chrome 调试管道使用空字符分隔消息，按请求编号交付结果。
  replies.on("data", (part: string) => {
    buffered += part;
    let end: number;
    while ((end = buffered.indexOf("\0")) >= 0) {
      const message = buffered.slice(0, end);
      buffered = buffered.slice(end + 1);
      let reply: DevToolsReply;
      try { reply = JSON.parse(message) as DevToolsReply; }
      catch { fail(new Error("HTML 渲染浏览器返回无效响应")); return; }
      if (reply.method === "Page.lifecycleEvent" && reply.params?.name === "load") onPageLoad?.(reply);
      const entry = reply.id === undefined ? undefined : pending.get(reply.id);
      if (!entry) continue;
      if (reply.error) entry.reject(new Error(reply.error.message));
      else entry.resolve(reply.result);
    }
  });

  // 单条浏览器指令有超时边界，暂停任务时释放正在等待的渲染操作。
  function command<T>(method: string, params = {}, sessionId?: string, timeout = 20000): Promise<T> {
    if (failure) return Promise.reject(failure);
    const id = ++nextId;
    return new Promise<T>((resolveCommand, rejectCommand) => {
      const timer = setTimeout(() => finish(new Error(`HTML 渲染超时（${method}）`)), timeout);
      // 完成、超时和管道错误共用清理动作。
      function finish(error?: Error, value?: unknown) {
        clearTimeout(timer);
        pending.delete(id);
        if (error) rejectCommand(error);
        else resolveCommand(value as T);
      }
      pending.set(id, { resolve: value => finish(undefined, value), reject: finish });
      commands.write(JSON.stringify({ id, method, params, sessionId }) + "\0", error => { if (error) finish(error); });
    });
  }

  // 等待本次导航对应的 load 事件，避免首帧脚本在旧页面或空文档中执行。
  async function loadPage(sessionId: string, url: string) {
    await command("Page.enable", {}, sessionId);
    await command("Page.setLifecycleEventsEnabled", { enabled: true }, sessionId);
    const loaded = new Set<string>();
    onPageLoad = reply => { if (reply.sessionId === sessionId && reply.params) loaded.add(reply.params.loaderId); };
    try {
      const navigation = await command<{ loaderId?: string; errorText?: string }>("Page.navigate", { url }, sessionId);
      const { loaderId } = navigation;
      if (!loaderId || navigation.errorText) throw new Error("无法加载 HTML 渲染页面" + (navigation.errorText ? "：" + navigation.errorText : ""));
      if (failure) throw failure;
      if (loaded.has(loaderId)) return;
      await new Promise<void>((resolveLoaded, rejectLoaded) => {
        const timer = setTimeout(() => cancelPageLoad?.(new Error("HTML 渲染页面加载超时")), 20000);
        cancelPageLoad = error => { clearTimeout(timer); rejectLoaded(error); };
        onPageLoad = reply => {
          if (reply.sessionId !== sessionId || reply.params?.loaderId !== loaderId) return;
          clearTimeout(timer);
          resolveLoaded();
        };
      });
    } finally {
      onPageLoad = undefined;
      cancelPageLoad = undefined;
    }
  }

  // 暂停时让渲染立即退回任务流程，统一由关闭逻辑清理浏览器。
  const abort = () => fail(new Error("HTML 渲染已取消"));
  signal.addEventListener("abort", abort, { once: true });
  // 优先让浏览器自行退出，管道失效时终止本次进程，关闭后清理本次配置。
  function close() {
    return closing ??= (async () => {
      signal.removeEventListener("abort", abort);
      if (!exited && !failure) await command("Browser.close", {}, undefined, 1500).catch(() => undefined);
      if (!exited && child.exitCode === null && child.signalCode === null) child.kill();
      await closed;
      if (dirname(profile) === temporaryRoot) await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    })();
  }

  try {
    signal.throwIfAborted();
    const [width, height] = size.split("x").map(Number);
    const { targetId } = await command<{ targetId: string }>("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await command<{ sessionId: string }>("Target.attachToTarget", { targetId, flatten: true });
    await command("Network.enable", {}, sessionId);
    await command("Network.setBlockedURLs", { urls: ["http://*", "https://*", "file://*", "ftp://*", "ws://*", "wss://*"] }, sessionId);
    await command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
    // 先导航到独立的可信页面，随后才挂载沙箱内的帧文档。
    const shell = Buffer.from('<!doctype html><body style="margin:0;overflow:hidden;background:#fff"></body>').toString("base64");
    await loadPage(sessionId, "data:text/html;base64," + shell);
    if (threeLibrary !== undefined) {
      await command("Runtime.evaluate", {
        expression: `const displayAnimeThreeFrame = (${displayThreeFrame.toString()}); const animeThreeLibrary = ${JSON.stringify(threeLibrary)};`,
      }, sessionId);
    }
    return {
      // 静态 HTML 等待页面合成后截图，Three.js 读取指定画幅的原始画布。
      async render(html) {
        signal.throwIfAborted();
        const three = threeLibrary === undefined ? undefined : compileThreeFrame(html, width, height);
        const expression = three
          ? `document.body.replaceChildren(); displayAnimeThreeFrame(${JSON.stringify(three.source)}, animeThreeLibrary, true)`
          : `(${displayFrame.toString()})(${JSON.stringify(html)})`;
        const rendered = await command<{ result: { value?: unknown; description?: string }; exceptionDetails?: unknown }>("Runtime.evaluate", {
          expression, awaitPromise: true, returnByValue: true,
        }, sessionId);
        const { value, description } = rendered.result;
        if (rendered.exceptionDetails || typeof value !== "string") {
          const detail = three ? description?.split("\n")[0] : undefined;
          throw new Error(detail ? `Three.js 页面渲染失败：${detail}` : "HTML 页面渲染失败");
        }
        if (three) {
          const prefix = "data:image/png;base64,";
          if (!value.startsWith(prefix)) throw new Error("Three.js 未生成有效的 PNG 原画");
          return { bytes: Buffer.from(value.slice(prefix.length), "base64"), html: three.markup };
        }
        const { data } = await command<{ data: string }>("Page.captureScreenshot", { format: "png", captureBeyondViewport: false }, sessionId);
        return { bytes: Buffer.from(data, "base64"), html: value };
      },
      close,
    };
  } catch (error) {
    await close();
    throw error;
  }
}
