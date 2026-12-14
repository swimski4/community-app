-- 커뮤니티 앱 MVP 스키마 + RLS (Supabase SQL Editor에 통째로 붙여넣어 실행)
-- 테이블: profiles, categories, posts, comments, post_likes, reports
-- 작성일: 2026-12-14 (초안)

-- 1. 프로필 ---------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nickname    text unique not null check (char_length(nickname) between 2 and 20),
  avatar_url  text,
  bio         text check (char_length(bio) <= 200),
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

-- 가입하면 프로필 자동 생성 (닉네임 기본값: user_ + id 앞 8자리)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nickname, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nickname', 'user_' || left(new.id::text, 8)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 관리자 여부 확인용 함수 (RLS 안에서 사용)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- 2. 카테고리 -------------------------------------------------------------
create table public.categories (
  id         serial primary key,
  slug       text unique not null,
  name       text not null,
  sort_order int not null default 0
);
insert into public.categories (slug, name, sort_order) values
  ('free', '자유게시판', 1), ('qna', '질문답변', 2), ('notice', '공지사항', 0);

-- 3. 게시글 ---------------------------------------------------------------
create table public.posts (
  id            bigint generated always as identity primary key,
  author_id     uuid not null references public.profiles(id) on delete cascade,
  category_id   int  not null references public.categories(id),
  title         text not null check (char_length(title) between 1 and 100),
  content       text not null check (char_length(content) <= 10000),
  image_paths   text[] not null default '{}' check (cardinality(image_paths) <= 5),
  like_count    int not null default 0,
  comment_count int not null default 0,
  is_hidden     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index posts_category_created_idx on public.posts (category_id, created_at desc);
create index posts_author_idx on public.posts (author_id);

-- 4. 댓글 (대댓글 1단계: parent_id) ---------------------------------------
create table public.comments (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references public.posts(id) on delete cascade,
  author_id  uuid   not null references public.profiles(id) on delete cascade,
  parent_id  bigint references public.comments(id) on delete cascade,
  content    text not null check (char_length(content) between 1 and 1000),
  is_hidden  boolean not null default false,
  created_at timestamptz not null default now()
);
create index comments_post_idx on public.comments (post_id, created_at);

-- 5. 좋아요 ---------------------------------------------------------------
create table public.post_likes (
  post_id    bigint not null references public.posts(id) on delete cascade,
  user_id    uuid   not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 6. 신고 -----------------------------------------------------------------
create table public.reports (
  id          bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  post_id     bigint references public.posts(id) on delete cascade,
  comment_id  bigint references public.comments(id) on delete cascade,
  reason      text not null check (char_length(reason) between 1 and 500),
  status      text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at  timestamptz not null default now(),
  check ((post_id is not null) <> (comment_id is not null))  -- 글 또는 댓글 중 하나만
);

-- 7. 카운트 자동 갱신 트리거 ---------------------------------------------
create or replace function public.update_post_counts()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'post_likes' then
    update public.posts set like_count = like_count + case when tg_op = 'INSERT' then 1 else -1 end
    where id = coalesce(new.post_id, old.post_id);
  else
    update public.posts set comment_count = comment_count + case when tg_op = 'INSERT' then 1 else -1 end
    where id = coalesce(new.post_id, old.post_id);
  end if;
  return null;
end; $$;

create trigger likes_count after insert or delete on public.post_likes
  for each row execute function public.update_post_counts();
create trigger comments_count after insert or delete on public.comments
  for each row execute function public.update_post_counts();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger posts_updated_at before update on public.posts
  for each row execute function public.touch_updated_at();

-- 8. RLS ------------------------------------------------------------------
alter table public.profiles   enable row level security;
alter table public.categories enable row level security;
alter table public.posts      enable row level security;
alter table public.comments   enable row level security;
alter table public.post_likes enable row level security;
alter table public.reports    enable row level security;

-- profiles: 누구나 읽기, 본인만 수정 (role은 수정 불가)
create policy "profiles_read"   on public.profiles for select using (true);
create policy "profiles_update" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke update on public.profiles from authenticated;
grant  update (nickname, avatar_url, bio) on public.profiles to authenticated;

-- categories: 누구나 읽기 (쓰기는 SQL Editor에서만)
create policy "categories_read" on public.categories for select using (true);

-- posts: 숨김 글은 작성자·관리자만 보임, 본인 글만 작성/수정/삭제 (관리자는 삭제 가능)
create policy "posts_read" on public.posts for select
  using (not is_hidden or author_id = (select auth.uid()) or (select public.is_admin()));
create policy "posts_insert" on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "posts_update" on public.posts for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "posts_delete" on public.posts for delete to authenticated
  using (author_id = (select auth.uid()) or (select public.is_admin()));
-- 좋아요 수·댓글 수·숨김 여부는 사용자가 직접 못 바꾸게
revoke update on public.posts from authenticated;
grant  update (title, content, category_id, image_paths) on public.posts to authenticated;

-- comments
create policy "comments_read" on public.comments for select
  using (not is_hidden or author_id = (select auth.uid()) or (select public.is_admin()));
create policy "comments_insert" on public.comments for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "comments_delete" on public.comments for delete to authenticated
  using (author_id = (select auth.uid()) or (select public.is_admin()));

-- post_likes: 누구나 읽기, 본인 좋아요만 추가/취소
create policy "likes_read"   on public.post_likes for select using (true);
create policy "likes_insert" on public.post_likes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "likes_delete" on public.post_likes for delete to authenticated
  using (user_id = (select auth.uid()));

-- reports: 로그인 사용자 신고 가능, 본인 신고와 관리자만 조회, 관리자만 처리
create policy "reports_insert" on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "reports_read" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.is_admin()));
create policy "reports_update" on public.reports for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 관리자용: 글/댓글 숨김 처리 (is_hidden은 이 함수로만 변경)
create or replace function public.set_hidden(target text, target_id bigint, hidden boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if target = 'post' then
    update public.posts set is_hidden = hidden where id = target_id;
  elsif target = 'comment' then
    update public.comments set is_hidden = hidden where id = target_id;
  end if;
end; $$;

-- 9. 이미지 저장소 (Storage) ---------------------------------------------
-- 경로 규칙: post-images/{user_id}/{파일명}
insert into storage.buckets (id, name, public) values ('post-images', 'post-images', true)
  on conflict (id) do nothing;

create policy "post_images_read" on storage.objects for select
  using (bucket_id = 'post-images');
create policy "post_images_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "post_images_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 10. 프로필 이미지 (Storage), 경로 규칙: avatars/{user_id}/{파일명}
-- 업로드 후 공개 URL을 profiles.avatar_url에 저장
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do nothing;

create policy "avatars_read" on storage.objects for select
  using (bucket_id = 'avatars');
create policy "avatars_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars_update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 첫 관리자 지정: 가입 후 아래 줄의 이메일을 바꿔 한 번 실행
-- update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'me@example.com');
