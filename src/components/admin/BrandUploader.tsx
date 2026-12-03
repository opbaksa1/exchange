"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { deleteBrandAction, uploadBrandAction } from "@/app/(admin)/admin/actions";
import { btnDanger, btnGhost, btnPrimary, Notice, useAct } from "./ui";

interface Props {
  kind: "favicon" | "og";
  current: string;               // 저장된 URL ("" 이면 없음)
  accept: string;
  guide: string;
  /** 미리보기용 URL (선택한 로컬 파일 또는 저장된 URL) */
  onPreview: (url: string) => void;
  onSaved: (url: string) => void;
}

export function BrandUploader({ kind, current, accept, guide, onPreview, onSaved }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [saved, setSaved] = useState(current);
  const [warnings, setWarnings] = useState<string[]>([]);
  const { pending, result, act } = useAct();
  const input = useRef<HTMLInputElement>(null);

  // 선택한 파일을 즉시 미리보기 (업로드 전)
  useEffect(() => {
    if (!file) { onPreview(saved); return; }
    const url = URL.createObjectURL(file);
    onPreview(url);
    return () => URL.revokeObjectURL(url);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, saved]);

  const upload = () => {
    if (!file) return;
    const fd = new FormData();
    fd.set("kind", kind);
    fd.set("file", file);
    act(() => uploadBrandAction(fd), (r) => {
      if (r.ok && r.data) {
        setSaved(r.data.url); onSaved(r.data.url); setWarnings(r.data.warnings);
        setFile(null); if (input.current) input.current.value = "";
      }
    });
  };

  const remove = () => {
    if (!confirm("정말 삭제할까요?")) return;
    act(() => deleteBrandAction(kind), (r) => {
      if (r.ok) { setSaved(""); onSaved(""); setFile(null); setWarnings([]); if (input.current) input.current.value = ""; }
    });
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-mist">{guide}</p>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={input} type="file" accept={accept} onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-sm text-mist file:mr-3 file:rounded-md file:border file:border-line file:bg-ink file:px-3 file:py-1.5 file:text-sm file:text-white" />
        <button type="button" onClick={upload} disabled={!file || pending} className={btnPrimary}>{pending ? "처리 중…" : saved ? "교체 업로드" : "업로드"}</button>
        {saved && <button type="button" onClick={remove} disabled={pending} className={btnDanger}>삭제</button>}
        {file && <button type="button" onClick={() => { setFile(null); if (input.current) input.current.value = ""; }} className={btnGhost}>선택 취소</button>}
      </div>
      {saved && <p className="break-all text-xs text-mist">현재 파일: {saved}</p>}
      {warnings.map((w) => <p key={w} className="text-xs text-amber-300">⚠ {w}</p>)}
      <Notice result={result} />
    </div>
  );
}
