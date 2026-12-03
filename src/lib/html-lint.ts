export interface LintResult { errors: string[]; warnings: string[] }

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

/**
 * 커스텀 HTML 사전 검사.
 * errors  → 저장 차단 (닫히지 않은 script/style/주석은 페이지 전체를 삼켜 사이트가 깨짐)
 * warnings → 저장은 가능하나 확인 필요
 */
export function lintHtml(html: string): LintResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const noComments = html.replace(/<!--[\s\S]*?-->/g, "");

  if (count(html, /<!--/g) > count(html, /-->/g)) errors.push("닫히지 않은 HTML 주석(<!-- ... -->)이 있습니다.");
  for (const tag of ["script", "style", "noscript", "iframe", "template", "textarea"]) {
    const open = count(noComments, new RegExp(`<${tag}\\b`, "gi"));
    const close = count(noComments, new RegExp(`</${tag}\\s*>`, "gi"));
    if (open !== close) errors.push(`<${tag}> 여는 태그 ${open}개 / 닫는 태그 ${close}개로 짝이 맞지 않습니다.`);
  }
  if (/<\/?(html|head|body)\b/i.test(noComments)) errors.push("<html>, <head>, <body> 태그는 입력할 수 없습니다. 내용물만 입력하세요.");
  if (/document\.write\s*\(/.test(noComments)) warnings.push("document.write 는 렌더링을 방해할 수 있습니다.");
  if (/<script[^>]+src=["']?http:\/\//i.test(noComments)) warnings.push("http:// 스크립트는 https 페이지에서 차단됩니다.");
  if (/\bon[a-z]+\s*=/i.test(noComments)) warnings.push("인라인 이벤트 속성(onclick 등)은 Head 영역에서 무시됩니다.");
  return { errors, warnings };
}

/** 탭별 허용 태그 안내용: Head 에서는 렌더 가능한 태그만 허용됨 */
export function headIgnoredTags(html: string): string[] {
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(meta|link|base)\b[^>]*>/gi, "");
  return [...new Set([...stripped.matchAll(/<([a-z][a-z0-9-]*)\b/gi)].map((m) => m[1]!.toLowerCase()))];
}
