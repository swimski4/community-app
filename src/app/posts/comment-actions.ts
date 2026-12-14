"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CommentFormState = { error?: string; ok?: number };

async function getUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims?.sub ?? null };
}

export async function addComment(_prev: CommentFormState, formData: FormData): Promise<CommentFormState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "댓글을 쓰려면 로그인해 주세요." };

  const postId = Number(formData.get("post_id"));
  const rawParent = formData.get("parent_id");
  let parentId = rawParent ? Number(rawParent) : null;
  const content = String(formData.get("content") ?? "").trim();

  if (!content) return { error: "댓글 내용을 입력해 주세요." };
  if (content.length > 1000) return { error: "댓글은 1,000자까지 쓸 수 있어요." };

  // 대댓글은 1단계까지만: 답글에 답글을 달면 맨 위 댓글 밑으로 붙입니다.
  if (parentId) {
    const { data: parent } = await supabase
      .from("comments")
      .select("id, post_id, parent_id")
      .eq("id", parentId)
      .maybeSingle<{ id: number; post_id: number; parent_id: number | null }>();
    if (!parent || parent.post_id !== postId) return { error: "답글을 달 댓글을 찾지 못했어요." };
    parentId = parent.parent_id ?? parent.id;
  }

  // RLS: 로그인한 본인 이름으로만 댓글 작성 가능. 댓글 수는 DB 트리거가 올려 줍니다.
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, parent_id: parentId, author_id: userId, content });
  if (error) return { error: "댓글을 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };

  revalidatePath(`/posts/${postId}`);
  revalidatePath("/");
  return { ok: Date.now() }; // 폼을 비우는 신호
}

export async function deleteComment(formData: FormData) {
  const { supabase, userId } = await getUserId();
  if (!userId) return;
  const commentId = Number(formData.get("comment_id"));
  const postId = Number(formData.get("post_id"));

  // RLS: 본인 댓글 또는 관리자만 삭제. 답글도 함께 지워집니다.
  await supabase.from("comments").delete().eq("id", commentId);

  revalidatePath(`/posts/${postId}`);
  revalidatePath("/");
}

export async function toggleLike(postId: number, like: boolean): Promise<{ error?: string }> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "좋아요를 누르려면 로그인해 주세요." };

  // 좋아요 수는 DB 트리거가 자동으로 올리고 내립니다.
  const { error } = like
    ? await supabase.from("post_likes").insert({ post_id: postId, user_id: userId })
    : await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId);
  // 23505 = 이미 눌러 둔 좋아요 (두 번 눌러도 괜찮음)
  if (error && error.code !== "23505") return { error: "좋아요를 저장하지 못했어요." };

  revalidatePath(`/posts/${postId}`);
  revalidatePath("/");
  return {};
}
