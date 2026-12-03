"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { resetCategoryAction, saveCategoryAction } from "@/app/(admin)/admin/actions";
import type { ResolvedCategory } from "@/lib/content-resolver";
import { fromSectionForm, FaqEditor, lines, SectionsEditor, toSectionForm } from "./ContentParts";
import { btnDanger, btnGhost, btnPrimary, Card, Counter, Field, inputCls, Notice, useAct } from "./ui";

const parseRow = (l: string) => l.split("|").map((c) => c.trim());

export function CategoryEditor({ slug, name, content, customized }: { slug: string; name: string; content: ResolvedCategory; customized: boolean }) {
  const router = useRouter();
  const c = content;
  const [metaTitle, setMetaTitle] = useState(c.metaTitle);
  const [metaDescription, setMetaDescription] = useState(c.metaDescription);
  const [h1, setH1] = useState(c.h1);
  const [lead, setLead] = useState(c.lead);
  const [sections, setSections] = useState(c.sections.map(toSectionForm));
  const [caption, setCaption] = useState(c.table.caption);
  const [head, setHead] = useState(c.table.head.join(" | "));
  const [rows, setRows] = useState(c.table.rows.map((r) => r.join(" | ")).join("\n"));
  const [risks, setRisks] = useState(c.risks.join("\n"));
  const [faq, setFaq] = useState(c.faq);
  const [hl, setHl] = useState(c.highlights);
  const { pending, result, act } = useAct();

  const payload = () => ({
    metaTitle, metaDescription, h1, lead,
    sections: sections.map(fromSectionForm),
    table: { caption, head: parseRow(head), rows: lines(rows).map(parseRow) },
    risks: lines(risks),
    faq,
    highlights: hl && { ...hl, cards: hl.cards.map((k) => ({ title: k.title, points: k.points })) },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-mist">/{slug}/ {customized && <span className="ml-2 rounded-full border border-gold/40 px-2 py-0.5 text-gold">수정본 사용 중</span>}</p>
          <h1 className="mt-1 text-2xl font-bold">{name} 페이지 수정</h1>
        </div>
        <a href={`/${slug}/`} target="_blank" rel="noopener" className="text-sm text-emerald-300 hover:underline">사이트에서 보기 ↗</a>
      </div>

      <Card title="메타데이터" desc="검색 결과 제목/설명. (페이지별 개별 SEO 덮어쓰기가 있으면 그것이 우선합니다)">
        <Field label="메타 타이틀" counter={<Counter value={metaTitle.length} recommended={60} max={120} />}><input className={inputCls} value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} /></Field>
        <Field label="메타 설명" counter={<Counter value={metaDescription.length} recommended={150} max={200} />}><textarea className={inputCls} rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} /></Field>
      </Card>
      <Card title="상단 영역">
        <Field label="H1 제목" counter={<Counter value={h1.length} max={120} />}><input className={inputCls} value={h1} onChange={(e) => setH1(e.target.value)} /></Field>
        <Field label="리드 문구" counter={<Counter value={lead.length} max={500} />}><textarea className={inputCls} rows={3} value={lead} onChange={(e) => setLead(e.target.value)} /></Field>
      </Card>
      <Card title="본문 섹션"><SectionsEditor value={sections} onChange={setSections} /></Card>

      {hl && (
        <Card title={`하이라이트 카드: ${hl.heading}`} desc={`본문 ${hl.afterSection}번째 섹션 뒤에 표시됩니다. (삼성전자 레버리지 / 하이닉스 레버리지 카드)`}>
          <Field label="제목"><input className={inputCls} value={hl.heading} onChange={(e) => setHl({ ...hl, heading: e.target.value })} /></Field>
          <Field label="설명"><textarea className={inputCls} rows={2} value={hl.intro} onChange={(e) => setHl({ ...hl, intro: e.target.value })} /></Field>
          <Field label="표시 위치(몇 번째 섹션 뒤)"><input type="number" min={1} max={sections.length} className={inputCls} value={hl.afterSection} onChange={(e) => setHl({ ...hl, afterSection: Number(e.target.value) })} /></Field>
          {hl.cards.map((card, i) => (
            <div key={i} className="space-y-3 rounded-lg border border-line bg-ink p-4">
              <Field label={`카드 ${i + 1} 제목`}><input className={inputCls} value={card.title} onChange={(e) => setHl({ ...hl, cards: hl.cards.map((k, j) => (j === i ? { ...k, title: e.target.value } : k)) })} /></Field>
              <Field label="항목 (한 줄에 하나)">
                <textarea className={inputCls} rows={4} value={card.points.join("\n")} onChange={(e) => setHl({ ...hl, cards: hl.cards.map((k, j) => (j === i ? { ...k, points: e.target.value.split("\n") } : k)) })} />
              </Field>
              <button type="button" className={`${btnGhost} !py-1 text-xs`} onClick={() => setHl({ ...hl, cards: hl.cards.filter((_, j) => j !== i) })}>카드 삭제</button>
            </div>
          ))}
          <button type="button" className={btnGhost} onClick={() => setHl({ ...hl, cards: [...hl.cards, { title: "", points: [""] }] })}>+ 카드 추가</button>
        </Card>
      )}

      <Card title="비교 표" desc="머리글과 각 행의 칸을 ' | ' 로 구분합니다. 모든 행의 칸 수는 머리글과 같아야 합니다.">
        <Field label="표 제목"><input className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} /></Field>
        <Field label="머리글"><input className={inputCls} value={head} onChange={(e) => setHead(e.target.value)} /></Field>
        <Field label="행 (한 줄에 하나)"><textarea className={`${inputCls} font-mono`} rows={6} value={rows} onChange={(e) => setRows(e.target.value)} /></Field>
      </Card>
      <Card title="리스크 박스"><Field label="항목 (한 줄에 하나)"><textarea className={inputCls} rows={5} value={risks} onChange={(e) => setRisks(e.target.value)} /></Field></Card>
      <Card title="자주 묻는 질문"><FaqEditor value={faq} onChange={setFaq} /></Card>

      <div className="sticky bottom-0 -mx-5 space-y-3 border-t border-line bg-ink/95 px-5 py-4 backdrop-blur">
        <Notice result={result} />
        <div className="flex flex-wrap gap-3">
          <button className={btnPrimary} disabled={pending} onClick={() => act(() => saveCategoryAction(slug, payload()), (r) => { if (r.ok) router.refresh(); })}>{pending ? "저장 중…" : "저장"}</button>
          {customized && <button className={btnDanger} disabled={pending} onClick={() => confirm("수정본을 지우고 코드 기본 콘텐츠로 되돌릴까요?") && act(() => resetCategoryAction(slug), (r) => { if (r.ok) router.refresh(); })}>기본값으로 되돌리기</button>}
        </div>
      </div>
    </div>
  );
}
