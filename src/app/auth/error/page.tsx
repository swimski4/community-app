import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">로그인을 마치지 못했어요</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        인증 링크가 만료됐거나 이미 사용된 링크일 수 있어요. 다시 로그인하거나 가입해 주세요.
      </p>
      <Link href="/login" className="text-sm font-medium underline">
        로그인 화면으로
      </Link>
    </section>
  );
}
