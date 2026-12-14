"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { toggleLike } from "./comment-actions";

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  loggedIn,
}: {
  postId: number;
  initialLiked: boolean;
  initialCount: number;
  loggedIn: boolean;
}) {
  const [state, setState] = useState({ liked: initialLiked, count: initialCount });
  // 누르자마자 화면에 먼저 반영하고, 서버 저장은 뒤에서 합니다.
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const base = "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm";

  if (!loggedIn) {
    return (
      <Link href={`/login?next=/posts/${postId}`} className={`${base} border-zinc-300 dark:border-zinc-700`}>
        <span aria-hidden>🤍</span> 좋아요 {initialCount}
      </Link>
    );
  }

  function onClick() {
    const next = { liked: !optimistic.liked, count: Math.max(0, optimistic.count + (optimistic.liked ? -1 : 1)) };
    setError(null);
    startTransition(async () => {
      setOptimistic(next);
      const result = await toggleLike(postId, next.liked);
      if (result.error) setError(result.error);
      else setState(next);
    });
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={optimistic.liked}
        className={`${base} ${
          optimistic.liked
            ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300"
            : "border-zinc-300 dark:border-zinc-700"
        }`}
      >
        <span aria-hidden>{optimistic.liked ? "❤️" : "🤍"}</span> 좋아요 {optimistic.count}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}
