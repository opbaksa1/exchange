import type { JsonLdNode } from "@/lib/seo/jsonld";

/** 서버 컴포넌트. `<` 이스케이프로 </script> 인젝션 방지 */
export function JsonLd({ data }: { data: JsonLdNode }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
