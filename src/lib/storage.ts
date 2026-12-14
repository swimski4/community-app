import { SUPABASE_URL } from "@/lib/supabase/env";

// Storage 사진 주소 만들기 (서버·브라우저 둘 다 사용)
export const POST_IMAGE_BUCKET = "post-images";
export const MAX_POST_IMAGES = 5;
export const MAX_POST_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const POST_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** post-images 버킷 안의 경로 → 누구나 볼 수 있는 공개 주소 */
export function postImageUrl(path: string): string {
  const base = SUPABASE_URL;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${POST_IMAGE_BUCKET}/${encoded}`;
}
