import "server-only";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { sniffImage, type ImageType } from "./image-meta";

/**
 * 저장 위치: UPLOAD_DIR (기본 ./data/uploads). 배포 시 반드시 영구 볼륨을 마운트하세요.
 * 서빙: app/uploads/[...path]/route.ts (런타임 업로드는 public/ 이 아니라 라우트로 제공)
 */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "data", "uploads"));

export const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
};

export type UploadKind = "favicon" | "og" | "media";

const RULES: Record<UploadKind, { prefix: string; types: ImageType[]; maxBytes: number; label: string }> = {
  favicon: { prefix: "f", types: ["png", "ico"], maxBytes: 512 * 1024, label: "파비콘(PNG/ICO, 최대 512KB)" },
  og: { prefix: "o", types: ["png", "jpg", "webp"], maxBytes: 5 * 1024 * 1024, label: "대표 이미지(PNG/JPG/WEBP, 최대 5MB)" },
  media: { prefix: "m", types: ["png", "jpg", "webp", "gif"], maxBytes: 8 * 1024 * 1024, label: "이미지(PNG/JPG/WEBP/GIF, 최대 8MB)" },
};

export class UploadError extends Error {}

export interface SavedUpload { name: string; url: string; bytes: number; type: ImageType; width?: number; height?: number }

const NAME_RE = /^[fom]-[0-9a-f]{16}\.(png|jpg|webp|gif|ico)$/;
export const isUploadName = (n: string) => NAME_RE.test(n);

function fsMessage(e: unknown): string {
  const code = (e as NodeJS.ErrnoException)?.code;
  if (code === "EACCES" || code === "EPERM") return "업로드 폴더에 쓰기 권한이 없습니다. UPLOAD_DIR 권한을 확인하세요.";
  if (code === "ENOSPC") return "디스크 용량이 부족합니다.";
  if (code === "EROFS") return "읽기 전용 파일시스템입니다. UPLOAD_DIR 를 쓰기 가능한 영구 볼륨으로 지정하세요.";
  return "파일 저장 중 오류가 발생했습니다.";
}

/** 검증(크기·시그니처·확장자 일치) 후 콘텐츠 해시 파일명으로 원자적 저장 */
export async function saveUpload(kind: UploadKind, data: Buffer, originalName: string): Promise<SavedUpload> {
  const rule = RULES[kind];
  if (data.byteLength === 0) throw new UploadError("빈 파일입니다.");
  if (data.byteLength > rule.maxBytes) throw new UploadError(`파일이 너무 큽니다. ${rule.label}`);

  const info = sniffImage(data);
  if (!info || !rule.types.includes(info.type)) throw new UploadError(`허용되지 않는 파일입니다. ${rule.label}`);

  const ext = path.extname(originalName).toLowerCase().replace(".", "").replace("jpeg", "jpg");
  if (ext !== info.type) throw new UploadError(`확장자(.${ext || "없음"})와 실제 파일 형식(${info.type.toUpperCase()})이 다릅니다.`);

  const name = `${rule.prefix}-${createHash("sha256").update(data).digest("hex").slice(0, 16)}.${info.type}`;
  const target = path.join(UPLOAD_DIR, name);
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const tmp = `${target}.${process.pid}.tmp`;
    await fs.writeFile(tmp, data);
    await fs.rename(tmp, target);
  } catch (e) {
    throw new UploadError(fsMessage(e));
  }
  return { name, url: `/uploads/${name}`, bytes: data.byteLength, type: info.type, width: info.width, height: info.height };
}

export interface UploadItem { name: string; url: string; bytes: number; modifiedAt: string }

export async function listUploads(kind: UploadKind): Promise<UploadItem[]> {
  try {
    const names = (await fs.readdir(UPLOAD_DIR)).filter((n) => isUploadName(n) && n.startsWith(`${RULES[kind].prefix}-`));
    const items = await Promise.all(
      names.map(async (name) => {
        const st = await fs.stat(path.join(UPLOAD_DIR, name));
        return { name, url: `/uploads/${name}`, bytes: st.size, modifiedAt: st.mtime.toISOString() };
      }),
    );
    return items.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw new UploadError(fsMessage(e));
  }
}

/** /uploads/xxx 형태의 URL 또는 파일명을 받아 안전하게 삭제. 없으면 조용히 통과 */
export async function deleteUpload(urlOrName: string, kind?: UploadKind): Promise<void> {
  const name = urlOrName.replace(/^\/uploads\//, "");
  if (!isUploadName(name)) throw new UploadError("잘못된 파일명입니다.");
  if (kind && !name.startsWith(`${RULES[kind].prefix}-`)) throw new UploadError("해당 종류의 파일이 아닙니다.");
  try {
    await fs.unlink(path.join(UPLOAD_DIR, name));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw new UploadError(fsMessage(e));
  }
}

/** 어드민 화면용 저장소 상태 점검 */
export async function checkUploadDir(): Promise<{ ok: boolean; dir: string; message: string }> {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.access(UPLOAD_DIR, fs.constants.W_OK);
    return { ok: true, dir: UPLOAD_DIR, message: "쓰기 가능" };
  } catch (e) {
    return { ok: false, dir: UPLOAD_DIR, message: fsMessage(e) };
  }
}
