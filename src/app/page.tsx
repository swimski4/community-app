import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">커뮤니티에 오신 걸 환영해요</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        게시판은 다음 단계에서 만들어요. 지금은 가입, 로그인, 프로필 수정을 해 볼 수 있어요.
      </p>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-zinc-900"
        >
          로그인 / 가입
        </Link>
        <Link
          href="/settings/profile"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
        >
          내 프로필
        </Link>
      </div>
    </section>
  );
}
