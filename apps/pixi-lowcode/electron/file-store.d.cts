export interface PixiStoreStats {
  directory: string;
  bytes: number;
  projects: number;
  versions: number;
}

export interface PixiVersionRecord {
  id: string;
  projectId: string;
  createdAt: number;
  label: string;
  project: unknown;
}

export type PixiSnippetKind = 'page-templates' | 'components';

export interface PixiStore {
  readonly directory: string;
  listProjects(): Promise<Record<string, unknown>[]>;
  getProject(id: string): Promise<Record<string, unknown> | null>;
  putProject(project: Record<string, unknown> & { id: string }): Promise<void>;
  deleteProject(id: string): Promise<void>;
  listVersions(projectId: string): Promise<PixiVersionRecord[]>;
  putVersion(record: PixiVersionRecord): Promise<void>;
  deleteVersion(versionId: string): Promise<void>;
  deleteVersions(projectId: string): Promise<void>;
  readSnippets(kind: PixiSnippetKind): Promise<unknown[] | null>;
  writeSnippets(kind: PixiSnippetKind, list: unknown[]): Promise<void>;
  stats(): Promise<PixiStoreStats>;
  relocate(target: string): Promise<string>;
}

export interface ResolveDataDirectoryOptions {
  packaged?: boolean;
  executablePath?: string;
  projectRoot?: string;
  userDataPath?: string;
  settingsFile?: string;
  envDirectory?: string;
}

export function resolveDataDirectory(options?: ResolveDataDirectoryOptions): string;
export function createPixiStore(directory: string): PixiStore;
