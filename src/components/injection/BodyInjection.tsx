import Script from "next/script";
import { splitBodyHtml } from "@/lib/html-inject";

/**
 * <body> 시작 직후(bodyStart) / 닫기 직전(footer) 삽입용.
 * - 일반 마크업(noscript/iframe/div 등): 그대로 출력
 * - <script>: next/script 로 변환해 실제 실행되도록 처리
 */
export function BodyInjection({ html, id }: { html: string; id: "body-start" | "footer" }) {
  if (!html.trim()) return null;
  const { markup, scripts } = splitBodyHtml(html);

  return (
    <>
      {markup && <div data-injected={id} style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />}
      {scripts.map((s, i) => {
        const key = `${id}-script-${i}`;
        const type = s.attrs.type?.toLowerCase();
        // JSON 데이터 블록(ld+json 등)은 실행 스크립트가 아니므로 일반 태그로 출력
        if (type && !/javascript|module/.test(type)) {
          return <script key={key} type={s.attrs.type} dangerouslySetInnerHTML={{ __html: s.content }} />;
        }
        if (s.attrs.src) {
          return <Script key={key} id={key} src={s.attrs.src} strategy="afterInteractive" type={type === "module" ? "module" : undefined} />;
        }
        return <Script key={key} id={key} strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: s.content }} />;
      })}
    </>
  );
}
