"use client";

import { useActionState, useEffect, useRef } from "react";
import { addComment, type CommentFormState } from "./comment-actions";

export function CommentForm({
  postId,
  parentId,
  placeholder = "댓글을 남겨 보세요",
  autoFocus,
  onDone,
}: {
  postId: number;
  parentId?: number;
  placeholder?: string;
  autoFocus?: boolean;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState<CommentFormState, FormData>(addComment, {});
  const formRef = useRef<HTMLFormElement>(null);

  // 저장되면 입력칸 비우기
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      onDone?.();
    }
  }, [state.ok, onDone]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="post_id" value={postId} />
      {parentId && <input type="hidden" name="parent_id" value={parentId} />}
      <textarea
        name="content"
        required
        maxLength={1000}
        rows={parentId ? 2 : 3}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
      />
      <div className="flex items-center justify-end gap-3">
        {state.error && (
          <p role="alert" className="mr-auto text-sm text-red-600">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
        >
          {pending ? "등록 중…" : parentId ? "답글 등록" : "댓글 등록"}
        </button>
      </div>
    </form>
  );
}
