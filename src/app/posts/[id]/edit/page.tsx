import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { getPost, listCategories } from "@/lib/posts";
import { PostForm } from "../../post-form";
import { updatePost } from "../../actions";

export const metadata = { title: "글 수정 · 커뮤니티" };

export default function EditPostPage({ params }: PageProps<"/posts/[id]/edit">) {
  return (
    <section className="space-y-6">
      <h1 className="text-xl font-bold">글 수정</h1>
      <Suspense fallback={<p className="text-sm text-zinc-400">불러오는 중…</p>}>
        <EditPost params={params} />
      </Suspense>
    </section>
  );
}

async function EditPost({ params }: { params: PageProps<"/posts/[id]/edit">["params"] }) {
  const { id } = await params;
  const profile = await requireProfile(`/posts/${id}/edit`);
  const post = await getPost(Number(id));
  if (!post) notFound();
  if (post.author_id !== profile.id) redirect(`/posts/${post.id}`);

  const categories = (await listCategories()).filter(
    (c) => c.slug !== "notice" || profile.role === "admin" || c.id === post.category_id,
  );

  return (
    <PostForm
      userId={profile.id}
      categories={categories}
      action={updatePost}
      submitLabel="저장"
      initial={{
        postId: post.id,
        categoryId: post.category_id,
        title: post.title,
        content: post.content,
        imagePaths: post.image_paths,
      }}
    />
  );
}
