"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/supabase/env";

export type ProfileFormState = { error?: string; message?: string };

export async function updateProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { error: "로그인이 풀렸어요. 다시 로그인해 주세요." };

  const nickname = String(formData.get("nickname") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const avatarUrl = String(formData.get("avatar_url") ?? "").trim();

  if (nickname.length < 2 || nickname.length > 20) {
    return { error: "닉네임은 2~20자로 해 주세요." };
  }
  if (bio.length > 200) return { error: "소개는 200자까지 쓸 수 있어요." };

  // 프로필 사진 주소는 내 avatars 폴더의 파일만 허용
  const avatarPrefix = `${SUPABASE_URL}/storage/v1/object/public/avatars/${userId}/`;
  if (avatarUrl && !avatarUrl.startsWith(avatarPrefix)) {
    return { error: "프로필 사진 주소가 올바르지 않아요." };
  }

  // RLS 가 '본인 프로필만 수정'을 지켜 줍니다.
  const { error } = await supabase
    .from("profiles")
    .update({ nickname, bio: bio || null, avatar_url: avatarUrl || null })
    .eq("id", userId);

  if (error) {
    if (error.code === "23505") {
      return { error: "이미 쓰고 있는 닉네임이에요. 다른 닉네임을 골라 주세요." };
    }
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  revalidatePath("/", "layout");
  return { message: "저장했어요." };
}
