import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { listReports } from "@/lib/reports";
import { formatDate } from "@/lib/format";
import type { ReportItem } from "@/lib/types";
import { setHidden, setReportStatus } from "./actions";

export const metadata = { title: "관리자 · 커뮤니티" };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <section className="space-y-6">
      <h1 className="text-xl font-bold">신고 관리</h1>
      <Suspense fallback={<p className="text-sm text-zinc-400">불러오는 중…</p>}>
        <Reports searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Reports({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const profile = await requireProfile("/admin");
  if (profile.role !== "admin") notFound(); // 관리자가 아니면 없는 페이지처럼 보이게

  const { view: rawView } = await searchParams;
  const view = rawView === "done" ? "done" : "open";
  const reports = await listReports(view);

  const tab = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm ${
      active ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
    }`;

  return (
    <>
      <nav className="flex gap-2">
        <Link href="/admin" className={tab(view === "open")}>
          처리 전
        </Link>
        <Link href="/admin?view=done" className={tab(view === "done")}>
          처리한 신고
        </Link>
      </nav>

      {reports.length === 0 ? (
        <p className="py-16 text-center text-sm text-zinc-500">
          {view === "open" ? "처리할 신고가 없어요." : "아직 처리한 신고가 없어요."}
        </p>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </ul>
      )}
    </>
  );
}

const STATUS_LABEL = { open: "처리 전", resolved: "처리 완료", dismissed: "문제 없음" } as const;

function ReportCard({ report }: { report: ReportItem }) {
  const isPost = !!report.post;
  const target = report.post ?? report.comment;
  const postId = report.post?.id ?? report.comment?.post_id;
  const author = report.post?.author?.nickname ?? report.comment?.author?.nickname ?? "알 수 없음";
  const preview = report.post?.title ?? report.comment?.content ?? "";
  const btn = "rounded border px-2 py-1 text-xs";

  return (
    <li className="space-y-3 rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {isPost ? "글" : "댓글"}
        </span>
        <span>{STATUS_LABEL[report.status]}</span>
        <span>·</span>
        <span>{report.reporter?.nickname ?? "알 수 없음"} 님이 {formatDate(report.created_at)} 신고</span>
      </div>

      <p className="text-sm">
        <span className="font-medium text-red-600">사유:</span> {report.reason}
      </p>

      {target ? (
        <div className="rounded bg-zinc-50 p-3 text-sm dark:bg-zinc-900">
          <p className="text-xs text-zinc-500">
            작성자 {author}
            {target.is_hidden && <span className="ml-2 font-medium text-amber-700 dark:text-amber-300">숨김 중</span>}
          </p>
          <p className="mt-1 line-clamp-3 whitespace-pre-wrap break-words">{preview}</p>
          {postId && (
            <Link href={`/posts/${postId}`} className="mt-1 inline-block text-xs underline">
              {isPost ? "글 보기" : "댓글이 달린 글 보기"}
            </Link>
          )}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">이미 지워진 글·댓글이에요.</p>
      )}

      <div className="flex flex-wrap gap-2">
        {target && (
          <form action={setHidden}>
            <input type="hidden" name="target" value={isPost ? "post" : "comment"} />
            <input type="hidden" name="target_id" value={target.id} />
            <input type="hidden" name="hidden" value={String(!target.is_hidden)} />
            {postId && <input type="hidden" name="post_id" value={postId} />}
            <button type="submit" className={`${btn} border-amber-300 text-amber-800 dark:text-amber-300`}>
              {target.is_hidden ? "숨김 풀기" : "숨기기"}
            </button>
          </form>
        )}
        {report.status === "open" ? (
          <>
            <StatusButton id={report.id} status="resolved" label="처리 완료" className={`${btn} border-zinc-300`} />
            <StatusButton id={report.id} status="dismissed" label="문제 없음" className={`${btn} border-zinc-300`} />
          </>
        ) : (
          <StatusButton id={report.id} status="open" label="다시 열기" className={`${btn} border-zinc-300`} />
        )}
      </div>
    </li>
  );
}

function StatusButton({ id, status, label, className }: { id: number; status: string; label: string; className: string }) {
  return (
    <form action={setReportStatus}>
      <input type="hidden" name="report_id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
