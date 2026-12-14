@AGENTS.md

# 이 저장소에서 일할 때 규칙

- 사용자는 코딩 초보. 바꾼 파일과 직접 확인할 방법을 매번 짧게, 쉬운 한국어로 알려 준다.
- 스택: Next.js 16 App Router (Cache Components 켜짐) + TypeScript + Tailwind, Supabase(Auth, Postgres, Storage).
- 로그인 정보(쿠키)를 읽는 컴포넌트는 반드시 `<Suspense>` 안에 둔다. 밖에 두면 빌드가 실패한다.
- 미들웨어 파일 이름은 `src/proxy.ts` (Next 16 에서 middleware → proxy 로 바뀜).
- DB 스키마는 `supabase/migrations/` 에 있다. 스키마를 바꿔야 하면 코드를 고치기 전에 새 마이그레이션 SQL을 먼저 보여 주고 확인을 받는다.
- 권한 검사는 RLS 에 맡긴다. service_role / secret 키는 절대 쓰지 않는다.
- 데이터 읽기는 서버 컴포넌트, 쓰기는 Server Action.
- 좋아요 수·댓글 수는 DB 트리거가 갱신하니 직접 update 하지 않는다.
- 이미지: 글 사진은 `post-images/{user_id}/...`, 프로필 사진은 `avatars/{user_id}/avatar`.
- 한 번에 한 단계 기능만 만들고, 끝나면 `npm run lint` 와 `npm run build` 로 확인한다.
- Supabase 주소·공개 키는 `src/lib/supabase/env.ts` 에 고정. Vercel 연동이 넣는 `NEXT_PUBLIC_SUPABASE_*` 는 다른 빈 프로젝트를 가리키니 쓰지 않는다.
- Supabase 조회에서 profiles 등 다른 테이블을 붙일 때는 `profiles!posts_author_id_fkey(...)` 처럼 FK 이름을 꼭 적는다. 안 적으면 PGRST201(관계 모호) 오류로 페이지가 죽는다.
