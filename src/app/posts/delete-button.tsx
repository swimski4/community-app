"use client";

import { deletePost } from "./actions";

export function DeleteButton({ postId }: { postId: number }) {
  return (
    <form
      action={deletePost}
      onSubmit={(e) => {
        if (!confirm("이 글을 지울까요? 지운 글은 되돌릴 수 없어요.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="post_id" value={postId} />
      <button type="submit" className="text-sm text-red-600 hover:underline">
        삭제
      </button>
    </form>
  );
}
