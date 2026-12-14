"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MAX_POST_IMAGES, POST_IMAGE_BUCKET } from "@/lib/storage";

export type PostFormState = { error?: string };

type Supabase = Awaited<ReturnType<typeof createClient>>;

async function currentUser(supabase: Supabase) {
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle<{ role: string }>();
  return { id: userId, isAdmin: profile?.role === "admin" };
}

/** 폼 값 꺼내서 검사. 문제가 있으면 error 문자열을 돌려줌 */
async function readPostForm(supabase: Supabase, formData: FormData, user: { id: string; isAdmin: boolean }) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const categoryId = Number(formData.get("category_id"));

  let imagePaths: string[] = [];
  try {
    const parsed = JSON.parse(String(formData.get("image_paths") ?? "[]"));
    if (Array.isArray(parsed)) imagePaths = parsed.filter((p): p is string => typeof p === "string");
  } catch {
    return { error: "사진 정보가 올바르지 않아요." } as const;
  }

  if (!title) return { error: "제목을 입력해 주세요." } as const;
  if (title.length > 100) return { error: "제목은 100자까지 쓸 수 있어요." } as const;
  if (!content) return { error: "내용을 입력해 주세요." } as const;
  if (content.length > 10000) return { error: "내용은 10,000자까지 쓸 수 있어요." } as const;
  if (imagePaths.length > MAX_POST_IMAGES) {
    return { error: `사진은 ${MAX_POST_IMAGES}장까지 올릴 수 있어요.` } as const;
  }
  // 사진은 내 폴더(post-images/{내 id}/...)에 있는 것만 허용
  if (imagePaths.some((p) => !p.startsWith(`${user.id}/`) || p.includes(".."))) {
    return { error: "사진 정보가 올바르지 않아요." } as const;
  }

  const { data: category } = await supabase
    .from("categories")
    .select("id, slug")
    .eq("id", categoryId)
    .maybeSingle<{ id: number; slug: string }>();
  if (!category) return { error: "게시판을 골라 주세요." } as const;
  if (category.slug === "notice" && !user.isAdmin) {
    return { error: "공지사항은 관리자만 쓸 수 있어요." } as const;
  }

  return { values: { title, content, category_id: category.id, image_paths: imagePaths } } as const;
}

export async function createPost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const supabase = await createClient();
  const user = await currentUser(supabase);
  if (!user) return { error: "로그인이 풀렸어요. 다시 로그인해 주세요." };

  const form = await readPostForm(supabase, formData, user);
  if ("error" in form) return { error: form.error };

  const { data, error } = await supabase
    .from("posts")
    .insert({ ...form.values, author_id: user.id })
    .select("id")
    .single<{ id: number }>();
  if (error || !data) return { error: "글을 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };

  revalidatePath("/");
  redirect(`/posts/${data.id}`);
}

export async function updatePost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const postId = Number(formData.get("post_id"));
  const supabase = await createClient();
  const user = await currentUser(supabase);
  if (!user) return { error: "로그인이 풀렸어요. 다시 로그인해 주세요." };

  const { data: old } = await supabase
    .from("posts")
    .select("author_id, image_paths")
    .eq("id", postId)
    .maybeSingle<{ author_id: string; image_paths: string[] }>();
  if (!old || old.author_id !== user.id) return { error: "내가 쓴 글만 고칠 수 있어요." };

  const form = await readPostForm(supabase, formData, user);
  if ("error" in form) return { error: form.error };

  // RLS 가 '본인 글만 수정'을 한 번 더 지켜 줍니다.
  const { error } = await supabase.from("posts").update(form.values).eq("id", postId);
  if (error) return { error: "글을 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };

  // 글에서 뺀 사진은 저장소에서도 지우기
  const removed = old.image_paths.filter((p) => !form.values.image_paths.includes(p));
  if (removed.length) await supabase.storage.from(POST_IMAGE_BUCKET).remove(removed);

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect(`/posts/${postId}`);
}

export async function deletePost(formData: FormData) {
  const postId = Number(formData.get("post_id"));
  const supabase = await createClient();
  const user = await currentUser(supabase);
  if (!user) redirect("/login");

  const { data: post } = await supabase
    .from("posts")
    .select("author_id, image_paths")
    .eq("id", postId)
    .maybeSingle<{ author_id: string; image_paths: string[] }>();
  if (!post) redirect("/");

  // RLS: 본인 글 또는 관리자만 삭제 가능
  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) redirect(`/posts/${postId}`);

  // 사진 정리 (본인 폴더만 지울 수 있어서 관리자가 지운 글의 사진은 남을 수 있음)
  if (post.author_id === user.id && post.image_paths.length) {
    await supabase.storage.from(POST_IMAGE_BUCKET).remove(post.image_paths);
  }

  revalidatePath("/");
  redirect("/");
}
