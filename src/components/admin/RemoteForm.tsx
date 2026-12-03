"use client";
import { useState } from "react";
import { resetRemoteAction, saveRemoteAction } from "@/app/(admin)/admin/actions";
import { RemotePanel, type RemoteConfig } from "@/components/RemoteControl";
import { btnGhost, btnPrimary, Card, Counter, Field, inputCls, Notice, Toggle, useAct } from "./ui";

export function RemoteForm({ initial, defaults }: { initial: RemoteConfig; defaults: RemoteConfig }) {
  const [v, setV] = useState(initial);
  const { pending, result, act } = useAct();
  const set = <K extends keyof RemoteConfig>(k: K, val: RemoteConfig[K]) => setV((p) => ({ ...p, [k]: val }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">이벤트 리모컨</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Card title="리모컨 설정" desc="저장하면 사이트 모든 페이지의 플로팅 리모컨에 즉시 반영됩니다.">
          <Toggle checked={v.enabled} onChange={(x) => set("enabled", x)} label={v.enabled ? "사이트에 노출 중" : "숨김 (사이트에 표시되지 않음)"} />
          <Field label="이벤트 제목" counter={<Counter value={v.title.length} max={60} />}><input className={inputCls} value={v.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="금액 표기" hint="최소화 버튼에 표시됩니다. 예: 100 USDT"><input className={inputCls} value={v.amount} onChange={(e) => set("amount", e.target.value)} /></Field>
            <Field label="가입코드" hint="비우면 코드 영역이 숨겨집니다."><input className={`${inputCls} font-mono`} value={v.code} onChange={(e) => set("code", e.target.value)} /></Field>
          </div>
          <Field label="텔레그램 아이디" hint={`연결 주소: https://t.me/${v.telegramId.replace(/^@/, "")}`}>
            <input className={inputCls} value={v.telegramId} onChange={(e) => set("telegramId", e.target.value.replace(/^@/, ""))} />
          </Field>
          <Field label="이벤트 설명" counter={<Counter value={v.summary.length} max={200} />}><textarea className={inputCls} rows={2} value={v.summary} onChange={(e) => set("summary", e.target.value)} /></Field>
          <Field label="유의 문구" counter={<Counter value={v.disclaimer.length} max={200} />}><textarea className={inputCls} rows={2} value={v.disclaimer} onChange={(e) => set("disclaimer", e.target.value)} /></Field>
          <div className="flex flex-wrap gap-3">
            <button className={btnPrimary} disabled={pending} onClick={() => act(() => saveRemoteAction(v))}>{pending ? "저장 중…" : "저장"}</button>
            <button className={btnGhost} disabled={pending} onClick={() => { if (confirm("기본값으로 되돌릴까요?")) act(() => resetRemoteAction(), (r) => { if (r.ok) setV(defaults); }); }}>기본값으로 되돌리기</button>
          </div>
          <Notice result={result} />
        </Card>
        <div>
          <p className="mb-3 text-sm font-medium text-white">미리보기</p>
          <RemotePanel config={v} floating={false} />
          {!v.enabled && <p className="mt-3 text-xs text-amber-300">현재 숨김 상태라 사이트에는 표시되지 않습니다.</p>}
        </div>
      </div>
    </div>
  );
}
