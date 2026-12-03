import type { Metadata, Viewport } from "next";
import "../globals.css";
import { BodyInjection } from "@/components/injection/BodyInjection";
import { HeadInjection } from "@/components/injection/HeadInjection";
import { RemoteControl } from "@/components/RemoteControl";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSettings } from "@/lib/settings/cache";
import { globalGraph } from "@/lib/seo/jsonld";
import { generateRootMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return generateRootMetadata();
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1220",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();

  return (
    <html lang="ko">
      <head>
        {/* 어드민 Head 태그 (GA/GTM/서치콘솔 등) */}
        <HeadInjection html={s.injection.enabled.head ? s.injection.head : ""} />
        {/* Organization + WebSite 전역 구조화 데이터 */}
        <JsonLd data={globalGraph(s)} />
      </head>
      <body className="min-h-screen antialiased">
        {/* 어드민 Body 태그: <body> 직후 (예: GTM noscript) */}
        <BodyInjection html={s.injection.enabled.bodyStart ? s.injection.bodyStart : ""} id="body-start" />

        <SiteHeader />
        {children}
        <SiteFooter telegramId={s.remote.telegramId} />
        {s.remote.enabled && <RemoteControl config={s.remote} />}

        {/* 어드민 Footer 태그: </body> 직전 */}
        <BodyInjection html={s.injection.enabled.footer ? s.injection.footer : ""} id="footer" />
      </body>
    </html>
  );
}
