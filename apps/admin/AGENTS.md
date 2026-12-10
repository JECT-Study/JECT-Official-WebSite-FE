# apps/admin: 백오피스

젝트 운영을 위한 내부 백오피스 페이지입니다. Vite 기반 React SPA이며 react-router로 라우팅합니다.
공통 컨벤션은 저장소 루트의 [AGENTS.md](../../AGENTS.md)를 따르며, 이 문서에는 이 앱에만
해당하는 규칙을 정리합니다.

## 명령

```bash
pnpm dev --filter=@ject/admin            # 개발 서버 (http://localhost:5173)
pnpm build --filter=@ject/admin
pnpm storybook --filter=@ject/admin      # 스토리북 (http://localhost:6006)
pnpm build-storybook --filter=@ject/admin
```

앱 디렉토리 안에서는 필터 없이 실행할 수 있습니다.

## 디렉토리 구조

`apps/www`와 같은 이름을 사용합니다.

```
src/
├── pages/            # 라우트 단위 페이지
├── components/       # 도메인별 컴포넌트 (layout, common 등)
├── apis/             # httpClient, queryClient, 도메인별 api/schemas/queries
├── hooks/
├── stores/           # Zustand 스토어
├── constants/        # 경로, 엔드포인트 등 상수
├── styles/           # globals.css
├── utils/            # 포맷, 변환, 검증 등 공용 함수
├── router.tsx        # 라우트 트리
├── App.tsx           # Provider 조립
└── main.tsx          # 진입점
```

## 이 앱의 컨벤션

- **라우팅**: react-router v7의 `createBrowserRouter`를 `src/router.tsx`에 정의합니다.
  경로는 `src/constants/routes.ts`가 단일 출처입니다.
- **서버 상태**: TanStack Query를 사용합니다. 클라이언트는 `src/apis/queryClient.ts`의
  싱글턴을 사용합니다.
- **API**: 백오피스 API는 같은 출처의 상대 경로로 요청합니다. 관리 기능은 `/admin/*`,
  로그인과 로그아웃은 `/admin-auth/*`, 토큰 재발급은 `/auth/refresh`를 사용합니다.
- **접근성**: 키보드 조작과 포커스 관리는 지원합니다. 스크린리더 지원은 범위에서 제외하므로
  스크린리더용 이름과 안내문(`aria-label`, 라이브 리전 문구 등)은 따로 작성하지 않습니다.
- **검색 엔진 차단**: `index.html`의 `<meta name="robots" content="noindex, nofollow">`를
  제거하지 않습니다.

## 스토리북

컴포넌트 문서는 Storybook으로 작성합니다. 설정은 `.storybook/`에 있으며, 앱의
`vite.config.ts`와 `globals.css`를 그대로 사용하므로 `@/` 경로와 Tailwind 유틸리티를 앱과
동일하게 사용할 수 있습니다.

스토리북은 옵션이나 상태가 다양하거나 동작 규칙이 복잡해 별도의 사용 안내가 필요한 컴포넌트에만
작성합니다. 한 화면에서만 사용하고 별도로 안내할 내용이 없는 컴포넌트는 작성하지 않습니다.

- **위치와 이름**: 컴포넌트 디렉토리에 `<컴포넌트>.stories.tsx`와 `<컴포넌트>.mdx` 파일을
  생성합니다.
- **스토리 작성**: `#.storybook/preview`에서 `preview`를 가져와 `preview.meta()`와
  `meta.story()`로 작성합니다.
- **title**: `components/` 아래의 디렉토리 경로와 컴포넌트 이름을 조합합니다. 예를 들어
  `Common/DataTable`과 같이 작성합니다.
- **훅을 사용하는 스토리**: `render: function Render() {}`처럼 대문자로 시작하는 이름의
  함수로 작성합니다. 화살표 함수로 작성하면 `react-hooks` 규칙에 위배됩니다.
- **Provider**: `.storybook/preview`에는 Provider를 추가하지 않습니다. TanStack Query, 라우터,
  토스트 등이 필요한 컴포넌트는 해당 스토리의 decorator로 감쌉니다.
- **예시 데이터**: `구성원 1`, `010-1234-0001`처럼 실제 개인 정보로 오인할 수 없는 가상의
  값을 사용합니다.

MDX 문서는 설명, 사용법, API, 예시 순서로 작성합니다. 각 예시에는 `<Canvas>`를 사용해 해당
스토리를 연결합니다. API는 마크다운 테이블로 작성할 수 있습니다.

작성 예시는 `src/components/common/data-table/DataTable.mdx`를 참고합니다.

## 환경변수

`VITE_API_URL`은 개발 서버 프록시가 API 요청을 전달할 백엔드 주소이며, 로컬 값은 `.env.local`에
둡니다. `VITE_` 변수는 브라우저 번들에 포함될 수 있으므로 공개 가능한 값에만 사용합니다.

## 에러 처리

렌더링 에러는 루트 route의 `errorElement`가 `ErrorPage`로, 없는 경로는 `RootLayout` 안의
`*` route가 `NotFoundPage`로 표시합니다. 뮤테이션 실패는 `onError`에서
`showToast(TOAST_CONTENT.xxx)`로 알립니다. 에러 코드는 `@ject/api-client`의 `hasErrorCode`로
판별하고, 코드별 처리는 각 훅과 화면에서 합니다.

토큰 재발급은 `@ject/api-client/auth`의 미들웨어가 처리하고, 재발급에 실패했을 때의 로그아웃과
로그인 화면 이동은 `src/apis/httpClient.ts`의 `onRefreshFailure`에서 처리합니다.

## 배포

- QA: Vercel. `dev`에 머지되면 `.github/workflows/qa-deploy-admin.yml`이 배포합니다.
- 운영: AWS S3, CloudFront. `pnpm build`가 만드는 `dist/`를 올립니다.

정적 호스팅이므로 서버 런타임이 없습니다. CloudFront에서 404를 `/index.html`로 되돌려야
새로고침과 딥링크가 동작합니다.
