"use client";
import type { Faq, Section } from "@/content/types";
import { btnGhost, Field, inputCls } from "./ui";

/** 편집용 섹션: 본문은 빈 줄로 문단 구분, 목록은 한 줄에 하나 */
export interface SectionForm { heading: string; body: string; bullets: string }
export const toSectionForm = (s: Section): SectionForm => ({ heading: s.heading, body: s.paragraphs.join("\n\n"), bullets: (s.bullets ?? []).join("\n") });
export const fromSectionForm = (s: SectionForm) => ({
  heading: s.heading,
  paragraphs: s.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
  bullets: s.bullets.split("\n").map((b) => b.trim()).filter(Boolean),
});
export const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

function move<T>(arr: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const c = [...arr];
  [c[i], c[j]] = [c[j]!, c[i]!];
  return c;
}

export function SectionsEditor({ value, onChange }: { value: SectionForm[]; onChange: (v: SectionForm[]) => void }) {
  const upd = (i: number, p: Partial<SectionForm>) => onChange(value.map((s, k) => (k === i ? { ...s, ...p } : s)));
  return (
    <div className="space-y-5">
      {value.map((s, i) => (
        <div key={i} className="space-y-3 rounded-lg border border-line bg-ink p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gold">섹션 {i + 1}</p>
            <div className="flex gap-1.5">
              <button type="button" className={`${btnGhost} !px-2.5 !py-1 text-xs`} onClick={() => onChange(move(value, i, -1))} aria-label="위로">↑</button>
              <button type="button" className={`${btnGhost} !px-2.5 !py-1 text-xs`} onClick={() => onChange(move(value, i, 1))} aria-label="아래로">↓</button>
              <button type="button" className={`${btnGhost} !px-2.5 !py-1 text-xs`} onClick={() => confirm("이 섹션을 삭제할까요?") && onChange(value.filter((_, k) => k !== i))}>삭제</button>
            </div>
          </div>
          <Field label="소제목"><input className={inputCls} value={s.heading} onChange={(e) => upd(i, { heading: e.target.value })} /></Field>
          <Field label="본문" hint="빈 줄로 문단을 구분합니다."><textarea className={inputCls} rows={6} value={s.body} onChange={(e) => upd(i, { body: e.target.value })} /></Field>
          <Field label="목록 (선택)" hint="한 줄에 항목 하나."><textarea className={inputCls} rows={3} value={s.bullets} onChange={(e) => upd(i, { bullets: e.target.value })} /></Field>
        </div>
      ))}
      <button type="button" className={btnGhost} onClick={() => onChange([...value, { heading: "", body: "", bullets: "" }])}>+ 섹션 추가</button>
    </div>
  );
}

export function FaqEditor({ value, onChange }: { value: Faq[]; onChange: (v: Faq[]) => void }) {
  const upd = (i: number, p: Partial<Faq>) => onChange(value.map((f, k) => (k === i ? { ...f, ...p } : f)));
  return (
    <div className="space-y-4">
      {value.map((f, i) => (
        <div key={i} className="space-y-3 rounded-lg border border-line bg-ink p-4">
          <Field label={`질문 ${i + 1}`}><input className={inputCls} value={f.q} onChange={(e) => upd(i, { q: e.target.value })} /></Field>
          <Field label="답변"><textarea className={inputCls} rows={3} value={f.a} onChange={(e) => upd(i, { a: e.target.value })} /></Field>
          <button type="button" className={`${btnGhost} !py-1 text-xs`} onClick={() => onChange(value.filter((_, k) => k !== i))}>삭제</button>
        </div>
      ))}
      <button type="button" className={btnGhost} onClick={() => onChange([...value, { q: "", a: "" }])}>+ FAQ 추가</button>
    </div>
  );
}
