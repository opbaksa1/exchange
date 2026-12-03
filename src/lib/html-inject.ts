/**
 * 어드민이 입력한 HTML 문자열을 React가 안전하게 렌더할 수 있는 형태로 분해.
 * (innerHTML 방식은 <script>가 실행되지 않고 hydration 경고가 생기므로 요소 단위로 변환)
 */

export interface ParsedHeadNode {
  tag: "script" | "style" | "noscript" | "meta" | "link" | "base";
  attrs: Record<string, string>;
  content: string;
}

const ATTR_RE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const HEAD_TAG_RE = /<(script|style|noscript)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<(meta|link|base)\b([^>]*?)\/?>/gi;
const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;

const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, "");

export function parseAttrs(src: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of src.matchAll(ATTR_RE)) {
    const name = m[1]?.toLowerCase();
    if (!name || name === "/") continue;
    out[name] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return out;
}

const ATTR_MAP: Record<string, string> = {
  class: "className",
  charset: "charSet",
  "http-equiv": "httpEquiv",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  fetchpriority: "fetchPriority",
  nomodule: "noModule",
  hreflang: "hrefLang",
  imagesrcset: "imageSrcSet",
  imagesizes: "imageSizes",
};
const BOOLEAN_ATTRS = new Set(["async", "defer", "nomodule", "disabled"]);

/** HTML 속성 → React props (on* 인라인 핸들러는 문자열로 주입 불가하여 제외) */
export function toReactProps(attrs: Record<string, string>): Record<string, string | boolean> {
  const props: Record<string, string | boolean> = {};
  for (const [name, value] of Object.entries(attrs)) {
    if (name.startsWith("on")) continue;
    const key = ATTR_MAP[name] ?? name;
    props[key] = BOOLEAN_ATTRS.has(name) ? true : value;
  }
  return props;
}

export function parseHeadHtml(html: string): ParsedHeadNode[] {
  const nodes: ParsedHeadNode[] = [];
  for (const m of stripComments(html).matchAll(HEAD_TAG_RE)) {
    if (m[1]) {
      nodes.push({ tag: m[1].toLowerCase() as ParsedHeadNode["tag"], attrs: parseAttrs(m[2] ?? ""), content: m[3] ?? "" });
    } else if (m[4]) {
      nodes.push({ tag: m[4].toLowerCase() as ParsedHeadNode["tag"], attrs: parseAttrs(m[5] ?? ""), content: "" });
    }
  }
  return nodes;
}

export interface ParsedBody {
  markup: string;
  scripts: { attrs: Record<string, string>; content: string }[];
}

/** body/footer용: <script>는 분리하고 나머지는 마크업으로 유지 */
export function splitBodyHtml(html: string): ParsedBody {
  const clean = stripComments(html);
  const scripts: ParsedBody["scripts"] = [];
  const markup = clean.replace(SCRIPT_RE, (_m, attrs: string, content: string) => {
    scripts.push({ attrs: parseAttrs(attrs), content });
    return "";
  });
  return { markup: markup.trim(), scripts };
}
