"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { resetPostAction, savePostAction } from "@/app/(admin)/admin/actions";
import type { Post } from "@/content/types";
import { fromSectionForm, FaqEditor, lines, SectionsEditor, toSectionForm } from "./ContentParts";
import { btnDanger, btnPrimary, Card, Counter, Field, inputCls, Notice, useAct } from "./ui";

export function PostEditor({ post, customized }: { post: Post; customized: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState(post.title);
  const [description, setDescription] = useState(post.description);
  const [summary, setSummary] = useState(post.summary);
  const [takeaways, setTakeaways] = useState(post.takeaways.join("\n"));
  const [sections, setSections] = useState(post.sections.map(toSectionForm));
  const [faq, setFaq] = useState(post.faq);
  const { pending, result, act } = useAct();

  const payload = () => ({
    title, description, summary,
    takeaways: lines(takeaways),
    sections: sections.map(fromSectionForm),
    faq,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-mist">/blogs/{post.slug}/ {customized && <span className="ml-2 rounded-full border border-gold/40 px-2 py-0.5 text-gold">수정본 사용 중</span>}</p>
          <h1 className="mt-1 text-2xl font-bold">글 수정</h1>
        </div>
        <a href={`/blogs/${post.slug}/`} target="_blank" rel="noopener" className="text-sm text-emerald-300 hover:underline">사이트에서 보기 ↗</a>
      </div>

      <Card title="제목 · 메타">
        <Field label="제목(H1 · 타이틀)" counter={<Counter value={title.length} recommended={60} max={120} />}><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="메타 설명" counter={<Counter value={description.length} recommended={150} max={200} />}><textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <Field label="요약(리드 문구)" counter={<Counter value={summary.length} max={300} />}><textarea className={inputCls} rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
        <Field label="핵심 요약" hint="한 줄에 하나, 최대 6개"><textarea className={inputCls} rows={4} value={takeaways} onChange={(e) => setTakeaways(e.target.value)} /></Field>
      </Card>
      <Card title="본문 섹션"><SectionsEditor value={sections} onChange={setSections} /></Card>
      <Card title="자주 묻는 질문 (FAQ 구조화 데이터에 사용)"><FaqEditor value={faq} onChange={setFaq} /></Card>

      <div className="sticky bottom-0 -mx-5 space-y-3 border-t border-line bg-ink/95 px-5 py-4 backdrop-blur">
        <Notice result={result} />
        <div className="flex flex-wrap gap-3">
          <button className={btnPrimary} disabled={pending} onClick={() => act(() => savePostAction(post.slug, payload()), (r) => { if (r.ok) router.refresh(); })}>{pending ? "저장 중…" : "저장"}</button>
          {customized && (
            <button className={btnDanger} disabled={pending} onClick={() => confirm("수정본을 지우고 코드 기본 콘텐츠로 되돌릴까요?") && act(() => resetPostAction(post.slug), (r) => { if (r.ok) router.refresh(); })}>기본값으로 되돌리기</button>
          )}
        </div>
      </div>
    </div>
  );
}
