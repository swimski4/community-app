-- 새 Supabase 프로젝트는 public 테이블을 앱(Data API)에 자동으로 열어 주지 않습니다.
-- 그래서 앱이 쓰는 권한만 하나씩 열어 줍니다. 누가 어떤 줄을 볼 수 있는지는 RLS 정책이 계속 정합니다.
-- 좋아요 수·댓글 수·숨김 여부·역할(role) 같은 칸은 일부러 빼서 사용자가 직접 못 바꾸게 합니다.

-- 읽기: 로그인 안 한 사람(anon)도 가능
grant select on public.profiles, public.categories, public.posts,
                public.comments, public.post_likes
  to anon, authenticated;

-- profiles: 본인 닉네임·사진·소개만 수정
grant update (nickname, avatar_url, bio) on public.profiles to authenticated;

-- posts: 글쓰기·수정·삭제 (수정 가능한 칸만)
grant insert (author_id, category_id, title, content, image_paths) on public.posts to authenticated;
grant update (title, content, category_id, image_paths)             on public.posts to authenticated;
grant delete on public.posts to authenticated;

-- comments: 댓글 쓰기·삭제
grant insert (post_id, author_id, parent_id, content) on public.comments to authenticated;
grant delete on public.comments to authenticated;

-- post_likes: 좋아요 누르기·취소
grant insert (post_id, user_id) on public.post_likes to authenticated;
grant delete on public.post_likes to authenticated;

-- reports: 신고하기, 내 신고 보기, 관리자는 처리 상태 변경
grant select on public.reports to authenticated;
grant insert (reporter_id, post_id, comment_id, reason) on public.reports to authenticated;
grant update (status) on public.reports to authenticated;
