/* eslint-disable @next/next/no-img-element */
/** 브라우저 탭 미리보기 (파비콘 + 타이틀 + 도메인) */
export function TabPreview({ title, favicon, domain }: { title: string; favicon?: string; domain: string }) {
  return (
    <div className="rounded-xl border border-line bg-ink p-4" aria-label="브라우저 탭 미리보기">
      <div className="flex items-center gap-2 rounded-t-lg border border-b-0 border-line bg-panel px-3 py-2" style={{ maxWidth: 260 }}>
        {favicon ? <img src={favicon} alt="" width={16} height={16} className="h-4 w-4 shrink-0 object-contain" /> : <span className="h-4 w-4 shrink-0 rounded-sm bg-line" />}
        <span className="truncate text-xs text-white">{title || "(타이틀 없음)"}</span>
        <span className="ml-auto text-xs text-mist">×</span>
      </div>
      <div className="rounded-b-lg rounded-tr-lg border border-line bg-panel px-3 py-2 text-xs text-mist">🔒 {domain}</div>
    </div>
  );
}

/** SNS/메신저 공유 카드 미리보기 */
export function SharePreview({ image, title, description, domain }: { image?: string; title: string; description: string; domain: string }) {
  return (
    <div className="max-w-md overflow-hidden rounded-xl border border-line bg-white text-neutral-900" aria-label="공유 카드 미리보기">
      <div className="aspect-[1200/630] w-full bg-neutral-200">
        {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-neutral-500">대표 이미지 없음</div>}
      </div>
      <div className="space-y-1 border-t border-neutral-200 bg-neutral-100 px-4 py-3">
        <p className="text-[11px] uppercase tracking-wide text-neutral-500">{domain}</p>
        <p className="line-clamp-2 text-sm font-semibold leading-snug">{title || "(타이틀 없음)"}</p>
        <p className="line-clamp-2 text-xs text-neutral-600">{description || "(설명 없음)"}</p>
      </div>
    </div>
  );
}
