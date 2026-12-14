// 이메일 인증 링크와 구글 로그인이 끝나고 돌아오는 주소입니다.
//  - 구글 로그인, 기본 인증 메일: ?code=... 로 돌아옴
//  - 이메일 템플릿을 바꾼 경우: ?token_hash=...&type=email 로 돌아옴
import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNextPath(searchParams.get("next"));

  const supabase = await createClient();
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  }

  const target = request.nextUrl.clone();
  target.search = "";
  target.pathname = ok ? next : "/auth/error";
  if (!ok) target.searchParams.set("reason", "confirm");
  return NextResponse.redirect(target);
}
