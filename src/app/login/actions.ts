"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/auth";
import { toKoreanAuthError } from "@/lib/auth-errors";
import { getSiteUrl } from "@/lib/site-url";

export type AuthFormState = {
  error?: string;
  message?: string;
};

function read(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = read(formData, "email");
  const password = (formData.get("password") as string | null) ?? "";
  const next = safeNextPath(read(formData, "next"));

  if (!email || !password) return { error: "이메일과 비밀번호를 입력해 주세요." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: toKoreanAuthError(error) };

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = read(formData, "email");
  const password = (formData.get("password") as string | null) ?? "";
  const nickname = read(formData, "nickname");
  const next = safeNextPath(read(formData, "next"));

  if (!email || !password) return { error: "이메일과 비밀번호를 입력해 주세요." };
  if (password.length < 8) return { error: "비밀번호는 8자 이상으로 해 주세요." };
  if (nickname.length < 2 || nickname.length > 20) {
    return { error: "닉네임은 2~20자로 해 주세요." };
  }

  const supabase = await createClient();

  // 닉네임 중복 미리 확인 (profiles 는 누구나 읽을 수 있음)
  const { data: taken } = await supabase
    .from("profiles")
    .select("id")
    .eq("nickname", nickname)
    .maybeSingle();
  if (taken) return { error: "이미 쓰고 있는 닉네임이에요. 다른 닉네임을 골라 주세요." };

  const siteUrl = await getSiteUrl();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // DB 트리거가 이 닉네임으로 프로필을 만듭니다.
      data: { nickname },
      emailRedirectTo: `${siteUrl}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: toKoreanAuthError(error) };

  // 이메일 인증을 켜 둔 경우: 세션이 없고, 메일을 확인해야 함
  if (!data.session) {
    return {
      message: `${email} 로 인증 메일을 보냈어요. 메일의 링크를 누르면 가입이 끝나요.`,
    };
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNextPath(read(formData, "next"));
  const supabase = await createClient();
  const siteUrl = await getSiteUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });
  if (error || !data.url) redirect("/auth/error?reason=google");
  redirect(data.url);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
