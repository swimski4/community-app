import { Suspense } from "react";
import { AuthForm } from "./auth-form";

export const metadata = { title: "로그인 · 커뮤니티" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      {/* 주소의 ?next= 값을 읽기 때문에 Suspense 로 감쌉니다 */}
      <Suspense>
        <AuthForm />
      </Suspense>
    </div>
  );
}
