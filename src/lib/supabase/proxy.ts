// 요청마다 로그인 토큰을 확인하고, 만료됐으면 새 토큰으로 바꿔 쿠키에 저장합니다.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  // 환경 변수를 아직 안 넣었으면 그냥 통과시킵니다. (첫 실행 화면이 깨지지 않게)
  if (!url || !key) return supabaseResponse;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([k, v]) =>
          supabaseResponse.headers.set(k, v),
        );
      },
    },
  });

  // 중요: createServerClient 와 getClaims 사이에 다른 코드를 넣지 마세요.
  // 빠지면 사용자가 이유 없이 로그아웃될 수 있습니다.
  await supabase.auth.getClaims();

  return supabaseResponse;
}
