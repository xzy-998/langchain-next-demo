import type { Plugin } from "../kernel";
import type { SessionEvent } from "../types";

export type SessionLog = {
  append: (turnId: string, event: Omit<SessionEvent, "at"> & { at?: number }) => SessionEvent;
  read: (turnId: string) => SessionEvent[];
};

export const sessionPlugin: Plugin = {
  name: "session",
  description: "追加式会话轨迹日志，模型可见内容都会留下记录",
  kind: "core",
  required: true,
  apply(ctx) {
    const turns = new Map<string, SessionEvent[]>();
    const service: SessionLog = {
      append(turnId, event) {
        const record = { at: event.at || Date.now(), type: event.type, data: event.data };
        const list = turns.get(turnId) || [];
        list.push(record);
        turns.set(turnId, list);
        ctx.emit("session/event", turnId, record);
        return record;
      },
      read(turnId) {
        return turns.get(turnId) || [];
      },
    };
    ctx.provide("sessions", service);
  },
};
