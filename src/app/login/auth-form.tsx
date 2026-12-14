"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { login, signup, signInWithGoogle, type AuthFormState } from "./actions";

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700";

export function AuthForm() {
  const next = useSearchParams().get("next") ?? "/";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginState, loginAction, loginPending] = useActionState<AuthFormState, FormData>(login, {});
  const [signupState, signupAction, signupPending] = useActionState<AuthFormState, FormData>(signup, {});

  const isLogin = mode === "login";
  const state = isLogin ? loginState : signupState;
  const pending = isLogin ? loginPending : signupPending;

  return (
    <div className="space-y-6">
      <div className="flex rounded-md bg-zinc-100 p-1 text-sm dark:bg-zinc-900">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 rounded py-1.5 font-medium ${
              mode === m ? "bg-white shadow dark:bg-zinc-700" : "text-zinc-500"
            }`}
          >
            {m === "login" ? "로그인" : "회원가입"}
          </button>
        ))}
      </div>

      <form action={isLogin ? loginAction : signupAction} className="space-y-3" key={mode}>
        <input type="hidden" name="next" value={next} />
        {!isLogin && (
          <label className="block space-y-1 text-sm">
            <span>닉네임 (2~20자)</span>
            <input name="nickname" required minLength={2} maxLength={20} className={inputClass} />
          </label>
        )}
        <label className="block space-y-1 text-sm">
          <span>이메일</span>
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>비밀번호{!isLogin && " (8자 이상)"}</span>
          <input
            name="password"
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? "current-password" : "new-password"}
            className={inputClass}
          />
        </label>

        {state.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        {state.message && (
          <p role="status" className="text-sm text-green-700 dark:text-green-400">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-zinc-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
        >
          {pending ? "잠시만요…" : isLogin ? "로그인" : "가입하기"}
        </button>
      </form>

      <div className="flex items-center gap-3 text-xs text-zinc-400">
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        또는
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next} />
        <button
          type="submit"
          className="w-full rounded-md border border-zinc-300 py-2 text-sm font-medium dark:border-zinc-700"
        >
          구글로 계속하기
        </button>
      </form>
    </div>
  );
}
