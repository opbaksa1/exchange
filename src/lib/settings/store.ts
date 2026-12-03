import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { SiteSettings } from "./types";

/**
 * 저장소 추상화. JSON 파일 → Postgres/SQLite/Upstash 등으로 교체할 때
 * 이 인터페이스만 구현하면 상위 레이어(cache/service)는 수정이 필요 없습니다.
 */
export interface JsonStore<T> {
  read(): Promise<T | null>;
  write(value: T): Promise<void>;
}
export type SettingsStore = JsonStore<Partial<SiteSettings> | SiteSettings>;

export class JsonFileStore<T> implements JsonStore<T> {
  constructor(private readonly file: string) {}

  async read(): Promise<T | null> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as T;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  }

  /** 임시 파일 작성 후 rename → 쓰기 도중 크래시되어도 파일이 깨지지 않음 */
  async write(value: T): Promise<void> {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
    await fs.rename(tmp, this.file);
  }
}

let settingsStore: JsonStore<Partial<SiteSettings>> | undefined;
export function getStore(): JsonStore<Partial<SiteSettings>> {
  if (!settingsStore) {
    const file = process.env.SETTINGS_FILE ?? path.join(process.cwd(), "data", "settings.json");
    settingsStore = new JsonFileStore(path.resolve(file));
  }
  return settingsStore;
}

let contentStore: JsonStore<unknown> | undefined;
export function getContentStore<T>(): JsonStore<T> {
  if (!contentStore) {
    const file = process.env.CONTENT_FILE ?? path.join(process.cwd(), "data", "content.json");
    contentStore = new JsonFileStore<unknown>(path.resolve(file));
  }
  return contentStore as JsonStore<T>;
}
