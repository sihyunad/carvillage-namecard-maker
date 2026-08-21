# 명함 제작소 프로젝트 인수인계 문서

상담원이 자기 정보를 입력하고 제휴사별 명함 디자인을 골라 1600×900 PNG로 저장하는 웹사이트다.

- 운영 주소: https://carvillage-namecard-maker.onrender.com
- GitHub: https://github.com/sihyunad/carvillage-namecard-maker
- Render 서비스: `carvillage-namecard-maker` (`srv-d9hiaqsvikkc73abgieg`)
- 로컬 경로: `C:\Users\sihyun\Documents\Codex\2026-07-24\http-relaxrent-cafe24-com-namecard-namecard`
- 참고한 원본 사이트: http://relaxrent.cafe24.com/namecard/namecard_ver6.html

문서 갱신일: 2026-08-21

## 1. 요구사항

상담원이 이름 · 직책 · 부서/팀 · 핸드폰 · 유선전화 · 팩스 · 이메일 · 여신협회 등록번호 · 사업자명 · 주소를 직접 고칠 수 있어야 한다. 그 외:

- 입력이 미리보기에 실시간 반영
- 디자인마다 기본 유선전화가 다름
- 고화질 PNG 저장
- 입력값은 서버로 보내지 않고 사용자 브라우저에만 저장
- 상업적으로 무료인 한글 글꼴 사용 (Noto Sans KR, SIL Open Font License 1.1)
- Render 무료 플랜으로 배포

## 2. 기본 입력값

`app/page.tsx`의 `initialData`에 있다.

| 항목 | 값 |
|---|---|
| 이름 | 박해경 |
| 직책 | 팀장 |
| 부서 / 팀 | 영업팀 |
| 핸드폰 | 010-1234-1234 |
| 유선전화 | 1600-8723 |
| 팩스번호 | 02-1234-1234 |
| 이메일 | hy.park@carvillage.kr |
| 여신협회 등록번호 | 10-12345678 |
| 사업자명 | (주) 시현신차장기렌터카 |
| 주소 | 경기도 부천시 원미구 상일로 126, 908호 (상동, 뉴법조타운) |

브라우저 저장 키는 `namecard-data-v3`이다. 예전 값이 남아 보이면 `입력값 초기화`를 누르거나 해당 localStorage 항목을 지운다.

## 3. 디자인 11종

| ID | 이름 | 원본 | 기본 유선전화 | 방식 |
|---|---|---|---|---|
| 001 | 카빌리지 오렌지 | `001.png` | 1600-8723 | 배경형 |
| 002 | 카빌리지 블루 | `002.png` | 1600-8723 | 배경형 |
| 003 | CJ 온스타일 | `003.png` | 1600-8723 | 배경형 |
| 004 | 롯데렌터카 My car | `004.png` | 1600-4292 | 배경형 |
| 005 | KB캐피탈 | `005.png` | 1600-6196 | 배경형 |
| 006 | 카메이트 | `006.png` | 1600-6072 | 배경형 |
| 007 | 차맵 | `007.png` | 1670-8856 | 배경형 |
| 008 | 신세계 라이브쇼핑 | `008.png` | 1670-8856 | 배경형 |
| 009 | 하나캐피탈 | `009.png` | (빈 값) | 배경형 |
| 010 | NH농협캐피탈 | `010-nh.png` | 1600-8723 | 로고 합성형 |
| 011 | 메리츠캐피탈 | `011-meritz.png` | 1600-8723 | 로고 합성형 |

원본은 전부 `public/templates/`에 있고 **모두 1609×884**다. 디자인을 고르면 유선전화가 그 디자인의 `defaultPhone`으로 바뀐다.

## 4. 렌더링 방식

캔버스는 1600×900이다. 두 가지 방식이 섞여 있다.

### 배경형 (001~009)

원본 PNG를 캔버스에 꽉 채워 그린 뒤, 기존 개인정보가 있던 자리를 흰 사각형으로 덮고 새 글자를 그린다.

원본이 1609×884인데 1600×900으로 늘려 그리므로 **약 2.4% 세로로 늘어난다.** 좌표들은 그 늘어난 상태를 기준으로 맞춰져 있으니, 캔버스 크기를 바꾸면 아홉 종의 좌표를 전부 다시 잡아야 한다.

공용 레이아웃은 `drawBase()`를 쓴다(001·002·003·007·008). 나머지는 원본 배치가 달라 각자 `draw` 함수를 가진다.

### 로고 합성형 (010~)

제휴사에서 받은 완성 시안에서 **로고 영역만 잘라** 흰 바탕에 얹고, 나머지 글자는 전부 새로 그린다.

시안에는 이전 담당자(문종민) 정보가 박혀 있는데, 이 방식은 로고만 가져오므로 그 정보가 결과물에 남을 구조적 여지가 없다. 배경형에서 겪었던 "덮다 만 자리에 옛 글자가 비침" 문제가 원천 차단된다.

시안 좌표(1609×884)와 캔버스 좌표(1600×900) 사이는 `mx()` / `my()`가 변환한다. 비율을 유지하고 세로 가운데 정렬하므로 로고가 찌그러지지 않는다. 배경이 흰색이라 위아래 여백은 보이지 않는다.

```
SRC_SCALE   = 1600 / 1609
SRC_OFFSET_Y = (900 - 884 * SRC_SCALE) / 2
mx(x) = x * SRC_SCALE              // 가로 길이 환산에도 사용
my(y) = y * SRC_SCALE + SRC_OFFSET_Y
```

공용 레이아웃은 `drawLogoCard()`다. 좌표·글자크기·색상은 전부 시안을 픽셀 단위로 실측해 넣었고, 렌더 결과가 시안과 모든 요소에서 2px 이내로 일치하는 것을 확인했다.

`blockShift`는 우측 직책/이름 묶음의 세로 위치 차이를 시안 좌표 기준으로 보정한다. 로고가 세로로 긴 메리츠는 이 묶음이 농협보다 121px 위에 있어 `-121`을 넘긴다.

**제휴사 추가 방법:** 시안 PNG를 `public/templates/`에 넣고, `templates` 배열에 로고 crop 영역(`sx, sy, sw, sh`)과 accent 색상, `blockShift`만 지정하면 된다.

## 5. 글꼴

Noto Sans KR을 **자체 호스팅**한다. `public/fonts/`에 subset woff2 124개(약 3.7MB), 정의는 `app/fonts.css`.

Google Fonts에서 받아오면 그 요청이 막히거나 느릴 때 캔버스가 조용히 맑은 고딕으로 대체되어 **저장되는 PNG의 글꼴이 달라진다.** 그래서 외부 의존을 없앴다. 빌드 산출물에 googleapis/gstatic 참조가 하나도 없어야 정상이다.

가변 폰트라 subset 파일 하나가 weight 400~800을 전부 담는다. 구글이 주는 원본 CSS의 `@font-face` 620개를 파일 기준 124개로 합쳐 두었다.

다시 만들려면:

```bash
npm run fonts
```

`scripts/build-font-css.mjs`가 구글 CSS를 받아 파싱하고, 없는 woff2만 내려받은 뒤 `app/fonts.css`를 새로 쓴다. `app/fonts.css`는 자동 생성 파일이니 직접 고치지 말 것.

### 캔버스와 폰트 로딩

`document.fonts.ready`만으로는 부족하다. 이건 "이미 요청된" 폰트만 기다리는데, 캔버스는 DOM과 달리 글자를 그려도 폰트 로딩을 유발하지 않는다. Noto Sans KR은 유니코드 구간별 subset으로 쪼개져 있어서, 화면 어디에도 없는 한글이 이름에 들어오면 그 subset은 로드된 적이 없고 그 글자만 대체 글꼴로 그려진다.

그래서 `ensureFonts()`가 그릴 문자열을 `document.fonts.load()`에 넘겨 필요한 subset을 먼저 받아둔다.

## 6. 알아둘 함정

- **`img.decode()`는 문서가 백그라운드면 해소되지 않는다.** 숨은 탭에서 열어두면 명함이 영영 빈 채로 남는다. `loadImage()`는 `decode()` 대신 `load` 이벤트를 기다린다. 되돌리지 말 것.
- **실패한 약속을 이미지 캐시에 남기면 안 된다.** 한 번의 통신 오류가 영구 고장이 된다. `loadImage()`는 거부 시 캐시에서 스스로를 지우고, `loadImageTwice()`가 한 번 더 시도한다.
- **원본 PNG는 1609×884, 캔버스는 1600×900.** 둘을 헷갈리면 좌표가 어긋난다.
- **`ctx.letterSpacing`은 마지막 글자 뒤에도 간격을 넣는다.** 우측 정렬 시 그만큼 빼야 오른쪽 끝이 맞는다. 미지원 브라우저에서는 자간만 빠지고 배치는 유지된다.

## 7. 성능

- 배경/로고 원본은 `imageCache`가 템플릿당 한 번만 로드한다. 없으면 한 글자 입력할 때마다 열한 장을 새로 디코드한다.
- 썸네일은 절반 해상도(800×450)로 그린다. 화면에서 300px 남짓으로 보이므로 충분하다.
- 썸네일 목록은 입력값에 200ms debounce를 건다(`useDebounced`). 연타할 때 목록 전체를 매 타건마다 다시 그리지 않는다.
- 큰 미리보기와 PNG 저장은 항상 전체 해상도(1600×900)다.

## 8. 기술 구성

React 19 · Next.js 16 계열 구조 · vinext + Vite 빌드 · TypeScript · HTML Canvas · localStorage · Render Static Site. 서버 DB도, 개인정보 전송도 없다.

주요 파일:

- `app/page.tsx` — 상태, 기본값, 템플릿 11종 정의, 캔버스 렌더링, PNG 저장
- `app/globals.css` — 전체 스타일
- `app/fonts.css` — @font-face 정의 (자동 생성)
- `scripts/build-font-css.mjs` — 폰트 자산 생성기
- `public/templates/` — 원본 이미지 11장
- `public/fonts/` — woff2 124개
- `render.yaml` — Render 배포 설정
- `.claude/launch.json` — 로컬 dev 서버 설정 (5180 포트)

## 9. 개발

```bash
npm ci
npm run dev      # http://localhost:5180
npm run lint
npm run build    # dist/client 생성
npm run fonts    # 폰트 자산 재생성
```

`cross-env`를 쓰므로 PowerShell에서도 `npm run build`가 그대로 된다. 예전에 필요했던 `$env:WRANGLER_LOG_PATH=...; npx.cmd vinext build` 우회 절차는 이제 필요 없다.

`tsc --noEmit`을 돌리면 `cloudflare:workers` / `Fetcher` / `D1Database` 관련 오류가 나오는데, 스타터 템플릿에서 딸려온 미사용 파일(`db/`, `worker/`) 때문이며 명함 기능과 무관하다.

## 10. Git과 배포

리모트는 `github`(운영)와 `sites`(OpenAI Sites) 둘이다. `main`에 push하면 Render가 자동 배포한다. 보통 1~2분 걸린다.

```bash
git push github main
```

첫 push 때 GitHub 로그인 창이 뜨면 **Sign in with your browser**를 고른다. 토큰을 만들 필요 없다.

배포 확인은 새 자산이 실제로 서빙되는지로 한다:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://carvillage-namecard-maker.onrender.com/templates/010-nh.png
```

Render 무료 플랜이라 한동안 안 쓰면 인스턴스가 내려간다. 첫 접속이 20~50초 걸리는 건 오류가 아니라 콜드 스타트다. 오래된 화면이 보이면 `Ctrl + F5`.

### 예전에 겪었던 git 문제 (해결됨)

`.git` 파일들이 `CodexSandboxOffline` 계정 소유라 `sihyun` 계정에서 모든 git 명령이 `dubious ownership`으로 실패했다. 과거 `git-remote-https` 크래시도 같은 원인으로 보인다. 아래로 해결했다.

```bash
git config --global --add safe.directory <프로젝트 경로>
```

또 `work/deploy-meta`를 git 디렉터리로 쓰고 `core.worktree`가 엉뚱한 사본을 가리키는 구조였는데, 지금은 평범한 `.git`으로 정리했다. `--git-dir` 붙일 필요 없이 그냥 `git status`를 쓰면 된다.

## 11. 보안

- 입력 정보는 브라우저 localStorage에만 있고 서버로 가지 않는다.
- 토큰·비밀번호·OTP를 파일이나 대화에 남기지 않는다.
- GitHub/Render 로그인이 필요하면 로그인된 브라우저 세션을 쓰거나 사용자에게 직접 요청한다.
- 시안 PNG(`010-nh.png`, `011-meritz.png`)에는 이전 담당자 개인정보가 남아 있다. 저장소에 있는 건 원본 자산이라 어쩔 수 없지만, 렌더 결과물에는 반영되지 않는다.
