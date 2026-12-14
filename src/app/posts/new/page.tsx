import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { listCategories } from "@/lib/posts";
import { PostForm } from "../post-form";
import { createPost } from "../actions";

export const metadata = { title: "글쓰기 · 커뮤니티" };

export default function NewPostPage({ searchParams }: PageProps<"/posts/new">) {
  return (
    <section className="space-y-6">
      <h1 className="text-xl font-bold">글쓰기</h1>
      <Suspense fallback={<p className="text-sm text-zinc-400">불러오는 중…</p>}>
        <NewPost searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function NewPost({ searchParams }: { searchParams: PageProps<"/posts/new">["searchParams"] }) {
  const profile = await requireProfile("/posts/new");
  const { category } = await searchParams;

  // 공지사항은 관리자만 쓸 수 있게 목록에서 뺍니다.
  const categories = (await listCategories()).filter(
    (c) => c.slug !== "notice" || profile.role === "admin",
  );
  const preset = categories.find((c) => c.slug === category);

  return (
    <PostForm
      userId={profile.id}
      categories={categories}
      action={createPost}
      submitLabel="올리기"
      defaultCategoryId={preset?.id}
    />
  );
}
