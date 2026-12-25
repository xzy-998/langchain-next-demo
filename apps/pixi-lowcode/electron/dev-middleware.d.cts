import type { IncomingMessage, ServerResponse } from 'node:http';
import type { PixiStore } from './file-store.cjs';

export const STORAGE_PREFIX: string;
export function createDevStorageMiddleware(
  store: PixiStore,
): (req: IncomingMessage, res: ServerResponse) => Promise<void>;
