import Link from "next/link";

// 페이지 번호 (현재 페이지 앞뒤로 2개씩)
export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const base = "min-w-8 rounded px-2 py-1 text-center text-sm";
  return (
    <nav aria-label="페이지" className="flex items-center justify-center gap-1 pt-6">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={`${base} text-zinc-500`}>
          이전
        </Link>
      )}
      {pages.map((p) =>
        p === page ? (
          <span key={p} aria-current="page" className={`${base} bg-zinc-900 text-white dark:bg-white dark:text-zinc-900`}>
            {p}
          </span>
        ) : (
          <Link key={p} href={hrefFor(p)} className={`${base} hover:bg-zinc-100 dark:hover:bg-zinc-800`}>
            {p}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={`${base} text-zinc-500`}>
          다음
        </Link>
      )}
    </nav>
  );
}
