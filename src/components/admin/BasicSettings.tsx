"use client";
import { useState } from "react";
import { saveBasicAction } from "@/app/(admin)/admin/actions";
import { BrandUploader } from "./BrandUploader";
import { SharePreview, TabPreview } from "./Previews";
import { btnPrimary, Card, Counter, Field, inputCls, Notice, useAct } from "./ui";

interface Props {
  initial: { siteName: string; defaultTitle: string; description: string; favicon: string; ogImage: string };
  domain: string;
  storage: { ok: boolean; dir: string; message: string };
}

export function BasicSettings({ initial, domain, storage }: Props) {
  const [siteName, setSiteName] = useState(initial.siteName);
  const [title, setTitle] = useState(initial.defaultTitle);
  const [desc, setDesc] = useState(initial.description);
  const [favPreview, setFavPreview] = useState(initial.favicon);
  const [ogPreview, setOgPreview] = useState(initial.ogImage);
  const { pending, result, act } = useAct();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">기본 설정 · 브랜드</h1>
      {!storage.ok && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          업로드 저장소 오류: {storage.message} (경로: {storage.dir})
        </p>
      )}

      <Card title="기본 정보" desc="검색 결과와 브라우저 탭에 표시되는 사이트명(타이틀)과 설명입니다.">
        <Field label="사이트명" hint="공유 카드 사이트명과 서브 페이지 타이틀 뒤(| 사이트명)에 붙습니다." counter={<Counter value={siteName.length} max={40} />}>
          <input className={inputCls} value={siteName} onChange={(e) => setSiteName(e.target.value)} />
        </Field>
        <Field label="기본 타이틀(메타 타이틀)" hint="홈 및 타이틀이 지정되지 않은 페이지에 사용됩니다. 검색 결과에서 보통 60자 안팎까지 표시됩니다." counter={<Counter value={title.length} recommended={60} max={120} />}>
          <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="사이트 설명(메타 디스크립션)" counter={<Counter value={desc.length} recommended={160} max={300} />}>
          <textarea className={inputCls} rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>
        <div className="flex items-center gap-3">
          <button className={btnPrimary} disabled={pending} onClick={() => act(() => saveBasicAction({ siteName, defaultTitle: title, description: desc }))}>
            {pending ? "저장 중…" : "저장"}
          </button>
        </div>
        <Notice result={result} />
      </Card>

      <Card title="파비콘" desc="브라우저 탭에 표시되는 아이콘입니다. PNG 또는 ICO, 정사각형 권장.">
        <BrandUploader kind="favicon" current={initial.favicon} accept=".png,.ico,image/png,image/x-icon"
          guide="PNG/ICO · 최대 512KB · 32×32 이상 정사각형 권장. 교체하면 이전 파일은 자동 삭제됩니다."
          onPreview={setFavPreview} onSaved={() => undefined} />
        <TabPreview title={title} favicon={favPreview} domain={domain} />
      </Card>

      <Card title="대표 이미지 (OG Image)" desc="SNS·메신저로 링크를 공유할 때 표시되는 이미지입니다.">
        <BrandUploader kind="og" current={initial.ogImage} accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          guide="PNG/JPG/WEBP · 최대 5MB · 권장 1200×630 (1.91:1). 다른 크기는 업로드 후 경고가 표시됩니다."
          onPreview={setOgPreview} onSaved={() => undefined} />
        <SharePreview image={ogPreview} title={title} description={desc} domain={domain} />
      </Card>
    </div>
  );
}
