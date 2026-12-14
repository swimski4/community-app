-- Supabase Security Advisor 경고 정리
-- 1) 트리거 전용 함수는 API(/rest/v1/rpc)로 직접 부를 수 없게 막기 (트리거는 계속 동작)
revoke execute on function public.handle_new_user()    from public, anon, authenticated;
revoke execute on function public.update_post_counts() from public, anon, authenticated;
revoke execute on function public.touch_updated_at()   from public, anon, authenticated;

-- 2) 관리자 숨김 함수는 로그인한 사용자만 부를 수 있게 (함수 안에서 관리자인지 다시 확인함)
revoke execute on function public.set_hidden(text, bigint, boolean) from public, anon;
grant  execute on function public.set_hidden(text, bigint, boolean) to authenticated;

-- 3) search_path 고정
alter function public.touch_updated_at() set search_path = '';

-- 참고: is_admin() 은 RLS 정책 안에서 쓰이므로 anon/authenticated 실행 권한을 그대로 둡니다.
--       (자기 자신이 관리자인지 여부만 알려 주는 함수라 노출돼도 문제 없음)
