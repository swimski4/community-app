"use client";

import { useActionState, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/avatar";
import type { Profile } from "@/lib/types";
import { updateProfile, type ProfileFormState } from "./actions";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB (버킷 설정과 같게)
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [preview, setPreview] = useState<string | null>(profile.avatar_url);

  const [state, formAction, pending] = useActionState<ProfileFormState, FormData>(
    async (prev, formData) => {
      const file = formData.get("avatar");
      formData.delete("avatar"); // 파일은 서버로 보내지 않고 브라우저에서 바로 Storage 에 올립니다.
      formData.set("avatar_url", profile.avatar_url ?? "");

      if (file instanceof File && file.size > 0) {
        if (!ALLOWED_TYPES.includes(file.type)) {
          return { error: "사진은 jpg, png, webp 만 올릴 수 있어요." };
        }
        if (file.size > MAX_AVATAR_BYTES) {
          return { error: "사진은 2MB 이하로 올려 주세요." };
        }
        const supabase = createClient();
        // 경로 규칙: avatars/{내 user_id}/avatar  (같은 이름으로 덮어써서 파일이 쌓이지 않게)
        const path = `${profile.id}/avatar`;
        const { error } = await supabase.storage
          .from("avatars")
          .upload(path, file, { upsert: true, contentType: file.type });
        if (error) return { error: "사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요." };

        const { data } = supabase.storage.from("avatars").getPublicUrl(path);
        // 같은 주소라 브라우저가 옛 사진을 보여 주지 않도록 버전 표시를 붙입니다.
        formData.set("avatar_url", `${data.publicUrl}?v=${Date.now()}`);
      }

      return updateProfile(prev, formData);
    },
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="flex items-center gap-4">
        <Avatar url={preview} nickname={profile.nickname} size={64} />
        <label className="text-sm">
          <span className="block font-medium">프로필 사진</span>
          <span className="block text-xs text-zinc-500">jpg, png, webp · 2MB 이하</span>
          <input
            type="file"
            name="avatar"
            accept={ALLOWED_TYPES.join(",")}
            className="mt-1 text-xs"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPreview(URL.createObjectURL(f));
            }}
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span>닉네임 (2~20자)</span>
        <input
          name="nickname"
          defaultValue={profile.nickname}
          required
          minLength={2}
          maxLength={20}
          className={inputClass}
        />
      </label>

      <label className="block space-y-1 text-sm">
        <span>소개 (200자까지)</span>
        <textarea
          name="bio"
          defaultValue={profile.bio ?? ""}
          maxLength={200}
          rows={3}
          className={inputClass}
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
      >
        {pending ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
