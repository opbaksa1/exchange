"use client";

import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/settings/types";

export type RemoteConfig = SiteSettings["remote"];

/** 리모컨 카드 본문. 실제 사이트와 어드민 미리보기가 동일 마크업을 공유 */
export function RemotePanel({ config, onMinimize, floating = true }: { config: RemoteConfig; onMinimize?: () => void; floating?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(config.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  const frame = floating
    ? "fixed bottom-4 right-4 z-50 w-[min(20rem,calc(100vw-2rem))]"
    : "w-full max-w-xs";

  return (
    <aside id="event-remote" aria-label="이벤트 안내" className={`${frame} overflow-hidden rounded-2xl border border-gold/40 bg-panel/95 shadow-2xl backdrop-blur`}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">Event</span>
        <button type="button" onClick={onMinimize} aria-expanded aria-controls="event-remote" aria-label="이벤트 리모컨 최소화" className="rounded px-2 py-0.5 text-lg leading-none text-mist hover:text-white">−</button>
      </div>
      <div className="space-y-3 px-4 py-4">
        <p className="text-lg font-semibold leading-snug text-white">{config.title}</p>
        {config.code && (
          <div className="flex items-center justify-between rounded-lg border border-line bg-ink/60 px-3 py-2">
            <div>
              <p className="text-[11px] text-mist">가입코드</p>
              <p className="font-mono text-base tracking-wider text-gold">{config.code}</p>
            </div>
            <button type="button" onClick={copyCode} className="rounded-md border border-line px-3 py-1.5 text-xs text-mist transition-colors hover:border-gold/60 hover:text-white">
              {copied ? "복사됨" : "코드 복사"}
            </button>
          </div>
        )}
        {config.summary && <p className="text-xs leading-relaxed text-mist">{config.summary}</p>}
        <a href={`https://t.me/${config.telegramId}`} target="_blank" rel="noopener noreferrer"
           className="flex w-full items-center justify-center rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-emerald-400">
          텔레그램 @{config.telegramId} 지원 문의
        </a>
        {config.disclaimer && <p className="text-[11px] leading-relaxed text-mist/70">{config.disclaimer}</p>}
      </div>
    </aside>
  );
}

const KEY = "fx-remote-minimized";

/**
 * 플로팅 이벤트 리모컨. 값은 어드민 설정(서버)에서 props 로 전달됩니다.
 * 최소화 상태는 브라우저에 기억하며, 이벤트 문구/코드가 바뀌면 다시 펼쳐집니다.
 */
export function RemoteControl({ config }: { config: RemoteConfig }) {
  const stamp = `${config.title}|${config.code}`;
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    try { setMinimized(localStorage.getItem(KEY) === stamp); } catch {}
  }, [stamp]);

  const toggle = (next: boolean) => {
    setMinimized(next);
    try { if (next) localStorage.setItem(KEY, stamp); else localStorage.removeItem(KEY); } catch {}
  };

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button type="button" onClick={() => toggle(false)} aria-expanded={false} aria-controls="event-remote"
          className="flex items-center gap-2 rounded-full border border-gold/50 bg-panel/95 px-4 py-2.5 text-sm text-gold shadow-lg backdrop-blur transition-colors hover:border-gold">
          <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-400" />
          {config.amount || "이벤트"} 이벤트
        </button>
      </div>
    );
  }
  return <RemotePanel config={config} onMinimize={() => toggle(true)} />;
}
