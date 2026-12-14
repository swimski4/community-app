// 댓글·좋아요 읽기 (서버 전용)
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { CommentItem } from "@/lib/types";

export async function listComments(postId: number): Promise<CommentItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("comments")
    .select("id, post_id, parent_id, author_id, content, is_hidden, created_at, author:profiles!comments_author_id_fkey(id, nickname, avatar_url)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`댓글을 불러오지 못했어요: ${error.message}`);
  return (data ?? []) as unknown as CommentItem[];
}

/** 이 사람이 이 글에 좋아요를 눌렀는지 */
export async function hasLiked(postId: number, userId: string | null): Promise<boolean> {
  if (!userId) return false;
  const supabase = await createClient();
  const { data } = await supabase
    .from("post_likes")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();
  return !!data;
}
