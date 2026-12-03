# 3단계 완료 자가 점검 체크리스트

`[코드]` = 연결된 파일, `[검증]` = 실제 실행으로 확인한 방법 (✔ = 이번 작업에서 실행 확인)

## 1. 인증
- [x] 미인증 `/admin/*` → `/admin/login/` 리다이렉트 ✔ `[코드] lib/auth/guard.ts requireAdmin, 각 admin page`
- [x] 환경변수 비밀번호 검증 + 로그인/로그아웃 + HttpOnly 쿠키 ✔ `[코드] lib/auth/session.ts, admin/actions.ts loginAction/logoutAction`
- [x] 틀린 비밀번호 메시지, 변조 쿠키 차단 ✔
- [x] 세션 없는 서버 액션 호출 차단 ✔ `[코드] actions.ts run()`
- [x] `/api/admin/*` 는 세션 또는 Bearer 토큰 ✔ `[코드] lib/admin-auth.ts`
- [ ] (운영) 비밀번호/시크릿 설정, HTTPS, IP 제한 — docs/DEPLOYMENT_SECURITY.md

## 2. 기본 정보 · 이미지
- [x] 사이트명/타이틀/설명 + 글자 수 표시 → `updateSettings` → 메타데이터 ✔ `[코드] BasicSettings.tsx, saveBasicAction, seo/metadata.ts`
- [x] 파비콘 PNG/ICO 업로드·교체·삭제, 확장자/시그니처/용량 검증 ✔
- [x] 탭 미리보기(타이틀+파비콘+도메인) 실시간 `[코드] Previews.tsx TabPreview`
- [x] OG 이미지 업로드·교체·삭제, 1200×630 아님 경고 ✔ / 공유 카드 미리보기 `SharePreview`
- [x] 저장 후 `<link rel=icon>`, `og:image`, `/favicon.ico` 반영 ✔
- [x] 일반 이미지 업로드/목록/URL 복사/삭제 `[코드] MediaManager.tsx`, 업로드 ✔
- [x] 서빙: ETag 304, 불변 캐시, 경로 이탈 404 ✔ `[코드] app/uploads/[...path]/route.ts`
- [x] 저장소 쓰기 불가 시 한글 오류 안내 `[코드] lib/uploads.ts fsMessage, checkUploadDir`

## 3. SEO · 사이트맵
- [x] 키워드 태그 입력(쉼표/Enter), 개수 표시, 저장 → `<meta keywords>` ✔ `[코드] SeoForm.tsx`
- [x] 소유권 확인(네이버/구글/빙) 메타 반영 ✔
- [x] `/sitemap.xml`·`/robots.txt` 주소 표시 + 복사 `[코드] SeoForm.tsx CopyButton`
- [x] 사이트맵 갱신 → `refreshSitemap` + revalidate, 상태/시각/URL 수 표시 ✔
- [x] 추가/제외 경로가 사이트맵에 반영 (31 → new-page 추가, private-futures 제외) ✔

## 4. HTML 삽입
- [x] Head/Body/Footer 탭, 활성/비활성, 저장, 초기화 `[코드] HtmlEditor.tsx`
- [x] 경고 문구 상시 노출, 닫히지 않은 태그 저장 차단(클라이언트+서버) ✔
- [x] `(site)/layout.tsx` 에서 enabled 일 때만 렌더 ✔ (비활성 시 미출력 확인)
- [x] 어드민에는 미주입(별도 루트 레이아웃) `(admin)/layout.tsx`

## 5. 리모컨 · 콘텐츠
- [x] 노출 여부·문구·가입코드·텔레그램 ID 수정 → 사이트 즉시 반영, 숨김 시 DOM 제거 ✔
- [x] 텔레그램 ID 형식 검증 ✔ / 기본값(100 USDT·GET100·sbs999) 복원 `resetRemoteAction`
- [x] 푸터·상담 패널의 텔레그램 링크도 설정값 사용
- [x] 블로그 24개 조회·수정·되돌리기 → 상세/목록/푸터/홈 반영 ✔ `[코드] PostEditor.tsx, content-service.ts`
- [x] 카테고리 5개 + 주식 레버리지(삼성전자·하이닉스 카드 포함) 수정 ✔ `[코드] CategoryEditor.tsx`
- [x] FAQ 수정 시 FAQPage JSON-LD 반영 ✔
- [x] 입력 검증(길이, 표 칸 수) ✔

## 수동 확인 권장 (브라우저)
- [ ] 로그인 후 각 화면 클릭 동작, 미리보기 모양
- [ ] 실제 GTM/GA 코드 입력 후 요청 발생
- [ ] 모바일에서 리모컨/메뉴
- [ ] Search Console 에 sitemap 제출
