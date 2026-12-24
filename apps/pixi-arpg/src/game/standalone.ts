import { bootGame } from './boot.ts';
import { normalizeGameConfig } from './schema.ts';

const host = document.getElementById('app');
if (host) {
  const raw = (window as unknown as { __EMBER_RIFT_CONFIG__?: unknown }).__EMBER_RIFT_CONFIG__;
  void bootGame(host, normalizeGameConfig(raw ?? {}), { preview: false, editorEnabled: false });
}
