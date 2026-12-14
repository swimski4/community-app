// 프로필 사진. 없으면 닉네임 첫 글자를 보여 줍니다.
export function Avatar({
  url,
  nickname,
  size = 32,
}: {
  url: string | null;
  nickname: string;
  size?: number;
}) {
  if (url) {
    return (
      // Supabase Storage 주소라서 next/image 대신 일반 img 를 씁니다.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`${nickname} 프로필 사진`}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="inline-flex items-center justify-center rounded-full bg-zinc-200 font-semibold text-zinc-600 dark:bg-zinc-700 dark:text-zinc-200"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {nickname.slice(0, 1).toUpperCase()}
    </span>
  );
}
