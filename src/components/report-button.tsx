"use client";

import { useActionState, useState } from "react";
import { reportContent, type ReportFormState } from "@/app/report-actions";

const REASONS = ["욕설·비방", "광고·스팸", "음란물", "개인정보 노출", "기타"];

// 글·댓글 옆 "신고" 버튼. 누르면 이유를 고르는 작은 칸이 열립니다.
export function ReportButton({ target, targetId }: { target: "post" | "comment"; targetId: number }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ReportFormState, FormData>(reportContent, {});

  if (state.done) return <span className="text-xs text-zinc-500">신고했어요</span>;

  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className="text-xs text-zinc-500 hover:underline">
        신고
      </button>
      {open && (
        <form
          action={formAction}
          className={`absolute ${target === "post" ? "right-0" : "left-0"} z-10 mt-1 w-64 space-y-2 rounded-md border border-zinc-200 bg-white p-3 text-sm shadow-lg dark:border-zinc-700 dark:bg-zinc-900`}
        >
          <input type="hidden" name="target" value={target} />
          <input type="hidden" name="target_id" value={targetId} />
          <p className="font-medium">왜 신고하나요?</p>
          <div className="space-y-1">
            {REASONS.map((r, i) => (
              <label key={r} className="flex items-center gap-2">
                <input type="radio" name="reason" value={r} defaultChecked={i === 0} />
                {r}
              </label>
            ))}
          </div>
          <input
            name="detail"
            maxLength={200}
            placeholder="자세한 내용 (선택)"
            className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1 text-xs dark:border-zinc-700"
          />
          {state.error && <p className="text-xs text-red-600">{state.error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-zinc-500">
              취소
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
            >
              {pending ? "보내는 중…" : "신고하기"}
            </button>
          </div>
        </form>
      )}
    </span>
  );
}
