# 커뮤니티 앱

Next.js + Supabase 로 만드는 게시판형 커뮤니티 웹앱입니다.
지금은 **4단계(신고와 관리자)** 까지 들어 있습니다.

## 들어 있는 것

| 화면 / 기능 | 주소 |
| --- | --- |
| 게시판 목록 (전체·카테고리 탭, 20개씩, 최신순·인기순) | `/`, `/?category=free&sort=popular&page=2` |
| 댓글·답글(1단계), 좋아요 | 글 상세 아래 |
| 글·댓글 신고 | 글·댓글 옆 "신고" |
| 관리자 신고 처리 (숨기기, 처리 완료, 문제 없음) | `/admin` (관리자만) |
| 글 상세 | `/posts/글번호` |
| 글쓰기 (사진 최대 5장, 한 장 5MB 이하) | `/posts/new` |
| 글 수정·삭제 (내 글만, 삭제는 관리자도 가능) | `/posts/글번호/edit` |
| 이메일 가입·로그인, 구글 로그인 | `/login` |
| 상단 헤더에 닉네임·프로필 사진, 로그아웃 | 모든 화면 |
| 닉네임·소개·프로필 사진 수정 | `/settings/profile` |
| 이메일 인증 / 구글 로그인 후 돌아오는 주소 | `/auth/confirm` |
| DB 스키마 + 보안 규칙(RLS) + 사진 저장소 | `supabase/migrations/` |

## 처음 실행하는 법

1. **Supabase 프로젝트 준비**
   - Supabase 대시보드에서 프로젝트를 하나 만듭니다.
   - SQL Editor 에서 `supabase/migrations/` 폴더의 SQL 파일 3개를 **이름 순서대로** 하나씩 붙여넣고 Run 합니다.
     (테이블 6개, 보안 규칙, `avatars`·`post-images` 저장소, 앱이 쓸 권한이 만들어집니다.)
   - 지금 연결된 프로젝트(`swimski4's Project`)에는 이미 3개 모두 적용돼 있습니다.
2. **환경 변수 넣기**
   ```bash
   cp .env.example .env.local
   ```
   `.env.local` 을 열고 Supabase 대시보드 > Project Settings > API Keys 의
   Project URL 과 publishable 키(`sb_publishable_...`)를 붙여넣습니다.
3. **실행**
   ```bash
   npm install
   npm run dev
   ```
   브라우저에서 http://localhost:3000 을 엽니다.

## Supabase 대시보드에서 할 설정

- **Authentication > URL Configuration**
  - Site URL: 개발 중엔 `http://localhost:3000`, 배포 후엔 배포 주소
  - Redirect URLs 에 `http://localhost:3000/auth/confirm` 추가 (배포 후엔 `https://배포주소/auth/confirm` 도)
- **구글 로그인** (쓸 때만): Authentication > Sign In / Providers 에서 Google 을 켜고,
  Google Cloud Console 에서 만든 OAuth 클라이언트 ID·비밀번호를 넣습니다.
- **첫 관리자 지정**: 내 계정으로 가입한 뒤 SQL Editor 에서 한 번 실행
  ```sql
  update public.profiles set role = 'admin'
    where id = (select id from auth.users where email = '내이메일@example.com');
  ```

## 폴더 안내

```
src/
  app/
    page.tsx            첫 화면 = 게시판 목록
    posts/              글 상세·쓰기·수정·삭제, 사진 올리기
    login/              로그인·가입 화면과 처리(Server Action)
    auth/confirm/       이메일 인증·구글 로그인 후 돌아오는 곳
    settings/profile/   프로필 수정 화면
  components/           헤더 사용자 메뉴, 프로필 사진
  lib/supabase/         Supabase 연결 (브라우저용, 서버용, 토큰 갱신용)
  lib/auth.ts           "지금 로그인한 사람" 을 읽는 함수
  lib/posts.ts          게시판 글·카테고리 읽기
  lib/comments.ts       댓글·좋아요 읽기
  proxy.ts              요청마다 로그인 토큰을 갱신 (예전 이름: middleware)
supabase/migrations/    DB 스키마 SQL
```

## 배포 (Vercel)

- main 브랜치에 코드가 올라가면 Vercel이 자동으로 다시 배포합니다.
- Vercel 환경 변수에는 Supabase 연동으로 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 가 들어가 있습니다.
- 배포 주소가 정해지면 Supabase > Authentication > URL Configuration 의 Site URL 과 Redirect URLs(`/auth/confirm`)에 넣어야 인증 메일 링크가 제대로 돌아옵니다.

## 다음 단계

5단계 Vercel 배포
