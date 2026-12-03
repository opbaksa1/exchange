"use client";
import { useMemo, useState } from "react";
import { resetInjectionAction, saveInjectionAction } from "@/app/(admin)/admin/actions";
import { headIgnoredTags, lintHtml } from "@/lib/html-lint";
import { btnDanger, btnPrimary, Notice, Toggle, useAct } from "./ui";

type Tab = "head" | "bodyStart" | "footer";
interface TabState { html: string; enabled: boolean }
type All = Record<Tab, TabState>;

const TABS: { key: Tab; label: string; where: string; example: string }[] = [
  { key: "head", label: "Head", where: "<head> 안에 삽입됩니다. 분석(GA)·태그매니저·서치콘솔 메타·CSS(style)를 넣는 곳입니다.", example: '<meta name="naver-site-verification" content="..." />\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>' },
  { key: "bodyStart", label: "Body", where: "<body> 시작 직후에 삽입됩니다. GTM noscript 같은 코드를 넣는 곳입니다.", example: '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXX" height="0" width="0" style="display:none"></iframe></noscript>' },
  { key: "footer", label: "Footer", where: "</body> 직전(모든 페이지 하단)에 삽입됩니다. 채팅 위젯, 하단 스크립트를 넣는 곳입니다.", example: "<script>/* 하단 스크립트 */</script>" },
];

export function HtmlEditor({ initial }: { initial: All }) {
  const [tab, setTab] = useState<Tab>("head");
  const [state, setState] = useState<All>(initial);
  const [saved, setSaved] = useState<All>(initial);
  const { pending, result, act, setResult } = useAct();

  const cur = state[tab];
  const meta = TABS.find((t) => t.key === tab)!;
  const lint = useMemo(() => lintHtml(cur.html), [cur.html]);
  const ignored = useMemo(() => (tab === "head" ? headIgnoredTags(cur.html) : []), [tab, cur.html]);
  const dirty = cur.html !== saved[tab].html || cur.enabled !== saved[tab].enabled;
  const patch = (p: Partial<TabState>) => setState((s) => ({ ...s, [tab]: { ...s[tab], ...p } }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">HTML 태그 직접 삽입</h1>
      <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-200">
        ⚠ 잘못된 코드를 입력하면 사이트가 정상적으로 동작하지 않을 수 있습니다. 저장 전 반드시 코드를 확인하세요.
        (어드민 화면에는 이 코드가 적용되지 않으므로 문제가 생겨도 이곳에서 초기화할 수 있습니다.)
      </p>

      <div role="tablist" className="flex gap-1 border-b border-line">
        {TABS.map((t) => {
          const on = state[t.key].html.trim() && state[t.key].enabled;
          return (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setResult(null); }}
              className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm ${tab === t.key ? "border-gold text-gold" : "border-transparent text-mist hover:text-white"}`}>
              {t.label}
              <span aria-label={on ? "사용 중" : "미사용"} className={`h-2 w-2 rounded-full ${on ? "bg-emerald-400" : "bg-line"}`} />
            </button>
          );
        })}
      </div>

      <section className="space-y-4">
        <p className="text-sm text-mist">{meta.where}</p>
        <Toggle checked={cur.enabled} onChange={(v) => patch({ enabled: v })} label={cur.enabled ? "활성: 사이트에 적용됩니다" : "비활성: 코드는 보관하지만 사이트에는 적용되지 않습니다"} />
        <textarea spellCheck={false} value={cur.html} onChange={(e) => patch({ html: e.target.value })} rows={14} placeholder={meta.example}
          className="w-full rounded-lg border border-line bg-ink p-4 font-mono text-sm leading-relaxed text-emerald-100 placeholder:text-mist/40 focus:border-gold focus:outline-none" />
        <p className="text-xs text-mist">{cur.html.length.toLocaleString()}자 / 최대 약 100KB</p>

        {lint.errors.map((e) => <p key={e} className="text-sm text-red-300">✕ {e}</p>)}
        {lint.warnings.map((w) => <p key={w} className="text-sm text-amber-300">⚠ {w}</p>)}
        {ignored.length > 0 && <p className="text-sm text-amber-300">⚠ Head 에서는 {ignored.map((t) => `<${t}>`).join(", ")} 태그가 렌더링되지 않고 무시됩니다. (허용: meta, link, base, script, style, noscript)</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button className={btnPrimary} disabled={pending || lint.errors.length > 0 || !dirty}
            onClick={() => act(() => saveInjectionAction({ tab, html: cur.html, enabled: cur.enabled }), (r) => { if (r.ok) setSaved((s) => ({ ...s, [tab]: { ...cur } })); })}>
            {pending ? "저장 중…" : dirty ? "저장" : "저장됨"}
          </button>
          <button className={btnDanger} disabled={pending}
            onClick={() => { if (!confirm(`${meta.label} 코드를 모두 지울까요?`)) return; act(() => resetInjectionAction(tab), (r) => { if (r.ok) { const z = { html: "", enabled: true }; setState((s) => ({ ...s, [tab]: z })); setSaved((s) => ({ ...s, [tab]: z })); } }); }}>
            초기화
          </button>
        </div>
        <Notice result={result} />
      </section>
    </div>
  );
}
