# 배포 · 보안 운영 가이드 (3단계)

## 1. 필수 환경변수
| 변수 | 설명 | 주의 |
|---|---|---|
| `ADMIN_PASSWORD` | 어드민 비밀번호 (10자 이상, 12자+ 권장) | 미설정/짧으면 **로그인 자체가 비활성화**(fail-closed). 변경 시 모든 세션 즉시 무효 |
| `ADMIN_SESSION_SECRET` | 세션 서명키 (32자 이상) | 코드/저장소에 커밋 금지. 유출 시 교체 |
| `SETTINGS_FILE` / `CONTENT_FILE` / `UPLOAD_DIR` | 설정·콘텐츠 수정본·업로드 저장 경로 | **영구 볼륨**에 두세요. 컨테이너 재배포 시 사라지면 모든 어드민 변경이 초기화됩니다 |
| `NEXT_PUBLIC_SITE_URL` | canonical·사이트맵 기준 | 퓨니코드 도메인 유지 |
| `ADMIN_COOKIE_SECURE` | 기본: 운영=true | 로컬 http 테스트에서만 `false` |

## 2. 호스팅 환경별 주의
- **자체 서버/Docker(권장)**: `output: "standalone"`. `/data` 볼륨을 마운트하고 쓰기 권한 부여 (`chown` 실행 유저). 어드민 > 기본 설정 상단에 저장소 상태가 표시됩니다.
- **Vercel/서버리스**: 파일시스템이 읽기 전용·휘발성이라 JSON 파일 저장소는 **사용 불가**. `lib/settings/store.ts`의 `JsonStore<T>` 인터페이스를 DB(Postgres/Upstash)로 구현하고 업로드는 오브젝트 스토리지(S3/R2)로 교체하세요.
- **다중 인스턴스**: 저장 직렬화 큐와 로그인 시도 제한이 프로세스 메모리 기반입니다. 인스턴스를 늘리면 DB 락/Redis 로 교체하세요.
- 리버스 프록시(Nginx/Cloudflare) 뒤에서는 `X-Forwarded-For` 를 프록시가 덮어쓰도록 설정해야 로그인 제한이 정확합니다. 요청 본문 한도(`client_max_body_size`)는 **10m 이상**.

## 3. 보안 운영 포인트
1. **HTTPS 필수**. 세션 쿠키는 HttpOnly + SameSite=Lax + Secure(+`__Host-`), 8시간 만료.
2. 어드민 URL은 `X-Robots-Tag: noindex`, `Cache-Control: no-store`, `X-Frame-Options: DENY`, robots.txt `Disallow: /admin/`. 추가로 **IP 허용목록(Nginx allow/deny) 또는 VPN** 을 권장합니다.
3. 모든 서버 액션은 시작 시 세션을 재검증합니다(레이아웃 검사만 믿지 않음). 각 어드민 페이지도 `requireAdmin()` 으로 직접 차단합니다.
4. Head/Body/Footer 코드는 **관리자가 입력하는 신뢰 코드**입니다. 계정이 탈취되면 전 방문자에게 스크립트가 실행되므로 비밀번호 관리·정기 교체가 곧 사이트 보안입니다. 외부 스크립트는 공식 출처만 사용하세요.
5. 어드민에는 사이트 커스텀 코드가 주입되지 않습니다(별도 루트 레이아웃). 잘못된 코드를 저장해도 `/admin/html/` 에서 초기화 가능합니다. 닫히지 않은 `<script>`/`<style>`/주석은 저장이 차단됩니다.
6. 업로드: 확장자가 아니라 **파일 시그니처**로 검증, SVG 불허(스크립트 위험), 해시 파일명, 경로 이탈 차단, `nosniff` + 샌드박스 CSP.
7. 로그인: 5회 실패 시 15분 잠금 + 응답 지연, 비밀번호는 해시 후 상수시간 비교.
8. 백업: `SETTINGS_FILE`, `CONTENT_FILE`, `UPLOAD_DIR` 를 정기 백업하세요.
