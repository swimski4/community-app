// 이 앱이 쓰는 Supabase 프로젝트 주소와 공개(publishable) 키.
//
// 둘 다 브라우저에 그대로 보이는 공개 값이라 코드에 적어 두어도 안전합니다.
// (secret / service_role 키는 절대 여기에 적지 마세요.)
//
// 코드에 고정해 둔 이유: Vercel 의 Supabase 연동이 NEXT_PUBLIC_SUPABASE_URL 같은
// 환경 변수를 다른(빈) Supabase 프로젝트 값으로 덮어써서, 배포된 앱이 엉뚱한 DB 를 보았음.
// 다른 프로젝트로 바꾸고 싶으면 아래 값을 고치거나,
// NEXT_PUBLIC_COMMUNITY_SUPABASE_URL / NEXT_PUBLIC_COMMUNITY_SUPABASE_KEY 환경 변수를 넣으세요.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_COMMUNITY_SUPABASE_URL || "https://lrvpnogiludrgqowzpjx.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_COMMUNITY_SUPABASE_KEY || "sb_publishable_77RPtsmB4R9wFASZE7HA8A_J66qTSIo";

export function getSupabaseEnv() {
  return { url: SUPABASE_URL, key: SUPABASE_PUBLISHABLE_KEY };
}
