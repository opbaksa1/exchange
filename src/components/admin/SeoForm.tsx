"use client";
import { useState } from "react";
import { refreshSitemapAction, saveSeoAction } from "@/app/(admin)/admin/actions";
import { btnGhost, btnPrimary, Card, CopyButton, Counter, Field, inputCls, Notice, useAct } from "./ui";

interface Props {
  initial: { keywords: string[]; google: string; naver: string; bing: string; twitterHandle: string; extraPaths: string[]; excludedPaths: string[] };
  sitemap: { status: string; lastGeneratedAt: string; urlCount: number };
  urls: { sitemap: string; robots: string };
}

const fmt = (iso: string) => new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });

export function SeoForm({ initial, sitemap, urls }: Props) {
  const [tags, setTags] = useState(initial.keywords);
  const [draft, setDraft] = useState("");
  const [google, setGoogle] = useState(initial.google);
  const [naver, setNaver] = useState(initial.naver);
  const [bing, setBing] = useState(initial.bing);
  const [tw, setTw] = useState(initial.twitterHandle);
  const [extra, setExtra] = useState(initial.extraPaths.join("\n"));
  const [excluded, setExcluded] = useState(initial.excludedPaths.join("\n"));
  const [sm, setSm] = useState(sitemap);
  const save = useAct();
  const refresh = useAct();

  const commit = (raw: string) => {
    const parts = raw.split(/[,，\n]/).map((t) => t.trim()).filter(Boolean);
    if (!parts.length) return;
    setTags((prev) => [...new Set([...prev, ...parts])].slice(0, 30));
    setDraft("");
  };
  const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">검색 노출 · 사이트맵</h1>

      <Card title="메타 키워드" desc="쉼표(,) 또는 Enter로 구분해 입력하세요. 사이트 전역 keywords 메타에 사용됩니다.">
        <Field label="키워드 입력" counter={<Counter value={tags.length} max={30} />}>
          <input className={inputCls} value={draft} placeholder="예: 해외선물, 코인선물, 주식 레버리지 거래소"
            onChange={(e) => (e.target.value.includes(",") ? commit(e.target.value) : setDraft(e.target.value))}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(draft); } }}
            onBlur={() => commit(draft)} />
        </Field>
        <ul className="flex flex-wrap gap-2" aria-label="키워드 목록">
          {tags.map((t) => (
            <li key={t} className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 px-3 py-1 text-sm text-emerald-200">
              {t}
              <button type="button" aria-label={`${t} 삭제`} className="text-emerald-200/70 hover:text-white" onClick={() => setTags(tags.filter((x) => x !== t))}>×</button>
            </li>
          ))}
          {!tags.length && <li className="text-sm text-mist">등록된 키워드가 없습니다.</li>}
        </ul>
      </Card>

      <Card title="검색엔진 소유권 확인 · 기타" desc="Search Console 등에서 발급한 인증 값(content 값만)을 입력하세요.">
        <Field label="Google 소유권 확인"><input className={inputCls} value={google} onChange={(e) => setGoogle(e.target.value)} /></Field>
        <Field label="네이버 서치어드바이저"><input className={inputCls} value={naver} onChange={(e) => setNaver(e.target.value)} /></Field>
        <Field label="Bing 웹마스터"><input className={inputCls} value={bing} onChange={(e) => setBing(e.target.value)} /></Field>
        <Field label="트위터(X) 핸들" hint="예: @futures_info (선택)"><input className={inputCls} value={tw} onChange={(e) => setTw(e.target.value)} /></Field>
      </Card>

      <Card title="사이트맵 경로 관리" desc="코드에 등록된 31개 기본 URL 외에 추가하거나 제외할 경로를 한 줄에 하나씩 입력합니다. (예: /new-page/)">
        <Field label="추가 경로"><textarea className={`${inputCls} font-mono`} rows={3} value={extra} onChange={(e) => setExtra(e.target.value)} /></Field>
        <Field label="제외 경로"><textarea className={`${inputCls} font-mono`} rows={3} value={excluded} onChange={(e) => setExcluded(e.target.value)} /></Field>
      </Card>

      <div className="space-y-3">
        <button className={btnPrimary} disabled={save.pending}
          onClick={() => save.act(() => saveSeoAction({ keywords: tags, google, naver, bing, twitterHandle: tw, extraPaths: lines(extra), excludedPaths: lines(excluded) }), (r) => { if (r.ok) setSm((s) => ({ ...s, status: "stale" })); })}>
          {save.pending ? "저장 중…" : "검색 노출 설정 저장"}
        </button>
        <Notice result={save.result} />
      </div>

      <Card title="사이트맵 · robots.txt" desc="아래 주소를 Search Console / 서치어드바이저에 제출하세요.">
        {([["sitemap.xml", urls.sitemap], ["robots.txt", urls.robots]] as const).map(([label, url]) => (
          <div key={label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ink px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs text-mist">{label}</p>
              <a href={url} target="_blank" rel="noopener" className="break-all font-mono text-sm text-emerald-300 hover:underline">{url}</a>
            </div>
            <CopyButton text={url} label="주소 복사" />
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className={`rounded-full border px-3 py-1 text-xs ${sm.status === "fresh" ? "border-emerald-400/40 text-emerald-300" : "border-amber-400/40 text-amber-300"}`}>
            {sm.status === "fresh" ? "최신 상태" : "갱신 필요"}
          </span>
          <span className="text-mist">URL {sm.urlCount || "-"}개 · 마지막 갱신 {fmt(sm.lastGeneratedAt)}</span>
        </div>
        <div className="flex items-center gap-3">
          <button className={btnGhost} disabled={refresh.pending}
            onClick={() => refresh.act(() => refreshSitemapAction(), (r) => { if (r.ok && r.data) setSm({ status: r.data.status, lastGeneratedAt: r.data.lastGeneratedAt, urlCount: r.data.urlCount }); })}>
            {refresh.pending ? "갱신 중…" : "사이트맵 갱신"}
          </button>
        </div>
        <Notice result={refresh.result} />
      </Card>
    </div>
  );
}
