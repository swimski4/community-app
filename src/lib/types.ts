// profiles 테이블 한 줄의 모양 (supabase/migrations 의 스키마와 맞춰 둡니다)
export type Profile = {
  id: string;
  nickname: string;
  avatar_url: string | null;
  bio: string | null;
  role: "user" | "admin";
  created_at: string;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  sort_order: number;
};

type AuthorInfo = { id: string; nickname: string; avatar_url: string | null };

// 글 목록 한 줄
export type PostListItem = {
  id: number;
  title: string;
  like_count: number;
  comment_count: number;
  image_paths: string[];
  created_at: string;
  author: AuthorInfo | null;
  category: Pick<Category, "id" | "slug" | "name"> | null;
};

// 글 상세
export type PostDetail = PostListItem & {
  author_id: string;
  category_id: number;
  content: string;
  is_hidden: boolean;
  updated_at: string;
};

// 댓글 한 개
export type CommentItem = {
  id: number;
  post_id: number;
  parent_id: number | null;
  author_id: string;
  content: string;
  is_hidden: boolean;
  created_at: string;
  author: AuthorInfo | null;
};

// 관리자 화면의 신고 한 건
export type ReportItem = {
  id: number;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
  reporter: { nickname: string } | null;
  post: { id: number; title: string; is_hidden: boolean; author: { nickname: string } | null } | null;
  comment: {
    id: number;
    post_id: number;
    content: string;
    is_hidden: boolean;
    author: { nickname: string } | null;
  } | null;
};
