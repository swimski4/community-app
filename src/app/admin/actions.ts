"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// 글·댓글 숨기기/보이기. DB 함수 set_hidden 이 관리자인지 다시 확인합니다.
export async function setHidden(formData: FormData) {
  const target = String(formData.get("target"));
  const targetId = Number(formData.get("target_id"));
  const hidden = formData.get("hidden") === "true";
  if (target !== "post" && target !== "comment") return;

  const supabase = await createClient();
  await supabase.rpc("set_hidden", { target, target_id: targetId, hidden });

  revalidatePath("/admin");
  revalidatePath("/");
  const postId = formData.get("post_id");
  if (postId) revalidatePath(`/posts/${postId}`);
}

// 신고 처리 상태 바꾸기 (처리 완료 / 문제 없음 / 다시 열기). RLS: 관리자만 가능
export async function setReportStatus(formData: FormData) {
  const reportId = Number(formData.get("report_id"));
  const status = String(formData.get("status"));
  if (!["open", "resolved", "dismissed"].includes(status)) return;

  const supabase = await createClient();
  await supabase.from("reports").update({ status }).eq("id", reportId);
  revalidatePath("/admin");
}
