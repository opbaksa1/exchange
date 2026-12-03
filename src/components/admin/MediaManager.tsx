"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteMediaAction, uploadMediaAction } from "@/app/(admin)/admin/actions";
import { btnDanger, btnPrimary, Card, CopyButton, Notice, useAct } from "./ui";

interface Item { name: string; url: string; bytes: number; modifiedAt: string }
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`);

export function MediaManager({ items, origin, storage }: { items: Item[]; origin: string; storage: { ok: boolean; dir: string; message: string } }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const up = useAct();
  const del = useAct();

  const upload = () => {
    const fd = new FormData();
    files.forEach((f) => fd.append("file", f));
    up.act(() => uploadMediaAction(fd), (r) => { if (r.ok) { setFiles([]); if (input.current) input.current.value = ""; router.refresh(); } });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">이미지 관리</h1>
      {!storage.ok && <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">저장소 오류: {storage.message} ({storage.dir})</p>}

      <Card title="이미지 업로드" desc="블로그·콘텐츠에 쓸 이미지를 올리고 URL을 복사해 사용하세요. PNG/JPG/WEBP/GIF · 파일당 최대 8MB · 한 번에 10개.">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={input} type="file" multiple accept=".png,.jpg,.jpeg,.webp,.gif" onChange={(e) => setFiles([...(e.target.files ?? [])])}
            className="text-sm text-mist file:mr-3 file:rounded-md file:border file:border-line file:bg-ink file:px-3 file:py-1.5 file:text-sm file:text-white" />
          <button className={btnPrimary} disabled={!files.length || up.pending} onClick={upload}>{up.pending ? "업로드 중…" : `업로드${files.length ? ` (${files.length})` : ""}`}</button>
        </div>
        <Notice result={up.result} />
      </Card>

      <Card title={`업로드 목록 (${items.length})`}>
        <Notice result={del.result} />
        {!items.length && <p className="text-sm text-mist">업로드된 이미지가 없습니다.</p>}
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((it) => (
            <li key={it.name} className="overflow-hidden rounded-lg border border-line bg-ink">
              <div className="aspect-video bg-panel"><img src={it.url} alt="" className="h-full w-full object-contain" loading="lazy" /></div>
              <div className="space-y-2 p-3">
                <p className="break-all font-mono text-xs text-mist">{it.url} · {kb(it.bytes)}</p>
                <div className="flex flex-wrap gap-2">
                  <CopyButton text={it.url} label="경로 복사" />
                  <CopyButton text={`${origin}${it.url}`} label="전체 URL 복사" />
                  <CopyButton text={`![이미지 설명](${it.url})`} label="마크다운" />
                  <button className={`${btnDanger} !px-3 !py-1.5 text-xs`} disabled={del.pending}
                    onClick={() => { if (confirm("삭제할까요? 이 URL을 쓰는 곳은 이미지가 깨집니다.")) del.act(() => deleteMediaAction(it.name), (r) => { if (r.ok) router.refresh(); }); }}>삭제</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-xs text-mist">저장 경로: {storage.dir}</p>
      </Card>
    </div>
  );
}
