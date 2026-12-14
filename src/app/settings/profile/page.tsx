import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "프로필 설정 · 커뮤니티" };

export default function ProfileSettingsPage() {
  return (
    <section className="mx-auto max-w-md space-y-6">
      <h1 className="text-xl font-bold">프로필 설정</h1>
      <Suspense fallback={<p className="text-sm text-zinc-400">불러오는 중…</p>}>
        <ProfileSection />
      </Suspense>
    </section>
  );
}

async function ProfileSection() {
  // 로그인 안 했으면 로그인 화면으로 이동
  const profile = await requireProfile("/settings/profile");
  return <ProfileForm profile={profile} />;
}
