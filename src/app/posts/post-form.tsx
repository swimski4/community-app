"use client";

import { useActionState, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  MAX_POST_IMAGES,
  MAX_POST_IMAGE_BYTES,
  POST_IMAGE_BUCKET,
  POST_IMAGE_TYPES,
  postImageUrl,
} from "@/lib/storage";
import type { Category } from "@/lib/types";
import type { PostFormState } from "./actions";

type ImageItem =
  | { kind: "existing"; path: string; preview: string }
  | { kind: "new"; file: File; preview: string };

type Props = {
  userId: string;
  categories: Category[];
  action: (prev: PostFormState, formData: FormData) => Promise<PostFormState>;
  submitLabel: string;
  initial?: {
    postId: number;
    categoryId: number;
    title: string;
    content: string;
    imagePaths: string[];
  };
  defaultCategoryId?: number;
};

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700";

export function PostForm({ userId, categories, action, submitLabel, initial, defaultCategoryId }: Props) {
  const [images, setImages] = useState<ImageItem[]>(
    () =>
      initial?.imagePaths.map((path) => ({ kind: "existing", path, preview: postImageUrl(path) })) ?? [],
  );
  const [pickError, setPickError] = useState<string | null>(null);

  // 미리보기용 임시 주소 정리
  useEffect(() => {
    return () => {
      images.forEach((img) => img.kind === "new" && URL.revokeObjectURL(img.preview));
    };
    // 화면을 떠날 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [state, formAction, pending] = useActionState<PostFormState, FormData>(
    async (prev, formData) => {
      const supabase = createClient();
      const uploaded: string[] = [];
      const paths: string[] = [];

      // 새 사진은 브라우저에서 바로 Storage 에 올립니다. 경로: post-images/{내 id}/{랜덤}.{확장자}
      for (const img of images) {
        if (img.kind === "existing") {
          paths.push(img.path);
          continue;
        }
        const ext = img.file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from(POST_IMAGE_BUCKET)
          .upload(path, img.file, { contentType: img.file.type });
        if (error) {
          if (uploaded.length) await supabase.storage.from(POST_IMAGE_BUCKET).remove(uploaded);
          return { error: "사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요." };
        }
        uploaded.push(path);
        paths.push(path);
      }

      formData.delete("images");
      formData.set("image_paths", JSON.stringify(paths));
      const result = await action(prev, formData);

      // 저장이 실패하면 방금 올린 사진은 지워서 쓰레기 파일이 남지 않게
      if (result?.error && uploaded.length) {
        await supabase.storage.from(POST_IMAGE_BUCKET).remove(uploaded);
      }
      return result;
    },
    {},
  );

  function addFiles(files: FileList | null) {
    if (!files) return;
    setPickError(null);
    const next = [...images];
    for (const file of Array.from(files)) {
      if (next.length >= MAX_POST_IMAGES) {
        setPickError(`사진은 ${MAX_POST_IMAGES}장까지 올릴 수 있어요.`);
        break;
      }
      if (!POST_IMAGE_TYPES.includes(file.type)) {
        setPickError("사진은 jpg, png, webp, gif 만 올릴 수 있어요.");
        continue;
      }
      if (file.size > MAX_POST_IMAGE_BYTES) {
        setPickError("사진 한 장은 5MB 이하로 올려 주세요.");
        continue;
      }
      next.push({ kind: "new", file, preview: URL.createObjectURL(file) });
    }
    setImages(next);
  }

  function removeImage(index: number) {
    setImages((prev) => {
      const target = prev[index];
      if (target?.kind === "new") URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="post_id" value={initial.postId} />}

      <label className="block space-y-1 text-sm">
        <span>게시판</span>
        <select
          name="category_id"
          defaultValue={initial?.categoryId ?? defaultCategoryId ?? categories[0]?.id}
          className={inputClass}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-sm">
        <span>제목</span>
        <input name="title" required maxLength={100} defaultValue={initial?.title} className={inputClass} />
      </label>

      <label className="block space-y-1 text-sm">
        <span>내용</span>
        <textarea
          name="content"
          required
          maxLength={10000}
          rows={12}
          defaultValue={initial?.content}
          className={inputClass}
        />
      </label>

      <div className="space-y-2 text-sm">
        <span className="block">
          사진 ({images.length}/{MAX_POST_IMAGES}) <span className="text-xs text-zinc-500">한 장에 5MB 이하</span>
        </span>
        {images.length > 0 && (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {images.map((img, i) => (
              <li key={img.preview} className="relative aspect-square overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.preview} alt={`첨부 사진 ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 text-xs text-white"
                  aria-label={`사진 ${i + 1} 빼기`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        {images.length < MAX_POST_IMAGES && (
          <input
            type="file"
            name="images"
            multiple
            accept={POST_IMAGE_TYPES.join(",")}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = ""; // 같은 파일을 다시 고를 수 있게
            }}
            className="text-xs"
          />
        )}
        {pickError && <p className="text-xs text-red-600">{pickError}</p>}
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
      >
        {pending ? "저장 중…" : submitLabel}
      </button>
    </form>
  );
}
