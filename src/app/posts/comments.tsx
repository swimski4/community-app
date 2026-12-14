import Link from "next/link";
import { listComments } from "@/lib/comments";
import type { CommentItem as Comment, Profile } from "@/lib/types";
import { CommentForm } from "./comment-form";
import { CommentItem } from "./comment-item";

// 글 아래 댓글 영역 (서버 컴포넌트)
export async function Comments({ postId, me }: { postId: number; me: Profile | null }) {
  const comments = await listComments(postId);

  // 맨 위 댓글과 그 밑 답글로 나누기
  const top = comments.filter((c) => c.parent_id === null);
  const repliesOf = new Map<number, Comment[]>();
  for (const c of comments) {
    if (c.parent_id === null) continue;
    repliesOf.set(c.parent_id, [...(repliesOf.get(c.parent_id) ?? []), c]);
  }
  // 부모 댓글이 숨겨져 안 보이는 답글은 맨 아래에 따로 보여 줌
  const topIds = new Set(top.map((c) => c.id));
  const orphans = comments.filter((c) => c.parent_id !== null && !topIds.has(c.parent_id));

  const canDelete = (c: Comment) => !!me && (me.id === c.author_id || me.role === "admin");
  const canReport = (c: Comment) => !!me && me.id !== c.author_id;

  return (
    <section className="space-y-4" aria-label="댓글">
      <h2 className="text-base font-semibold">댓글 {comments.length}</h2>

      {me ? (
        <CommentForm postId={postId} />
      ) : (
        <p className="rounded-md bg-zinc-50 px-3 py-3 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          <Link href={`/login?next=/posts/${postId}`} className="font-medium underline">
            로그인
          </Link>
          하면 댓글을 쓸 수 있어요.
        </p>
      )}

      {comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">첫 댓글을 남겨 보세요.</p>
      ) : (
        <ul className="space-y-5">
          {top.map((c) => (
            <li key={c.id} className="space-y-3">
              <CommentItem comment={c} postId={postId} canDelete={canDelete(c)} canReport={canReport(c)} canReply={!!me} />
              {(repliesOf.get(c.id) ?? []).map((r) => (
                <CommentItem key={r.id} comment={r} postId={postId} canDelete={canDelete(r)} canReport={canReport(r)} canReply={false} isReply />
              ))}
            </li>
          ))}
          {orphans.map((r) => (
            <li key={r.id}>
              <CommentItem comment={r} postId={postId} canDelete={canDelete(r)} canReport={canReport(r)} canReply={false} isReply />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
