"use server";

import { createClient } from "@/lib/supabase/server";

export type ReportFormState = { error?: string; done?: boolean };

export async function reportContent(_prev: ReportFormState, formData: FormData): Promise<ReportFormState> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { error: "신고하려면 로그인해 주세요." };

  const target = String(formData.get("target"));
  const targetId = Number(formData.get("target_id"));
  const reason = String(formData.get("reason") ?? "").trim();
  const detail = String(formData.get("detail") ?? "").trim();
  if (target !== "post" && target !== "comment") return { error: "신고할 대상을 찾지 못했어요." };
  if (!reason) return { error: "신고 이유를 골라 주세요." };

  const fullReason = (detail ? `${reason}: ${detail}` : reason).slice(0, 500);
  const column = target === "post" ? "post_id" : "comment_id";

  // 같은 사람이 같은 글·댓글을 두 번 신고하지 않게 (아직 처리 안 된 신고 기준)
  const { data: existing } = await supabase
    .from("reports")
    .select("id")
    .eq("reporter_id", userId)
    .eq(column, targetId)
    .eq("status", "open")
    .maybeSingle();
  if (existing) return { done: true };

  const { error } = await supabase
    .from("reports")
    .insert({ reporter_id: userId, [column]: targetId, reason: fullReason });
  if (error) return { error: "신고를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  return { done: true };
}
