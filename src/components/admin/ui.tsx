"use client";
import { useState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/app/(admin)/admin/actions";

export const inputCls = "w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-white placeholder:text-mist/50 focus:border-gold focus:outline-none";
export const btnPrimary = "rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-50";
export const btnGhost = "rounded-lg border border-line px-4 py-2 text-sm text-mist transition hover:border-gold/50 hover:text-white disabled:opacity-50";
export const btnDanger = "rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10 disabled:opacity-50";

export function Card({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-panel/60 p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {desc && <p className="mt-1 text-sm text-mist">{desc}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children, counter }: { label: string; hint?: string; children: ReactNode; counter?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-white">
        <span>{label}</span>
        {counter}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-mist">{hint}</span>}
    </label>
  );
}

/** 글자 수 표시. recommended 초과 시 노란색, max 초과 시 빨간색 */
export function Counter({ value, recommended, max }: { value: number; recommended?: number; max: number }) {
  const color = value > max ? "text-red-400" : recommended && value > recommended ? "text-amber-300" : "text-mist";
  return <span className={`text-xs tabular-nums ${color}`}>{value}{recommended ? ` / 권장 ${recommended}` : ""} (최대 {max})</span>;
}

export function Notice({ result }: { result: { ok: boolean; text: string } | null }) {
  if (!result) return null;
  return (
    <p role="status" className={`rounded-lg border px-4 py-2.5 text-sm ${result.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200" : "border-red-500/40 bg-red-500/10 text-red-200"}`}>
      {result.text}
    </p>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm text-white">
      <span className={`relative h-6 w-11 rounded-full border transition-colors ${checked ? "border-emerald-400 bg-emerald-500/30" : "border-line bg-ink"}`}>
        <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white transition-all ${checked ? "left-5.5" : "left-0.5"}`} style={{ height: 18, width: 18, left: checked ? 22 : 2 }} />
      </span>
      {label}
    </button>
  );
}

export function CopyButton({ text, label = "복사" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="rounded-md border border-line px-3 py-1.5 text-xs text-mist transition hover:border-gold/60 hover:text-white"
      onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch {} }}>
      {done ? "복사됨" : label}
    </button>
  );
}

/** 서버 액션 호출 + 진행/결과 상태 */
export function useAct() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  function act<T>(fn: () => Promise<ActionResult<T>>, after?: (r: ActionResult<T>) => void) {
    setResult(null);
    start(async () => {
      try {
        const r = await fn();
        setResult({ ok: r.ok, text: r.message });
        after?.(r);
      } catch {
        setResult({ ok: false, text: "요청이 실패했습니다. 파일 용량이나 네트워크를 확인하세요." });
      }
    });
  }
  return { pending, result, act, setResult };
}
