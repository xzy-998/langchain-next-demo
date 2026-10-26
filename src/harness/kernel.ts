export type Disposer = () => void;

export type PluginKind = "core" | "tool" | "ui" | "stub";

export type Plugin = {
  name: string;
  description: string;
  kind: PluginKind;
  inject?: string[];
  required?: boolean;
  apply: (ctx: HarnessContext) => void | Disposer;
};

type EventHandler = (...args: unknown[]) => void;

// 轻量插件内核：只负责加载/卸载、服务、事件和可逆副作用。具体能力全部来自插件。
export class HarnessContext {
  readonly services = new Map<string, unknown>();
  readonly listeners = new Map<string, Set<EventHandler>>();
  readonly children: HarnessContext[] = [];
  readonly meta: Omit<Plugin, "apply">;
  private effects: Disposer[] = [];
  disposed = false;

  constructor(meta: Omit<Plugin, "apply">, readonly parent?: HarnessContext) {
    this.meta = meta;
  }

  root(): HarnessContext {
    return this.parent ? this.parent.root() : this;
  }

  provide<T>(key: string, value: T): Disposer {
    const root = this.root();
    const previous = root.services.get(key);
    root.services.set(key, value);
    return this.effect(() => () => {
      if (previous !== undefined) root.services.set(key, previous);
      else root.services.delete(key);
    });
  }

  get<T>(key: string): T {
    const value = this.tryGet<T>(key);
    if (value === undefined) throw new Error(`服务未就绪：${key}`);
    return value;
  }

  tryGet<T>(key: string): T | undefined {
    return this.root().services.get(key) as T | undefined;
  }

  on(event: string, handler: EventHandler): Disposer {
    const root = this.root();
    if (!root.listeners.has(event)) root.listeners.set(event, new Set());
    root.listeners.get(event)!.add(handler);
    return this.effect(() => () => root.listeners.get(event)?.delete(handler));
  }

  emit(event: string, ...args: unknown[]) {
    this.root().listeners.get(event)?.forEach((handler) => handler(...args));
  }

  effect(factory: () => Disposer): Disposer {
    const dispose = factory();
    this.effects.push(dispose);
    return () => {
      dispose();
      this.effects = this.effects.filter((item) => item !== dispose);
    };
  }

  plugin(plugin: Plugin): HarnessContext {
    for (const key of plugin.inject || []) {
      if (this.tryGet(key) === undefined) throw new Error(`插件 ${plugin.name} 依赖缺失：${key}`);
    }
    const child = new HarnessContext(plugin, this);
    this.children.push(child);
    const extra = plugin.apply(child);
    if (typeof extra === "function") child.effect(() => extra);
    this.emit("plugin/mounted", plugin.name);
    return child;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    [...this.children].reverse().forEach((child) => child.dispose());
    this.children.length = 0;
    [...this.effects].reverse().forEach((dispose) => dispose());
    this.effects = [];
    if (this.parent) {
      const index = this.parent.children.indexOf(this);
      if (index >= 0) this.parent.children.splice(index, 1);
      this.emit("plugin/unmounted", this.meta.name);
    } else {
      this.services.clear();
      this.listeners.clear();
    }
  }

  listPlugins(): Array<Omit<Plugin, "apply">> {
    return this.children.flatMap((child) => [child.meta, ...child.listPlugins()]);
  }
}

export function createHarness(plugins: Plugin[], name = "root"): HarnessContext {
  const root = new HarnessContext({ name, description: "插件内核", kind: "core", required: true });
  for (const plugin of plugins) root.plugin(plugin);
  return root;
}
