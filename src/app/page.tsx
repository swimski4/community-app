import Link from "next/link";
import { Suspense } from "react";
import { listCategories, listPosts, POSTS_PER_PAGE } from "@/lib/posts";
import { PostList } from "@/components/post-list";
import { Pagination } from "@/components/pagination";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <section className="space-y-4">
      {/* 주소의 ?category=&page= 값과 DB 를 읽어서 Suspense 안에서 그립니다 */}
      <Suspense fallback={<p className="py-16 text-center text-sm text-zinc-400">불러오는 중…</p>}>
        <Board searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

async function Board({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const slug = first(sp.category);
  const page = Math.max(1, Math.floor(Number(first(sp.page)) || 1));
  const sort = first(sp.sort) === "popular" ? "popular" : "latest";

  const categories = await listCategories();
  const current = categories.find((c) => c.slug === slug);
  const { posts, total } = await listPosts({ categoryId: current?.id, page, sort });
  const totalPages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE));

  const hrefFor = (p: number, s: string = sort, c: string | undefined = current?.slug) => {
    const q = new URLSearchParams();
    if (c) q.set("category", c);
    if (s === "popular") q.set("sort", "popular");
    if (p > 1) q.set("page", String(p));
    const qs = q.toString();
    return qs ? `/?${qs}` : "/";
  };

  const tab = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1 text-sm ${
      active ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
    }`;

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <nav aria-label="게시판" className="flex gap-2 overflow-x-auto">
          <Link href={hrefFor(1, sort, undefined)} className={tab(!current)}>
            전체
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={hrefFor(1, sort, c.slug)} className={tab(current?.id === c.id)}>
              {c.name}
            </Link>
          ))}
        </nav>
        <Link
          href={current ? `/posts/new?category=${current.slug}` : "/posts/new"}
          className="shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-900"
        >
          글쓰기
        </Link>
      </div>

      <div className="flex justify-end gap-3 text-sm">
        {(["latest", "popular"] as const).map((s) => (
          <Link
            key={s}
            href={hrefFor(1, s)}
            aria-current={sort === s ? "true" : undefined}
            className={sort === s ? "font-semibold" : "text-zinc-500 hover:underline"}
          >
            {s === "latest" ? "최신순" : "인기순"}
          </Link>
        ))}
      </div>

      <PostList posts={posts} />
      <Pagination page={page} totalPages={totalPages} hrefFor={(p) => hrefFor(p)} />
    </>
  );
}
