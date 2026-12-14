import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { logout } from "@/app/login/actions";
import { Avatar } from "./avatar";

// 상단 헤더 오른쪽: 로그인 상태와 닉네임
export async function UserMenu() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <Link
        href="/login"
        className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-900"
      >
        로그인
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {profile.role === "admin" && (
        <Link href="/admin" className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
          관리자
        </Link>
      )}
      <Link href="/settings/profile" className="flex items-center gap-2 hover:underline">
        <Avatar url={profile.avatar_url} nickname={profile.nickname} size={28} />
        <span className="font-medium">{profile.nickname}</span>
      </Link>
      <form action={logout}>
        <button type="submit" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
          로그아웃
        </button>
      </form>
    </div>
  );
}
