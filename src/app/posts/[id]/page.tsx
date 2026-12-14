import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { getPost } from "@/lib/posts";
import { hasLiked } from "@/lib/comments";
import { formatDateTime } from "@/lib/format";
import { postImageUrl } from "@/lib/storage";
import { Avatar } from "@/components/avatar";
import { DeleteButton } from "../delete-button";
import { LikeButton } from "../like-button";
import { Comments } from "../comments";
import { ReportButton } from "@/components/report-button";

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-400">불러오는 중…</p>}>
      <PostView params={params} />
    </Suspense>
  );
}

async function PostView({ params }: { params: PageProps<"/posts/[id]">["params"] }) {
  const { id } = await params;
  const [post, me] = await Promise.all([getPost(Number(id)), getCurrentProfile()]);
  if (!post) notFound();
  const liked = await hasLiked(post.id, me?.id ?? null);

  const isAuthor = me?.id === post.author_id;
  const canDelete = isAuthor || me?.role === "admin";

  return (
    <article className="space-y-6">
      <header className="space-y-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        {post.category && (
          <Link href={`/?category=${post.category.slug}`} className="text-sm text-zinc-500 hover:underline">
            {post.category.name}
          </Link>
        )}
        <h1 className="text-2xl font-bold break-words">{post.title}</h1>
        {post.is_hidden && (
          <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            관리자가 숨긴 글이에요. 작성자와 관리자에게만 보여요.
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Avatar url={post.author?.avatar_url ?? null} nickname={post.author?.nickname ?? "?"} size={28} />
            <span className="font-medium">{post.author?.nickname ?? "알 수 없음"}</span>
            <span className="text-zinc-500">{formatDateTime(post.created_at)}</span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthor && (
              <Link href={`/posts/${post.id}/edit`} className="text-sm hover:underline">
                수정
              </Link>
            )}
            {canDelete && <DeleteButton postId={post.id} />}
            {me && !isAuthor && <ReportButton target="post" targetId={post.id} />}
          </div>
        </div>
      </header>

      <div className="whitespace-pre-wrap break-words leading-7">{post.content}</div>

      {post.image_paths.length > 0 && (
        <div className="space-y-3">
          {post.image_paths.map((path, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={path} src={postImageUrl(path)} alt={`첨부 사진 ${i + 1}`} className="max-h-[600px] rounded-md" />
          ))}
        </div>
      )}

      <footer className="flex items-center gap-4 border-t border-zinc-200 pt-4 text-sm text-zinc-500 dark:border-zinc-800">
        <LikeButton postId={post.id} initialLiked={liked} initialCount={post.like_count} loggedIn={!!me} />
        <Link href="/" className="ml-auto hover:underline">
          목록으로
        </Link>
      </footer>

      <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Suspense fallback={<p className="text-sm text-zinc-400">댓글 불러오는 중…</p>}>
          <Comments postId={post.id} me={me} />
        </Suspense>
      </div>
    </article>
  );
}
