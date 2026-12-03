import { createElement } from "react";
import { parseHeadHtml, toReactProps } from "@/lib/html-inject";

/** <head> 내부에서 사용. meta/link/script/style/noscript 를 개별 요소로 렌더 */
export function HeadInjection({ html }: { html: string }) {
  if (!html.trim()) return null;
  const nodes = parseHeadHtml(html);
  return (
    <>
      {nodes.map((n, i) => {
        const props: Record<string, unknown> = { key: `head-inj-${i}`, ...toReactProps(n.attrs) };
        if (n.tag === "meta" || n.tag === "link" || n.tag === "base") {
          return createElement(n.tag, props);
        }
        if (n.content.trim()) props.dangerouslySetInnerHTML = { __html: n.content };
        return createElement(n.tag, props);
      })}
    </>
  );
}
