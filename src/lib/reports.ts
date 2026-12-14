// 신고 목록 읽기 (서버 전용). 관리자만 모든 신고를 볼 수 있게 RLS 가 막아 줍니다.
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { ReportItem } from "@/lib/types";

export async function listReports(view: "open" | "done"): Promise<ReportItem[]> {
  const supabase = await createClient();
  let query = supabase
    .from("reports")
    .select(
      `id, reason, status, created_at,
       reporter:profiles(nickname),
       post:posts(id, title, is_hidden, author:profiles(nickname)),
       comment:comments(id, post_id, content, is_hidden, author:profiles(nickname))`,
    )
    .order("created_at", { ascending: view === "open" })
    .limit(100);
  query = view === "open" ? query.eq("status", "open") : query.neq("status", "open");

  const { data, error } = await query;
  if (error) throw new Error(`신고 목록을 불러오지 못했어요: ${error.message}`);
  return (data ?? []) as unknown as ReportItem[];
}

