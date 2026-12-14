import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { PostListItem } from "@/lib/types";

export function PostList({ posts }: { posts: PostListItem[] }) {
  if (posts.length === 0) {
    return <p className="py-16 text-center text-sm text-zinc-500">아직 글이 없어요. 첫 글을 써 보세요!</p>;
  }
  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {posts.map((post) => (
        <li key={post.id}>
          <Link href={`/posts/${post.id}`} className="block py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900">
            <div className="flex items-center gap-2">
              {post.category && (
                <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {post.category.name}
                </span>
              )}
              <span className="truncate font-medium">{post.title}</span>
              {post.image_paths.length > 0 && (
                <span className="shrink-0 text-xs text-zinc-400" aria-label="사진 있음">
                  📷
                </span>
              )}
              {post.comment_count > 0 && (
                <span className="shrink-0 text-xs font-semibold text-blue-600">[{post.comment_count}]</span>
              )}
            </div>
            <div className="mt-1 flex gap-2 text-xs text-zinc-500">
              <span>{post.author?.nickname ?? "알 수 없음"}</span>
              <span>·</span>
              <span>{formatDate(post.created_at)}</span>
              <span>·</span>
              <span>좋아요 {post.like_count}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
