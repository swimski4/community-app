// 로그인한 사용자와 프로필을 읽는 함수 모음 (서버 전용)
import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

/** 로그인한 사용자 id. 로그인 안 했으면 null */
export async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}

/** 로그인한 사용자의 프로필. 로그인 안 했으면 null */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nickname, avatar_url, bio, role, created_at")
    .eq("id", userId)
    .maybeSingle<Profile>();
  return profile;
}

/** 로그인이 꼭 필요한 페이지에서 사용. 안 했으면 로그인 화면으로 보냅니다. */
export async function requireProfile(nextPath: string): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return profile;
}

/** 로그인 후 돌아갈 주소가 우리 사이트 안쪽인지 확인 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}
