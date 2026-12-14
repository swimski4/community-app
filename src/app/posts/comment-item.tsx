"use client";

import { useCallback, useState } from "react";
import { Avatar } from "@/components/avatar";
import { formatDate } from "@/lib/format";
import type { CommentItem as Comment } from "@/lib/types";
import { CommentForm } from "./comment-form";
import { deleteComment } from "./comment-actions";
import { ReportButton } from "@/components/report-button";

export function CommentItem({
  comment,
  postId,
  canDelete,
  canReport,
  canReply,
  isReply,
}: {
  comment: Comment;
  postId: number;
  canDelete: boolean;
  canReport?: boolean;
  canReply: boolean;
  isReply?: boolean;
}) {
  const [replying, setReplying] = useState(false);
  const closeReply = useCallback(() => setReplying(false), []);
  const nickname = comment.author?.nickname ?? "알 수 없음";

  return (
    <div className={isReply ? "ml-8 border-l-2 border-zinc-100 pl-3 dark:border-zinc-800" : ""}>
      <div className="flex items-center gap-2 text-sm">
        <Avatar url={comment.author?.avatar_url ?? null} nickname={nickname} size={22} />
        <span className="font-medium">{nickname}</span>
        <span className="text-xs text-zinc-500">{formatDate(comment.created_at)}</span>
      </div>
      {comment.is_hidden && (
        <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">관리자가 숨긴 댓글이에요.</p>
      )}
      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{comment.content}</p>
      <div className="mt-1 flex gap-3 text-xs text-zinc-500">
        {canReply && !isReply && (
          <button type="button" onClick={() => setReplying((v) => !v)} className="hover:underline">
            {replying ? "답글 취소" : "답글"}
          </button>
        )}
        {canDelete && (
          <form
            action={deleteComment}
            onSubmit={(e) => {
              const msg = isReply ? "이 답글을 지울까요?" : "이 댓글을 지울까요? 달린 답글도 함께 지워져요.";
              if (!confirm(msg)) e.preventDefault();
            }}
          >
            <input type="hidden" name="comment_id" value={comment.id} />
            <input type="hidden" name="post_id" value={postId} />
            <button type="submit" className="text-red-600 hover:underline">
              삭제
            </button>
          </form>
        )}
        {canReport && <ReportButton target="comment" targetId={comment.id} />}
      </div>
      {replying && (
        <div className="mt-2">
          <CommentForm
            postId={postId}
            parentId={comment.id}
            placeholder={`${nickname}님에게 답글`}
            autoFocus
            onDone={closeReply}
          />
        </div>
      )}
    </div>
  );
}
