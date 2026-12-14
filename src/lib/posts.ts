// 게시판 데이터 읽기 (서버 전용). 누가 무엇을 볼 수 있는지는 RLS 가 정합니다.
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Category, PostDetail, PostListItem } from "@/lib/types";

export const POSTS_PER_PAGE = 20;

const LIST_COLUMNS =
  "id, title, like_count, comment_count, image_paths, created_at, author:profiles!posts_author_id_fkey(id, nickname, avatar_url), category:categories!posts_category_id_fkey(id, slug, name)";

export async function listCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, slug, name, sort_order")
    .order("sort_order");
  return (data ?? []) as Category[];
}

export async function listPosts(opts: {
  categoryId?: number;
  page: number;
  sort?: "latest" | "popular";
}): Promise<{ posts: PostListItem[]; total: number }> {
  const supabase = await createClient();
  const from = (opts.page - 1) * POSTS_PER_PAGE;

  let query = supabase
    .from("posts")
    .select(LIST_COLUMNS, { count: "exact" })
    .eq("is_hidden", false) // 숨긴 글은 목록에서 빼기 (작성자·관리자에게도)
    .range(from, from + POSTS_PER_PAGE - 1);
  // 인기순: 좋아요 많은 순, 같으면 최신순
  if (opts.sort === "popular") query = query.order("like_count", { ascending: false });
  query = query.order("created_at", { ascending: false });
  if (opts.categoryId) query = query.eq("category_id", opts.categoryId);

  const { data, count, error } = await query;
  if (error) throw new Error(`글 목록을 불러오지 못했어요: ${error.message}`);
  return { posts: (data ?? []) as unknown as PostListItem[], total: count ?? 0 };
}

export async function getPost(id: number): Promise<PostDetail | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select(`${LIST_COLUMNS}, author_id, category_id, content, is_hidden, updated_at`)
    .eq("id", id)
    .maybeSingle();
  return (data as unknown as PostDetail) ?? null;
}
